import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLineTotal,
  calculateLoyaltyPoints,
  calculateOrderTotal,
  computeBm51Report,
  computeBm52Report,
  deriveOrderStatus,
  evaluateCashPayment,
  hasValidItems,
} from '../domain/cashierDomain.js';
import { createDemoCashierService } from '../services/demoCashierService.js';

test('calculateOrderTotal sums non-cancelled items using integer VND', () => {
  const items = [
    { dishName: 'Lẩu Thái Tomyum', quantity: 1, unitPrice: 250000, status: 'Preparing' },
    { dishName: 'Thịt bò Mỹ', quantity: 2, unitPrice: 120000, status: 'Done' },
    { dishName: 'Nấm kim châm', quantity: 1, unitPrice: 50000, status: 'Cancelled' },
  ];
  assert.equal(calculateLineTotal(items[1]), 240000);
  assert.equal(calculateOrderTotal(items), 490000);
  assert.equal(hasValidItems(items), true);
});

test('calculateLoyaltyPoints floors totalAmount / 10000 when member is linked', () => {
  assert.equal(calculateLoyaltyPoints(490000, true), 49);
  assert.equal(calculateLoyaltyPoints(499999, true), 49);
  assert.equal(calculateLoyaltyPoints(490000, false), 0);
});

test('evaluateCashPayment rejects insufficient cash and computes change', () => {
  const insufficient = evaluateCashPayment(490000, 400000);
  assert.equal(insufficient.valid, false);
  assert.equal(insufficient.change, 0);

  const valid = evaluateCashPayment(490000, 500000);
  assert.equal(valid.valid, true);
  assert.equal(valid.change, 10000);
});

test('deriveOrderStatus matches business rules', () => {
  assert.equal(deriveOrderStatus([{ status: 'Cancelled' }]), 'Cancelled');
  assert.equal(deriveOrderStatus([{ status: 'Done' }, { status: 'Cancelled' }]), 'Done');
  assert.equal(deriveOrderStatus([{ status: 'Done' }, { status: 'Preparing' }]), 'Preparing');
});

test('BM5.1 and BM5.2 exclude IdleTimeout sessions', () => {
  const rows = [
    { dishName: 'Lẩu Thái', quantity: 2, status: 'Done' },
    { dishName: 'Lẩu Thái', quantity: 1, status: 'Cancelled' },
  ];
  const bm51 = computeBm51Report(rows);
  assert.equal(bm51[0].completionRate, 66.7);

  const sessions = [
    { status: 'Closed', closeReason: 'Paid', items: [{ quantity: 1, status: 'Done' }] },
    {
      status: 'Closed',
      closeReason: 'Paid',
      items: [
        { quantity: 1, status: 'Done' },
        { quantity: 1, status: 'Cancelled' },
      ],
    },
    { status: 'Closed', closeReason: 'IdleTimeout', items: [] },
  ];
  const bm52 = computeBm52Report(sessions);
  assert.equal(bm52.paidTableCount, 2);
  assert.equal(bm52.successfulTables, 1);
  assert.equal(bm52.tableSuccessRate, 50);
});

test('demoCashierService pays Bàn 05 and releases table to Available', async () => {
  const service = createDemoCashierService();
  const initial = await service.loadState();
  const table05 = initial.tables.find((t) => t.id === 'T05');
  assert.equal(table05.session.totalAmount, 490000);
  assert.equal(table05.session.pointsEarned, 49);
  assert.equal(
    initial.members.find((member) => member.id === 'MEM-049').points,
    120,
  );

  const failTransfer = await service.completePayment({
    tableId: 'T05',
    method: 'BankTransfer',
    transferConfirmed: false,
  });
  assert.equal(failTransfer.ok, false);
  assert.equal(
    (await service.loadState()).members.find((member) => member.id === 'MEM-049').points,
    120,
  );

  const okCash = await service.completePayment({
    tableId: 'T05',
    method: 'Cash',
    amountReceived: 500000,
  });
  assert.equal(okCash.ok, true);
  assert.equal(okCash.receipt.changeAmount, 10000);
  assert.equal(okCash.receipt.pointsEarned, 49);
  assert.equal(okCash.snapshot.members.find((member) => member.id === 'MEM-049').points, 169);

  const duplicatePayment = await service.completePayment({
    tableId: 'T05',
    method: 'Cash',
    amountReceived: 500000,
  });
  assert.equal(duplicatePayment.ok, false);
  assert.equal(
    (await service.loadState()).members.find((member) => member.id === 'MEM-049').points,
    169,
  );

  const updatedTable05 = okCash.snapshot.tables.find((t) => t.id === 'T05');
  assert.equal(updatedTable05.status, 'Available');
  assert.equal(updatedTable05.session, null);
});

test('demoCashierService rejects payment while session is still Active', async () => {
  const service = createDemoCashierService();
  const result = await service.completePayment({
    tableId: 'T03',
    method: 'Cash',
    amountReceived: 200000,
  });

  assert.equal(result.ok, false);
  assert.match(result.message, /chưa sẵn sàng thanh toán/i);
  const table = (await service.loadState()).tables.find((item) => item.id === 'T03');
  assert.equal(table.status, 'Occupied');
  assert.equal(table.session.status, 'Active');
  assert.equal(table.session.invoice, null);
});

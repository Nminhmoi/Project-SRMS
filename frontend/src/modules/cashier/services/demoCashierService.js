import {
  calculateLoyaltyPoints,
  calculateOrderTotal,
  computeBm51Report,
  computeBm52Report,
  evaluateCashPayment,
  hasValidItems,
} from '../domain/cashierDomain.js';

// Demo in-memory service adapter for Cashier / POS (UC06, UC07, UC10).
// Swap this adapter with the Spring Boot API client once endpoints are finalized.

const BRANCH = {
  id: 'CN-Q1',
  name: 'Chi nhánh Quận 1',
  bankName: 'Vietcombank',
  accountNumber: '0123 4567 8910',
  accountHolder: 'SRMS CHI NHANH QUAN 1',
};

const CASHIER = {
  id: 'cashier.q1',
  fullName: 'Lưu Nguyên Vũ',
  role: 'Cashier',
  shiftLabel: 'Ca tối (17:00 – 22:00)',
  initials: 'NV',
};

const DEMO_MEMBER = {
  id: 'MEM-049',
  cardCode: 'SVIP-049',
  fullName: 'Nguyễn Văn An',
  points: 120,
};

function createInitialDb() {
  return {
    members: [{ ...DEMO_MEMBER }],
    nextInvoiceSeq: 6,
    tables: [
      { id: 'T01', code: 'Bàn 01', status: 'Available', sessionId: null },
      { id: 'T02', code: 'Bàn 02', status: 'Available', sessionId: null },
      { id: 'T03', code: 'Bàn 03', status: 'Occupied', sessionId: 'SES-003' },
      { id: 'T04', code: 'Bàn 04', status: 'Available', sessionId: null },
      { id: 'T05', code: 'Bàn 05', status: 'Occupied', sessionId: 'SES-005' },
      { id: 'T06', code: 'Bàn 06', status: 'Available', sessionId: null },
      { id: 'T07', code: 'Bàn 07', status: 'Available', sessionId: null },
      { id: 'T08', code: 'Bàn 08', status: 'Available', sessionId: null },
    ],
    sessions: [
      {
        id: 'SES-003',
        tableId: 'T03',
        tableCode: 'Bàn 03',
        orderCode: 'DH003',
        status: 'Active',
        closeReason: null,
        startTime: '2026-12-31T12:05:00Z',
        endTime: null,
        member: null,
        invoice: null,
        items: [
          {
            id: 'OD-031',
            dishName: 'Cơm trộn Hàn Quốc',
            quantity: 2,
            unitPrice: 85000,
            orderTime: '2026-12-31T12:08:00Z',
            readyTime: '2026-12-31T12:19:00Z',
            status: 'Done',
          },
          {
            id: 'OD-032',
            dishName: 'Trà đào cam sả',
            quantity: 2,
            unitPrice: 35000,
            orderTime: '2026-12-31T12:10:00Z',
            readyTime: '2026-12-31T12:14:00Z',
            status: 'Done',
          },
        ],
      },
      {
        id: 'SES-005',
        tableId: 'T05',
        tableCode: 'Bàn 05',
        orderCode: 'DH005',
        status: 'PaymentPending',
        closeReason: null,
        startTime: '2026-12-31T12:12:00Z',
        endTime: null,
        member: { ...DEMO_MEMBER },
        invoice: {
          id: 'HD005',
          status: 'Unpaid',
          totalAmount: 490000,
          pointsEarned: 49,
          payment: null,
        },
        items: [
          {
            id: 'OD-051',
            dishName: 'Lẩu Thái Tomyum',
            quantity: 1,
            unitPrice: 250000,
            orderTime: '2026-12-31T12:15:00Z',
            readyTime: null,
            status: 'Preparing',
          },
          {
            id: 'OD-052',
            dishName: 'Thịt bò Mỹ',
            quantity: 2,
            unitPrice: 120000,
            orderTime: '2026-12-31T12:16:00Z',
            readyTime: '2026-12-31T12:24:00Z',
            status: 'Done',
          },
        ],
      },
      // Historical paid sessions for BM4 / BM5.1 / BM5.2
      {
        id: 'SES-101',
        tableId: 'T01',
        tableCode: 'Bàn 01',
        orderCode: 'DH001',
        status: 'Closed',
        closeReason: 'Paid',
        startTime: '2026-12-31T11:15:00Z',
        endTime: '2026-12-31T11:55:00Z',
        member: null,
        invoice: {
          id: 'HD001',
          status: 'Paid',
          totalAmount: 490000,
          pointsEarned: 0,
          payment: { method: 'Cash', paidAt: '2026-12-31T11:55:00Z' },
        },
        items: [
          {
            id: 'OD-101',
            dishName: 'Lẩu Thái Tomyum',
            quantity: 1,
            unitPrice: 250000,
            orderTime: '2026-12-31T11:20:00Z',
            readyTime: '2026-12-31T11:34:00Z',
            status: 'Done',
          },
          {
            id: 'OD-102',
            dishName: 'Thịt bò Mỹ',
            quantity: 2,
            unitPrice: 120000,
            orderTime: '2026-12-31T11:20:00Z',
            readyTime: '2026-12-31T11:29:00Z',
            status: 'Done',
          },
        ],
      },
      {
        id: 'SES-102',
        tableId: 'T02',
        tableCode: 'Bàn 02',
        orderCode: 'DH002',
        status: 'Closed',
        closeReason: 'Paid',
        startTime: '2026-12-31T11:10:00Z',
        endTime: '2026-12-31T11:58:00Z',
        member: { ...DEMO_MEMBER },
        invoice: {
          id: 'HD002',
          status: 'Paid',
          totalAmount: 620000,
          pointsEarned: 62,
          payment: { method: 'BankTransfer', paidAt: '2026-12-31T11:58:00Z' },
        },
        items: [
          {
            id: 'OD-103',
            dishName: 'Lẩu Thái Tomyum',
            quantity: 2,
            unitPrice: 250000,
            orderTime: '2026-12-31T11:12:00Z',
            readyTime: '2026-12-31T11:26:00Z',
            status: 'Done',
          },
          {
            id: 'OD-104',
            dishName: 'Thịt bò Mỹ',
            quantity: 1,
            unitPrice: 120000,
            orderTime: '2026-12-31T11:12:00Z',
            readyTime: '2026-12-31T11:21:00Z',
            status: 'Done',
          },
        ],
      },
      {
        id: 'SES-103',
        tableId: 'T04',
        tableCode: 'Bàn 04',
        orderCode: 'DH004',
        status: 'Closed',
        closeReason: 'Paid',
        startTime: '2026-12-31T11:30:00Z',
        endTime: '2026-12-31T12:05:00Z',
        member: null,
        invoice: {
          id: 'HD004',
          status: 'Paid',
          totalAmount: 370000,
          pointsEarned: 0,
          payment: { method: 'Cash', paidAt: '2026-12-31T12:05:00Z' },
        },
        items: [
          {
            id: 'OD-105',
            dishName: 'Lẩu Thái Tomyum',
            quantity: 1,
            unitPrice: 250000,
            orderTime: '2026-12-31T11:32:00Z',
            readyTime: '2026-12-31T11:46:00Z',
            status: 'Done',
          },
          {
            id: 'OD-106',
            dishName: 'Thịt bò Mỹ',
            quantity: 1,
            unitPrice: 120000,
            orderTime: '2026-12-31T11:32:00Z',
            readyTime: '2026-12-31T11:41:00Z',
            status: 'Done',
          },
        ],
      },
      {
        id: 'SES-104',
        tableId: 'T06',
        tableCode: 'Bàn 06',
        orderCode: 'DH006',
        status: 'Closed',
        closeReason: 'Paid',
        startTime: '2026-12-31T11:40:00Z',
        endTime: '2026-12-31T12:10:00Z',
        member: null,
        invoice: {
          id: 'HD006',
          status: 'Paid',
          totalAmount: 370000,
          pointsEarned: 0,
          payment: { method: 'BankTransfer', paidAt: '2026-12-31T12:10:00Z' },
        },
        items: [
          {
            id: 'OD-107',
            dishName: 'Lẩu Thái Tomyum',
            quantity: 1,
            unitPrice: 250000,
            orderTime: '2026-12-31T11:42:00Z',
            readyTime: null,
            status: 'Cancelled',
          },
          {
            id: 'OD-108',
            dishName: 'Thịt bò Mỹ',
            quantity: 2,
            unitPrice: 120000,
            orderTime: '2026-12-31T11:42:00Z',
            readyTime: '2026-12-31T11:51:00Z',
            status: 'Done',
          },
        ],
      },
    ],
    supportRequests: [
      {
        id: 'SR-001',
        tableCode: 'Bàn 03',
        reason: 'Thêm nước chấm & dụng cụ ăn uống',
        createdAt: '2026-12-31T12:22:00Z',
        status: 'Pending',
        handledBy: null,
      },
    ],
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createDemoCashierService() {
  const db = createInitialDb();

  function getSnapshot() {
    const tables = db.tables.map((t) => {
      const session = t.sessionId
        ? db.sessions.find((s) => s.id === t.sessionId) || null
        : null;
      const totalAmount = session ? calculateOrderTotal(session.items) : 0;
      const pointsEarned = session
        ? calculateLoyaltyPoints(totalAmount, Boolean(session.member))
        : 0;
      return {
        ...clone(t),
        session: session
          ? {
              ...clone(session),
              totalAmount,
              pointsEarned,
            }
          : null,
      };
    });

    const unpaidTables = tables
      .filter((t) => t.session && hasValidItems(t.session.items))
      .map((t) => t.code);

    const paidSessions = db.sessions.filter(
      (s) => s.status === 'Closed' && s.closeReason === 'Paid',
    );
    const totalRevenue = paidSessions.reduce(
      (sum, s) => sum + (s.invoice?.totalAmount || calculateOrderTotal(s.items)),
      0,
    );

    const bm4Rows = db.sessions.flatMap((s) =>
      s.items.map((item) => ({
        id: item.id,
        tableCode: s.tableCode,
        dishName: item.dishName,
        quantity: item.quantity,
        orderTime: item.orderTime,
        readyTime: item.readyTime,
        status: item.status,
      })),
    );

    const bm51Rows = computeBm51Report(bm4Rows);
    const bm52Summary = computeBm52Report(db.sessions);

    return {
      branch: clone(BRANCH),
      cashier: clone(CASHIER),
      members: clone(db.members),
      tables,
      supportRequests: clone(db.supportRequests),
      report: {
        unpaidTables,
        totalRevenue,
        paidInvoiceCount: paidSessions.length,
        bm4Rows,
        bm51Rows,
        bm52Summary,
      },
    };
  }

  return {
    async loadState() {
      return getSnapshot();
    },

    async toggleMember(tableId) {
      const table = db.tables.find((t) => t.id === tableId);
      const session = table?.sessionId
        ? db.sessions.find((s) => s.id === table.sessionId)
        : null;
      if (!session) {
        return { ok: false, message: 'Bàn hiện không có phiên phục vụ đang mở.' };
      }
      if (session.member) {
        session.member = null;
      } else {
        const member = db.members.find((item) => item.id === DEMO_MEMBER.id);
        session.member = member ? { ...member } : null;
      }
      if (session.invoice && session.invoice.status === 'Unpaid') {
        const total = calculateOrderTotal(session.items);
        session.invoice.pointsEarned = calculateLoyaltyPoints(total, Boolean(session.member));
      }
      return {
        ok: true,
        linked: Boolean(session.member),
        snapshot: getSnapshot(),
      };
    },

    async resolveSupportRequest(requestId) {
      const req = db.supportRequests.find((r) => r.id === requestId);
      if (!req) return { ok: false, message: 'Không tìm thấy yêu cầu hỗ trợ.' };
      if (req.status === 'Pending') {
        req.status = 'Resolved';
        req.handledBy = CASHIER.id;
      }
      return { ok: true, snapshot: getSnapshot() };
    },

    async prepareCheckout(tableId) {
      const table = db.tables.find((t) => t.id === tableId);
      const session = table?.sessionId
        ? db.sessions.find((s) => s.id === table.sessionId)
        : null;
      if (!session || !hasValidItems(session.items)) {
        return {
          ok: false,
          message: 'Bàn hiện không có món nào cần thanh toán.',
        };
      }
      const total = calculateOrderTotal(session.items);
      const points = calculateLoyaltyPoints(total, Boolean(session.member));
      if (!session.invoice) {
        const seq = String(db.nextInvoiceSeq++).padStart(3, '0');
        session.invoice = {
          id: `HD${seq}`,
          status: 'Unpaid',
          totalAmount: total,
          pointsEarned: points,
          payment: null,
        };
      } else if (session.invoice.status === 'Unpaid') {
        session.invoice.totalAmount = total;
        session.invoice.pointsEarned = points;
      }
      session.status = 'PaymentPending';
      return { ok: true, snapshot: getSnapshot() };
    },

    async completePayment({
      tableId,
      method,
      amountReceived,
      referenceCode,
      transferConfirmed,
    }) {
      const table = db.tables.find((t) => t.id === tableId);
      const session = table?.sessionId
        ? db.sessions.find((s) => s.id === table.sessionId)
        : null;
      if (!session || !hasValidItems(session.items)) {
        return { ok: false, message: 'Bàn hiện không có món nào cần thanh toán.' };
      }
      if (session.status !== 'PaymentPending' || session.invoice?.status !== 'Unpaid') {
        return {
          ok: false,
          message: 'Phiên chưa sẵn sàng thanh toán. Hãy bắt đầu quy trình thanh toán lại.',
        };
      }

      const totalAmount = calculateOrderTotal(session.items);
      const pointsEarned = calculateLoyaltyPoints(totalAmount, Boolean(session.member));
      let paidAmount = totalAmount;
      let changeAmount = 0;

      if (method === 'Cash') {
        const check = evaluateCashPayment(totalAmount, amountReceived);
        if (!check.valid) {
          return { ok: false, message: check.message };
        }
        paidAmount = Math.trunc(Number(amountReceived));
        changeAmount = check.change;
      } else if (method === 'BankTransfer') {
        if (!transferConfirmed) {
          return {
            ok: false,
            message: 'Chưa xác nhận được giao dịch chuyển khoản. Hóa đơn vẫn chưa được thanh toán.',
          };
        }
      } else {
        return { ok: false, message: 'Phương thức thanh toán không hợp lệ.' };
      }

      if (!session.invoice) {
        const seq = String(db.nextInvoiceSeq++).padStart(3, '0');
        session.invoice = {
          id: `HD${seq}`,
          status: 'Unpaid',
          totalAmount,
          pointsEarned,
          payment: null,
        };
      }

      const paymentTime = new Date().toISOString();
      session.invoice.status = 'Paid';
      session.invoice.totalAmount = totalAmount;
      session.invoice.pointsEarned = pointsEarned;
      session.invoice.payment = {
        method,
        amountReceived: paidAmount,
        changeAmount,
        referenceCode: referenceCode ? referenceCode.trim() : null,
        cashierId: CASHIER.id,
        cashierName: CASHIER.fullName,
        paymentTime,
      };
      const member = db.members.find((item) => item.id === session.member?.id);
      if (member) member.points += pointsEarned;

      // Close session & release table (UC06 BR06)
      session.status = 'Closed';
      session.closeReason = 'Paid';
      session.endTime = paymentTime;
      table.status = 'Available';
      table.sessionId = null;

      // Cancel any pending support requests bound to this closed session (UC10 BR03)
      for (const req of db.supportRequests) {
        if (req.tableCode === table.code && req.status === 'Pending') {
          req.status = 'Cancelled';
        }
      }

      const invoiceReceipt = {
        invoiceId: session.invoice.id,
        tableCode: session.tableCode,
        orderCode: session.orderCode,
        branchName: BRANCH.name,
        cashierName: CASHIER.fullName,
        method,
        referenceCode: session.invoice.payment.referenceCode,
        paidAt: paymentTime,
        items: clone(session.items.filter((i) => i.status !== 'Cancelled')),
        totalAmount,
        amountReceived: paidAmount,
        changeAmount,
        pointsEarned,
        memberName: session.member?.fullName || null,
      };

      return { ok: true, receipt: invoiceReceipt, snapshot: getSnapshot() };
    },
  };
}

// Pure business-rule helpers for SRMS Cashier / POS (UC06, UC07, UC10).
// Aligned with docs/business-flows.md and Form 3.

export function formatVnd(amount) {
  const value = Math.trunc(Number(amount) || 0);
  return `${value.toLocaleString('vi-VN')}đ`;
}

export function formatVietnamTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

export function formatVietnamDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

/**
 * Calculate line item amount using integer VND arithmetic (DECIMAL(18,0) rule).
 */
export function calculateLineTotal(item) {
  const qty = Math.trunc(Number(item?.quantity) || 0);
  const price = Math.trunc(Number(item?.unitPrice) || 0);
  return qty * price;
}

/**
 * Sum only non-Cancelled order details (UC06 BR03).
 */
export function calculateOrderTotal(items = []) {
  return items.reduce((sum, item) => {
    if (item.status === 'Cancelled') return sum;
    return sum + calculateLineTotal(item);
  }, 0);
}

/**
 * Check whether an order/session has at least one valid (non-Cancelled) item.
 */
export function hasValidItems(items = []) {
  return items.some((item) => item.status !== 'Cancelled');
}

/**
 * Check whether any non-cancelled item is still Preparing (UC06 BR02 warning).
 */
export function findPreparingItems(items = []) {
  return items.filter((item) => item.status === 'Preparing');
}

/**
 * Derive CustomerOrder status from its OrderDetails (docs/business-flows.md).
 */
export function deriveOrderStatus(items = []) {
  if (items.length === 0) return 'Preparing';
  const allCancelled = items.every((item) => item.status === 'Cancelled');
  if (allCancelled) return 'Cancelled';
  const nonCancelled = items.filter((item) => item.status !== 'Cancelled');
  const allDone = nonCancelled.every((item) => item.status === 'Done');
  return allDone ? 'Done' : 'Preparing';
}

/**
 * Loyalty points: floor(totalAmount / 10000) when linked to a member, else 0 (UC06 BR04).
 */
export function calculateLoyaltyPoints(totalAmount, hasMember) {
  if (!hasMember) return 0;
  const total = Math.trunc(Number(totalAmount) || 0);
  if (total <= 0) return 0;
  return Math.floor(total / 10000);
}

/**
 * Cash payment validation and change calculation (UC06 BR01, MS01).
 */
export function evaluateCashPayment(totalAmount, amountReceived) {
  const total = Math.trunc(Number(totalAmount) || 0);
  const received = Math.trunc(Number(amountReceived) || 0);
  if (Number.isNaN(received) || received < total) {
    return {
      valid: false,
      change: 0,
      message: 'Số tiền khách đưa nhỏ hơn tổng tiền thanh toán. Vui lòng kiểm tra và nhập lại.',
    };
  }
  return {
    valid: true,
    change: received - total,
    message: null,
  };
}

/**
 * BM5.1: Completion rate per dish = (done / total) * 100%.
 */
export function computeBm51Report(records = []) {
  const byDish = new Map();
  for (const row of records) {
    const entry = byDish.get(row.dishName) || {
      dishName: row.dishName,
      totalOrdered: 0,
      servedCount: 0,
      cancelledCount: 0,
    };
    entry.totalOrdered += row.quantity;
    if (row.status === 'Done') entry.servedCount += row.quantity;
    if (row.status === 'Cancelled') entry.cancelledCount += row.quantity;
    byDish.set(row.dishName, entry);
  }
  return Array.from(byDish.values()).map((entry) => ({
    ...entry,
    completionRate:
      entry.totalOrdered > 0
        ? Math.round((entry.servedCount / entry.totalOrdered) * 1000) / 10
        : 0,
  }));
}

/**
 * BM5.2: Successful paid sessions (100% of items Done) / total paid sessions * 100%.
 * IdleTimeout sessions are excluded (UC07 BR02).
 */
export function computeBm52Report(sessions = []) {
  const paidSessions = sessions.filter(
    (s) => s.status === 'Closed' && s.closeReason === 'Paid',
  );
  const totalPaid = paidSessions.length;
  const totalItems = paidSessions.reduce(
    (sum, s) => sum + s.items.reduce((a, i) => a + i.quantity, 0),
    0,
  );
  const doneItems = paidSessions.reduce(
    (sum, s) =>
      sum + s.items.filter((i) => i.status === 'Done').reduce((a, i) => a + i.quantity, 0),
    0,
  );
  const successfulTables = paidSessions.filter(
    (s) => s.items.length > 0 && s.items.every((i) => i.status === 'Done'),
  ).length;

  return {
    paidTableCount: totalPaid,
    totalItems,
    doneItems,
    successfulTables,
    tableSuccessRate:
      totalPaid > 0 ? Math.round((successfulTables / totalPaid) * 1000) / 10 : 0,
    itemCompletionRate:
      totalItems > 0 ? Math.round((doneItems / totalItems) * 1000) / 10 : 0,
  };
}

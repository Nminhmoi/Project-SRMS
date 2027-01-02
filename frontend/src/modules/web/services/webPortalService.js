import { webMockData } from '../domain/webMockData.js';

const supportRequests = [];
const reviewsBySession = new Map();
const supportDuplicateWindowMs = 60_000;
const vietnamTimeZone = 'Asia/Ho_Chi_Minh';

export async function getMenuByBranch(branchId) {
  const menu = webMockData.menusByBranch[branchId];
  if (!menu) {
    throw new Error(`Không tìm thấy thực đơn cho chi nhánh "${branchId}".`);
  }

  return {
    branch: { ...webMockData.branch },
    items: menu
      .filter((item) => item.status === 'Available')
      .map((item) => ({ ...item })),
  };
}

export async function getMemberCardInfo(cardNumber) {
  if (cardNumber !== webMockData.member.cardNumber) {
    throw new Error('Không tìm thấy thẻ thành viên.');
  }

  return {
    card: { ...webMockData.member },
    history: webMockData.orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item })),
    })),
  };
}

export async function submitSupportRequest({ tableId, sessionId = null, message }) {
  if (tableId !== webMockData.table.id) {
    throw new Error('Không tìm thấy bàn cần hỗ trợ.');
  }

  if (sessionId !== null && sessionId !== webMockData.session.id) {
    throw new Error('Không tìm thấy phiên phục vụ.');
  }

  if (sessionId && webMockData.session.tableId !== tableId) {
    throw new Error('Phiên phục vụ không thuộc bàn yêu cầu hỗ trợ.');
  }

  if (typeof message !== 'string' || !message.trim()) {
    throw new Error('Vui lòng nhập nội dung cần hỗ trợ.');
  }

  const now = Date.now();
  const duplicateRequest = supportRequests.find((request) => (
    request.tableId === tableId
    && now - Date.parse(request.createdAt) < supportDuplicateWindowMs
  ));
  if (duplicateRequest) {
    throw new Error('Bàn vừa gửi yêu cầu hỗ trợ. Vui lòng đợi 60 giây trước khi gửi lại.');
  }

  const request = {
    id: `support-${supportRequests.length + 1}`,
    tableId,
    sessionId,
    message: message.trim(),
    status: 'Pending',
    createdAt: new Date(now).toISOString(),
  };
  supportRequests.push(request);
  return { ...request };
}

export async function submitReview({ sessionId, rating, comment = '' }) {
  if (sessionId !== webMockData.session.id) {
    throw new Error('Không tìm thấy phiên phục vụ.');
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('Số sao đánh giá phải là số nguyên từ 1 đến 5.');
  }

  if (typeof comment !== 'string') {
    throw new Error('Nội dung đánh giá phải là văn bản.');
  }

  const hasDoneItem = webMockData.orders.some((order) => (
    order.sessionId === sessionId
    && order.items.some((item) => item.status === 'Done')
  ));
  if (!hasDoneItem) {
    throw new Error('Chỉ có thể đánh giá sau khi phiên có ít nhất một món hoàn tất.');
  }

  if (reviewsBySession.has(sessionId)) {
    throw new Error('Phiên này đã gửi đánh giá.');
  }

  const review = {
    id: `review-${reviewsBySession.size + 1}`,
    sessionId,
    rating,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };
  reviewsBySession.set(sessionId, review);
  return { ...review };
}

export function formatUtcDateTime(utcTimestamp) {
  if (typeof utcTimestamp !== 'string' || !utcTimestamp.endsWith('Z')) {
    throw new Error('Thời gian đầu vào phải là chuỗi ISO theo UTC kết thúc bằng Z.');
  }

  const date = new Date(utcTimestamp);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Thời gian UTC không hợp lệ.');
  }

  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: vietnamTimeZone,
  }).format(date);
}

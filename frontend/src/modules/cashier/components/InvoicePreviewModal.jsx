import React from 'react';
import {
  calculateLineTotal,
  formatVietnamDateTime,
  formatVnd,
} from '../domain/cashierDomain.js';
import { PrinterIcon } from './CashierIcons.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function InvoicePreviewModal({ receipt, onClose, onPrint }) {
  if (!receipt) return null;

  const isCash = receipt.method === 'Cash';

  return (
    <div
      className="pos-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pos-invoice-title"
    >
      <div className="pos-modal">
        <div className="pos-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 id="pos-invoice-title" className="pos-h1">
              Hóa đơn thanh toán
            </h2>
            <StatusBadge tone="green" icon="✓" label="Đã thanh toán" />
          </div>
          <button
            type="button"
            className="pos-icon-btn"
            aria-label="Đóng"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="pos-modal-body">
          <div className="pos-receipt">
            <div className="pos-receipt-head">
              <div style={{ fontWeight: 700, fontSize: 18 }}>SELF RESTAURANT · SRMS</div>
              <div className="pos-sub">{receipt.branchName} · TP. Hồ Chí Minh</div>
            </div>

            <div className="pos-receipt-meta">
              <div>
                <span style={{ color: '#64748B' }}>Mã hóa đơn: </span>
                <strong>{receipt.invoiceId}</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: '#64748B' }}>Bàn số: </span>
                <strong>{receipt.tableCode}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Mã đơn: </span>
                <strong>{receipt.orderCode}</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: '#64748B' }}>Ngày giờ: </span>
                <strong className="pos-tabular">{formatVietnamDateTime(receipt.paidAt)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Thu ngân: </span>
                <strong>{receipt.cashierName}</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: '#64748B' }}>Phương thức: </span>
                <strong>{isCash ? 'Tiền mặt' : 'Chuyển khoản (QR)'}</strong>
              </div>
              {receipt.referenceCode && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ color: '#64748B' }}>Mã tham chiếu CK: </span>
                  <strong>{receipt.referenceCode}</strong>
                </div>
              )}
            </div>

            <table className="pos-data-table" style={{ borderTop: '1px solid #E0E0E0' }}>
              <thead>
                <tr>
                  <th>Tên món</th>
                  <th className="is-center">SL</th>
                  <th className="is-right">Đơn giá</th>
                  <th className="is-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {receipt.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.dishName}</td>
                    <td className="is-center pos-tabular">{item.quantity}</td>
                    <td className="is-right pos-tabular">{formatVnd(item.unitPrice)}</td>
                    <td className="is-right pos-tabular" style={{ fontWeight: 600 }}>
                      {formatVnd(calculateLineTotal(item))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="pos-row-between" style={{ fontSize: 16, fontWeight: 700 }}>
                <span>Tổng tiền (VNĐ)</span>
                <span className="pos-tabular" style={{ color: '#FF5722' }}>
                  {formatVnd(receipt.totalAmount)}
                </span>
              </div>
              <div className="pos-row-between" style={{ fontSize: 13, color: '#64748B' }}>
                <span>{isCash ? 'Khách đưa (VNĐ)' : 'Đã chuyển khoản (VNĐ)'}</span>
                <span className="pos-tabular" style={{ color: '#1E293B' }}>
                  {formatVnd(receipt.amountReceived)}
                </span>
              </div>
              {isCash && (
                <div className="pos-row-between" style={{ fontSize: 13, color: '#64748B' }}>
                  <span>Trả lại (VNĐ)</span>
                  <span className="pos-tabular" style={{ color: '#166534', fontWeight: 600 }}>
                    {formatVnd(receipt.changeAmount)}
                  </span>
                </div>
              )}
              <div
                className="pos-row-between"
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#166534',
                  paddingTop: 8,
                  borderTop: '1px solid #E0E0E0',
                }}
              >
                <span>Điểm cộng chính thức (10.000đ = 1 điểm)</span>
                <span className="pos-tabular">{receipt.pointsEarned} điểm</span>
              </div>
            </div>
          </div>

          <div className="pos-callout pos-callout-green">
            <span>
              ✓ Thanh toán hoàn tất!{' '}
              <strong>{receipt.tableCode} đã được giải phóng về trạng thái ✓ Bàn trống.</strong>
            </span>
          </div>
        </div>

        <div className="pos-modal-footer">
          <button type="button" className="pos-btn pos-btn-secondary" onClick={onClose}>
            Đóng
          </button>
          <button type="button" className="pos-btn pos-btn-primary" onClick={onPrint}>
            <PrinterIcon />
            In hóa đơn
          </button>
        </div>
      </div>
    </div>
  );
}

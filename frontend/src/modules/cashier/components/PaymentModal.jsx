import React, { useEffect, useState } from 'react';
import {
  evaluateCashPayment,
  formatVnd,
} from '../domain/cashierDomain.js';
import { AlertIcon, QrPlaceholder } from './CashierIcons.jsx';

export default function PaymentModal({
  open,
  table,
  branch,
  onClose,
  onConfirm,
}) {
  const [method, setMethod] = useState('Cash');
  const [cashReceived, setCashReceived] = useState('500000');
  const [referenceCode, setReferenceCode] = useState('');
  const [transferConfirmed, setTransferConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const session = table?.session;
  const totalAmount = session?.totalAmount || 0;

  useEffect(() => {
    if (open && session) {
      setMethod('Cash');
      setCashReceived(String(Math.max(500000, totalAmount)));
      setReferenceCode('');
      setTransferConfirmed(false);
      setSubmitError('');
      setSubmitting(false);
    }
  }, [open, session?.id, totalAmount]);

  if (!open || !table || !session) return null;

  const cashCheck = evaluateCashPayment(totalAmount, cashReceived);
  const canConfirm =
    method === 'Cash' ? cashCheck.valid : transferConfirmed;

  async function handleConfirm() {
    if (!canConfirm || submitting) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const result = await onConfirm({
        tableId: table.id,
        method,
        amountReceived: Number(cashReceived),
        referenceCode,
        transferConfirmed,
      });
      if (!result?.ok) {
        setSubmitError(result?.message || 'Không thể hoàn tất thanh toán.');
      }
    } catch (error) {
      setSubmitError(error?.message || 'Không thể kết nối hệ thống. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="pos-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pos-payment-title"
    >
      <div className="pos-modal">
        <div className="pos-modal-header">
          <div>
            <h2 id="pos-payment-title" className="pos-h1">
              Thanh toán · {table.code} · {session.orderCode}
            </h2>
            <p className="pos-sub">
              Tổng tiền cần thanh toán:{' '}
              <strong style={{ color: '#FF5722', fontSize: 14 }} className="pos-tabular">
                {formatVnd(totalAmount)}
              </strong>
            </p>
          </div>
          <button
            type="button"
            className="pos-icon-btn"
            aria-label="Đóng"
            disabled={submitting}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="pos-modal-body">
          <div className="pos-method-switch" role="tablist">
            <button
              type="button"
              role="tab"
              disabled={submitting}
              aria-selected={method === 'Cash'}
              className={`pos-method-btn ${method === 'Cash' ? 'is-active' : ''}`}
              onClick={() => {
                setMethod('Cash');
                setSubmitError('');
              }}
            >
              Tiền mặt
            </button>
            <button
              type="button"
              role="tab"
              disabled={submitting}
              aria-selected={method === 'BankTransfer'}
              className={`pos-method-btn ${method === 'BankTransfer' ? 'is-active' : ''}`}
              onClick={() => {
                setMethod('BankTransfer');
                setSubmitError('');
              }}
            >
              Chuyển khoản (QR)
            </button>
          </div>

          {method === 'Cash' ? (
            <>
              <div>
                <label
                  htmlFor="pos-cash-input"
                  style={{ display: 'block', fontWeight: 500, marginBottom: 6 }}
                >
                  Số tiền khách đưa (VNĐ)
                </label>
                <input
                  id="pos-cash-input"
                  type="number"
                  disabled={submitting}
                  step="1000"
                  min="0"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="pos-input pos-tabular"
                  style={{ width: '100%', fontSize: 16, fontWeight: 600 }}
                />
                <div className="pos-quick-amounts">
                  <button
                    type="button"
                    className="pos-quick-btn"
                    disabled={submitting}
                    onClick={() => setCashReceived(String(totalAmount))}
                  >
                    Đúng tiền ({formatVnd(totalAmount)})
                  </button>
                  <button
                    type="button"
                    className="pos-quick-btn"
                    disabled={submitting}
                    onClick={() => setCashReceived('500000')}
                  >
                    500.000đ
                  </button>
                  <button
                    type="button"
                    className="pos-quick-btn"
                    disabled={submitting}
                    onClick={() => setCashReceived('1000000')}
                  >
                    1.000.000đ
                  </button>
                  <button
                    type="button"
                    className="pos-quick-btn is-danger"
                    disabled={submitting}
                    onClick={() => setCashReceived('400000')}
                  >
                    Test thiếu tiền (400.000đ)
                  </button>
                </div>
              </div>

              {!cashCheck.valid && (
                <div className="pos-callout pos-callout-red">
                  <AlertIcon size={16} />
                  <span>{cashCheck.message}</span>
                </div>
              )}

              <div className="pos-change-box">
                <span style={{ color: '#64748B' }}>Tiền thừa trả khách</span>
                <span
                  className="pos-tabular"
                  style={{ fontSize: 22, fontWeight: 700, color: '#166534' }}
                >
                  {formatVnd(cashCheck.change)}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="pos-qr-card">
                <div className="pos-qr-box">
                  <QrPlaceholder />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
                  <strong>Tài khoản nhận tiền · {branch.name}</strong>
                  <span style={{ color: '#64748B' }}>
                    Ngân hàng: <strong style={{ color: '#1E293B' }}>{branch.bankName}</strong>
                  </span>
                  <span style={{ color: '#64748B' }}>
                    Số tài khoản:{' '}
                    <strong style={{ color: '#1E293B' }} className="pos-tabular">
                      {branch.accountNumber}
                    </strong>
                  </span>
                  <span style={{ color: '#64748B' }}>
                    Nội dung CK:{' '}
                    <strong style={{ color: '#FF5722' }}>
                      SRMS Q1 {table.code.replace(/\s+/g, '')} {session.orderCode}
                    </strong>
                  </span>
                  <div style={{ marginTop: 4 }}>
                    <span className="pos-badge pos-badge-amber">
                      ⏳ Xác nhận thủ công (không qua cổng thanh toán)
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="pos-transfer-ref"
                  style={{ display: 'block', fontWeight: 500, marginBottom: 6 }}
                >
                  Mã tham chiếu giao dịch (tùy chọn)
                </label>
                <input
                  id="pos-transfer-ref"
                  type="text"
                  disabled={submitting}
                  value={referenceCode}
                  onChange={(e) => setReferenceCode(e.target.value)}
                  placeholder="Ví dụ: FT261231998821"
                  className="pos-input"
                  style={{ width: '100%' }}
                />
              </div>

              <label className="pos-confirm-check">
                <input
                  type="checkbox"
                  disabled={submitting}
                  checked={transferConfirmed}
                  onChange={(e) => setTransferConfirmed(e.target.checked)}
                />
                <span>
                  Tôi xác nhận đã kiểm tra và <strong>nhận đủ {formatVnd(totalAmount)}</strong>{' '}
                  vào tài khoản nhà hàng.
                </span>
              </label>
            </>
          )}

          {submitError && (
            <div className="pos-callout pos-callout-red">
              <AlertIcon size={16} />
              <span>{submitError}</span>
            </div>
          )}
        </div>

        {/* Form No.6/DD: Hủy on the left, primary action on the right */}
        <div className="pos-modal-footer">
          <button
            type="button"
            className="pos-btn pos-btn-secondary"
            disabled={submitting}
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="button"
            className="pos-btn pos-btn-primary"
            disabled={!canConfirm || submitting}
            onClick={handleConfirm}
          >
            {submitting ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
          </button>
        </div>
      </div>
    </div>
  );
}

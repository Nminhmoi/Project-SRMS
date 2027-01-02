import React, { useEffect, useMemo, useRef, useState } from 'react';
import './cashier.css';
import { createDemoCashierService } from './services/demoCashierService.js';
import { formatVietnamTime } from './domain/cashierDomain.js';
import {
  BellIcon,
  BrandReceiptIcon,
  ChartIcon,
  ReceiptIcon,
} from './components/CashierIcons.jsx';
import StatusBadge from './components/StatusBadge.jsx';
import PaymentModal from './components/PaymentModal.jsx';
import InvoicePreviewModal from './components/InvoicePreviewModal.jsx';
import PosDashboardPage from './pages/PosDashboardPage.jsx';
import EndOfDayReportPage from './pages/EndOfDayReportPage.jsx';

export default function CashierModule({ service }) {
  const activeService = useMemo(
    () => service || createDemoCashierService(),
    [service],
  );

  const [snapshot, setSnapshot] = useState(null);
  const [view, setView] = useState('pos');
  const [selectedTableId, setSelectedTableId] = useState('T05');
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [bellOpen, setBellOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  function showToast(message) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }

  useEffect(() => {
    let mounted = true;
    activeService.loadState().then((data) => {
      if (mounted) setSnapshot(data);
    });
    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [activeService]);

  if (!snapshot) {
    return (
      <div className="pos-root" style={{ display: 'grid', placeItems: 'center' }}>
        <span style={{ color: '#64748B' }}>Đang tải SRMS Cashier POS...</span>
      </div>
    );
  }

  const { branch, cashier, tables, supportRequests, report } = snapshot;
  const pendingSupports = supportRequests.filter((r) => r.status === 'Pending');
  const selectedTable = tables.find((t) => t.id === selectedTableId) || null;

  async function handleToggleMember(tableId) {
    const res = await activeService.toggleMember(tableId);
    if (res.ok) {
      setSnapshot(res.snapshot);
      showToast(
        res.linked
          ? 'Đã áp dụng thẻ thành viên tích điểm'
          : 'Đã bỏ liên kết thẻ thành viên',
      );
    } else {
      showToast(res.message);
    }
  }

  async function handleResolveSupport(requestId) {
    const res = await activeService.resolveSupportRequest(requestId);
    if (res.ok) {
      setSnapshot(res.snapshot);
      showToast('Đã đánh dấu xử lý yêu cầu hỗ trợ');
    }
  }

  async function handleStartPayment(tableId) {
    const res = await activeService.prepareCheckout(tableId);
    if (res.ok) {
      setSnapshot(res.snapshot);
      setPaymentOpen(true);
    } else {
      showToast(res.message);
    }
  }

  async function handleConfirmPayment(payload) {
    const res = await activeService.completePayment(payload);
    if (res.ok) {
      setSnapshot(res.snapshot);
      setPaymentOpen(false);
      setReceipt(res.receipt);
    }
    return res;
  }

  return (
    <div className="pos-root">
      <header className="pos-header">
        <div className="pos-header-inner">
          <div className="pos-brand">
            <div className="pos-brand-icon">
              <BrandReceiptIcon />
            </div>
            <div>
              <div className="pos-brand-title-row">
                <span className="pos-brand-title">SRMS · Cashier POS</span>
                <span className="pos-branch-pill">{branch.name}</span>
              </div>
              <div className="pos-brand-sub">
                Phân hệ Thu ngân &amp; Thanh toán
              </div>
            </div>
          </div>

          <nav className="pos-nav" aria-label="Điều hướng POS">
            <button
              type="button"
              className={`pos-nav-btn ${view === 'pos' ? 'is-active' : ''}`}
              onClick={() => setView('pos')}
            >
              <ReceiptIcon />
              Thanh toán
            </button>
            <button
              type="button"
              className={`pos-nav-btn ${view === 'report' ? 'is-active' : ''}`}
              onClick={() => setView('report')}
            >
              <ChartIcon />
              Báo cáo cuối ngày
            </button>
          </nav>

          <div className="pos-header-right">
            <div className="pos-bell-wrap">
              <button
                type="button"
                className="pos-btn pos-btn-secondary pos-btn-sm"
                onClick={() => setBellOpen((o) => !o)}
                aria-label="Yêu cầu hỗ trợ từ bàn"
              >
                <BellIcon />
                <span>Hỗ trợ</span>
                {pendingSupports.length > 0 && (
                  <span className="pos-bell-count">{pendingSupports.length}</span>
                )}
              </button>

              {bellOpen && (
                <div className="pos-popover">
                  <div className="pos-row-between" style={{ marginBottom: 10 }}>
                    <strong>Yêu cầu hỗ trợ</strong>
                    <button
                      type="button"
                      className="pos-icon-btn"
                      style={{ width: 28, height: 28, fontSize: 13 }}
                      onClick={() => setBellOpen(false)}
                      aria-label="Đóng popover hỗ trợ"
                    >
                      ✕
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {supportRequests.map((req) => (
                      <div key={req.id} className="pos-support-item">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <strong>{req.tableCode}</strong>
                            <span className="pos-sub pos-tabular" style={{ margin: 0 }}>
                              {formatVietnamTime(req.createdAt)}
                            </span>
                            {req.status === 'Pending' && (
                              <StatusBadge tone="amber" icon="⏳" label="Chờ xử lý" />
                            )}
                            {req.status === 'Resolved' && (
                              <StatusBadge tone="green" icon="✓" label="Đã xử lý" />
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                            {req.reason}
                          </div>
                        </div>
                        {req.status === 'Pending' && (
                          <button
                            type="button"
                            className="pos-btn pos-btn-secondary pos-btn-sm"
                            onClick={() => handleResolveSupport(req.id)}
                          >
                            Đã xử lý
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pos-user">
              <div className="pos-avatar">{cashier.initials}</div>
              <div className="pos-user-info">
                <div className="pos-user-name">{cashier.fullName}</div>
                <div className="pos-user-role">Thu ngân · Ca tối</div>
              </div>
            </div>
          </div>
        </div>

        <nav className="pos-nav-mobile" aria-label="Điều hướng POS di động">
          <button
            type="button"
            className={`pos-nav-btn ${view === 'pos' ? 'is-active' : ''}`}
            onClick={() => setView('pos')}
          >
            Thanh toán
          </button>
          <button
            type="button"
            className={`pos-nav-btn ${view === 'report' ? 'is-active' : ''}`}
            onClick={() => setView('report')}
          >
            Báo cáo cuối ngày
          </button>
        </nav>
      </header>

      <main className="pos-main">
        {view === 'pos' ? (
          <PosDashboardPage
            branch={branch}
            tables={tables}
            supportRequests={supportRequests}
            selectedTableId={selectedTableId}
            onSelectTable={setSelectedTableId}
            onToggleMember={handleToggleMember}
            onResolveSupport={handleResolveSupport}
            onStartPayment={handleStartPayment}
          />
        ) : (
          <EndOfDayReportPage
            branch={branch}
            report={report}
            onPrintReport={() =>
              showToast('Đã xuất và gửi lệnh in báo cáo cuối ngày thành công!')
            }
          />
        )}
      </main>

      <PaymentModal
        open={paymentOpen}
        table={selectedTable}
        branch={branch}
        onClose={() => setPaymentOpen(false)}
        onConfirm={handleConfirmPayment}
      />

      <InvoicePreviewModal
        receipt={receipt}
        onClose={() => setReceipt(null)}
        onPrint={() => showToast('Đã gửi lệnh in hóa đơn thành công!')}
      />

      {toast && (
        <div className="pos-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

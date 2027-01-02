import React, { useState } from 'react';
import { formatVietnamTime, formatVnd } from '../domain/cashierDomain.js';
import { AlertIcon, PrinterIcon } from '../components/CashierIcons.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function EndOfDayReportPage({
  branch,
  report,
  onPrintReport,
}) {
  const [shift, setShift] = useState('evening');
  const [tab, setTab] = useState('bm4');

  const {
    unpaidTables,
    totalRevenue,
    paidInvoiceCount,
    bm4Rows,
    bm51Rows,
    bm52Summary,
  } = report;

  return (
    <div className="pos-stack">
      {unpaidTables.length > 0 && (
        <div className="pos-callout pos-callout-amber">
          <span style={{ flexShrink: 0, marginTop: 1 }}>
            <AlertIcon />
          </span>
          <div>
            <strong>Cảnh báo:</strong> Hiện vẫn còn{' '}
            <strong>{unpaidTables.length}</strong> bàn chưa thanh toán (
            {unpaidTables.join(', ')}). Vui lòng kiểm tra trước khi chốt báo cáo cuối ngày.
          </div>
        </div>
      )}

      <div className="pos-card pos-card-pad pos-row-between">
        <div>
          <h1 className="pos-h1-lg">Báo cáo doanh thu &amp; thống kê cuối ngày</h1>
          <p className="pos-sub">
            {branch.name} · Tổng hợp doanh thu, món đã phục vụ và hiệu suất ca làm việc
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <select
            className="pos-select"
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            aria-label="Chọn ca làm việc"
          >
            <option value="evening">Hôm nay · Ca tối (17:00 – 22:00)</option>
            <option value="today">Hôm nay · Cả ngày</option>
            <option value="yesterday">Hôm qua · Cả ngày</option>
          </select>
          <button
            type="button"
            className="pos-btn pos-btn-primary"
            onClick={onPrintReport}
          >
            <PrinterIcon />
            In báo cáo
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="pos-kpi-grid">
        <div className="pos-card pos-card-pad">
          <div className="pos-kpi-label">Tổng doanh thu ngày</div>
          <div className="pos-kpi-value is-primary pos-tabular">
            {formatVnd(totalRevenue)}
          </div>
        </div>
        <div className="pos-card pos-card-pad">
          <div className="pos-kpi-label">Hóa đơn đã thanh toán</div>
          <div className="pos-kpi-value pos-tabular">{paidInvoiceCount}</div>
        </div>
        <div className="pos-card pos-card-pad">
          <div className="pos-kpi-label">Tổng số món đã gọi</div>
          <div className="pos-kpi-value pos-tabular">{bm52Summary.totalItems}</div>
        </div>
        <div className="pos-card pos-card-pad">
          <div className="pos-kpi-label">Tỷ lệ hoàn thành món</div>
          <div className="pos-kpi-value is-green pos-tabular">
            {bm52Summary.itemCompletionRate}%
          </div>
        </div>
        <div className="pos-card pos-card-pad">
          <div className="pos-kpi-label">Tỷ lệ phục vụ bàn thành công</div>
          <div className="pos-kpi-value is-green pos-tabular">
            {bm52Summary.tableSuccessRate}%
          </div>
        </div>
      </div>

      {/* Report Tables */}
      <div className="pos-card" style={{ overflow: 'hidden' }}>
        <div className="pos-subtabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bm4'}
            className={`pos-subtab ${tab === 'bm4' ? 'is-active' : ''}`}
            onClick={() => setTab('bm4')}
          >
            Món ăn theo bàn
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bm51'}
            className={`pos-subtab ${tab === 'bm51' ? 'is-active' : ''}`}
            onClick={() => setTab('bm51')}
          >
            Món ăn được phục vụ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bm52'}
            className={`pos-subtab ${tab === 'bm52' ? 'is-active' : ''}`}
            onClick={() => setTab('bm52')}
          >
            Tổng kết theo ca/ngày
          </button>
        </div>

        <div className="pos-card-pad pos-table-wrap">
          {tab === 'bm4' && (
            <>
              <div className="pos-sub" style={{ marginBottom: 12 }}>
                <strong>Báo cáo món ăn theo bàn</strong> — {branch.name}
              </div>
              <table className="pos-data-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Bàn số</th>
                    <th>Món ăn</th>
                    <th className="is-center">SL gọi</th>
                    <th className="is-center">Thời gian gọi</th>
                    <th className="is-center">Thời gian hoàn tất</th>
                  </tr>
                </thead>
                <tbody>
                  {bm4Rows.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="pos-tabular">{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{row.tableCode}</td>
                      <td>{row.dishName}</td>
                      <td className="is-center pos-tabular">{row.quantity}</td>
                      <td className="is-center pos-tabular">
                        {formatVietnamTime(row.orderTime)}
                      </td>
                      <td className="is-center">
                        {row.status === 'Done' && (
                          <span className="pos-tabular">
                            {formatVietnamTime(row.readyTime)}
                          </span>
                        )}
                        {row.status === 'Preparing' && (
                          <StatusBadge tone="amber" icon="⏳" label="Đang chế biến" />
                        )}
                        {row.status === 'Cancelled' && (
                          <StatusBadge tone="red" icon="✕" label="Đã hủy" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {tab === 'bm51' && (
            <>
              <div className="pos-sub" style={{ marginBottom: 12 }}>
                <strong>Báo cáo món ăn được phục vụ</strong> — {branch.name}
              </div>
              <table className="pos-data-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Món ăn</th>
                    <th className="is-center">Số lần gọi</th>
                    <th className="is-center">Số lượng phục vụ</th>
                    <th className="is-center">Số món bị hủy</th>
                    <th className="is-right">Tỷ lệ hoàn thành (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {bm51Rows.map((row, idx) => (
                    <tr key={row.dishName}>
                      <td className="pos-tabular">{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{row.dishName}</td>
                      <td className="is-center pos-tabular">{row.totalOrdered}</td>
                      <td className="is-center pos-tabular">{row.servedCount}</td>
                      <td className="is-center pos-tabular">{row.cancelledCount}</td>
                      <td
                        className="is-right pos-tabular"
                        style={{
                          fontWeight: 600,
                          color: row.completionRate === 100 ? '#166534' : '#92400E',
                        }}
                      >
                        {row.completionRate.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {tab === 'bm52' && (
            <>
              <div className="pos-sub" style={{ marginBottom: 12 }}>
                <strong>Báo cáo tổng kết phục vụ theo ca/ngày</strong> —{' '}
                {branch.name}
              </div>
              <table className="pos-data-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Chi nhánh</th>
                    <th className="is-center">Số bàn phục vụ</th>
                    <th className="is-center">Tổng số món gọi</th>
                    <th className="is-center">Số món hoàn tất</th>
                    <th className="is-right">Tỷ lệ hoàn thành (%)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="pos-tabular">1</td>
                    <td style={{ fontWeight: 600 }}>{branch.name}</td>
                    <td className="is-center pos-tabular">
                      {bm52Summary.paidTableCount}
                    </td>
                    <td className="is-center pos-tabular">{bm52Summary.totalItems}</td>
                    <td className="is-center pos-tabular">{bm52Summary.doneItems}</td>
                    <td
                      className="is-right pos-tabular"
                      style={{ fontWeight: 600, color: '#166534' }}
                    >
                      {bm52Summary.tableSuccessRate.toFixed(1)}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

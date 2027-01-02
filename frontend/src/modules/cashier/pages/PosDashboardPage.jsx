import React, { useState } from 'react';
import {
  calculateLineTotal,
  findPreparingItems,
  formatVietnamTime,
  formatVnd,
  hasValidItems,
} from '../domain/cashierDomain.js';
import {
  AlertIcon,
  BellIcon,
  CardIcon,
  CashIcon,
  SearchIcon,
} from '../components/CashierIcons.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'pending', label: 'Chờ thanh toán' },
  { id: 'occupied', label: 'Đang có khách' },
  { id: 'empty', label: 'Bàn trống' },
];

function getTableBucket(table) {
  if (!table.session || !hasValidItems(table.session.items)) return 'empty';
  if (table.session.status === 'PaymentPending') return 'pending';
  return 'occupied';
}

function renderItemBadge(status) {
  if (status === 'Preparing') {
    return <StatusBadge tone="amber" icon="⏳" label="Đang chế biến" />;
  }
  if (status === 'Cancelled') {
    return <StatusBadge tone="red" icon="✕" label="Đã hủy" />;
  }
  return <StatusBadge tone="green" icon="✓" label="Đã nấu xong" />;
}

export default function PosDashboardPage({
  branch,
  tables,
  supportRequests,
  selectedTableId,
  onSelectTable,
  onToggleMember,
  onResolveSupport,
  onStartPayment,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const query = search.trim().toLowerCase();
  const filteredTables = tables.filter((t) => {
    const bucket = getTableBucket(t);
    const matchFilter = filter === 'all' || bucket === filter;
    const matchSearch =
      !query ||
      t.code.toLowerCase().includes(query) ||
      (t.session?.orderCode && t.session.orderCode.toLowerCase().includes(query));
    return matchFilter && matchSearch;
  });

  const selectedTable = tables.find((t) => t.id === selectedTableId) || null;
  const session = selectedTable?.session || null;
  const validSession = session && hasValidItems(session.items);
  const preparingItems = validSession ? findPreparingItems(session.items) : [];
  const pendingSupports = supportRequests.filter((r) => r.status === 'Pending');

  return (
    <div className="pos-dashboard-grid">
      {/* Left column: Table map + Support card */}
      <div className="pos-stack">
        <div className="pos-card pos-card-pad pos-stack">
          <div className="pos-row-between">
            <div>
              <h1 className="pos-h1">Sơ đồ bàn &amp; Tra cứu hóa đơn</h1>
              <p className="pos-sub">
                Chọn bàn để xem hóa đơn tạm tính và thực hiện thanh toán tại quầy
              </p>
            </div>
            <div className="pos-search-wrap">
              <span className="pos-search-icon">
                <SearchIcon />
              </span>
              <input
                type="text"
                className="pos-input"
                placeholder="Nhập mã bàn (vd: 05)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Tìm kiếm mã bàn"
              />
            </div>
          </div>

          <div className="pos-chips">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`pos-chip ${filter === f.id ? 'is-active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.id === 'all' ? `${f.label} (${tables.length})` : f.label}
              </button>
            ))}
          </div>

          {filteredTables.length === 0 ? (
            <div className="pos-empty-box" style={{ padding: 24 }}>
              <span style={{ color: '#64748B', fontSize: 13 }}>
                Không tìm thấy bàn phù hợp.
              </span>
            </div>
          ) : (
            <div className="pos-table-grid">
              {filteredTables.map((t) => {
                const bucket = getTableBucket(t);
                const isSelected = t.id === selectedTableId;
                const total = t.session?.totalAmount || 0;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`pos-table-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectTable(t.id)}
                  >
                    <div className="pos-table-name">{t.code}</div>
                    {bucket === 'empty' && (
                      <StatusBadge tone="green" icon="✓" label="Trống" />
                    )}
                    {bucket === 'pending' && (
                      <StatusBadge tone="amber" icon="⏳" label="Chờ TT" />
                    )}
                    {bucket === 'occupied' && (
                      <StatusBadge tone="amber" icon="⏳" label="Có khách" />
                    )}
                    <div
                      className={`pos-table-amount pos-tabular ${total > 0 ? 'has-total' : ''}`}
                    >
                      {total > 0 ? formatVnd(total) : '0đ'}
                    </div>
                    <div className="pos-table-order">
                      {t.session?.orderCode || 'Chưa có đơn'}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* UC10 Support requests */}
        <div className="pos-card pos-card-pad">
          <div className="pos-row-between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#FF5722' }}>
              <BellIcon />
              <h2 className="pos-h2">Yêu cầu hỗ trợ từ bàn</h2>
            </div>
            {pendingSupports.length > 0 ? (
              <StatusBadge
                tone="amber"
                icon="⏳"
                label={`${pendingSupports.length} chờ xử lý`}
              />
            ) : (
              <StatusBadge tone="green" icon="✓" label="Đã xử lý hết" />
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {supportRequests.map((req) => (
              <div key={req.id} className="pos-support-item">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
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
                    {req.status === 'Cancelled' && (
                      <StatusBadge tone="red" icon="✕" label="Đã hủy" />
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
                    {req.reason}
                  </div>
                </div>
                {req.status === 'Pending' && (
                  <button
                    type="button"
                    className="pos-btn pos-btn-secondary pos-btn-sm"
                    onClick={() => onResolveSupport(req.id)}
                  >
                    Đã xử lý
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right column: Active bill summary */}
      <div className="pos-card pos-card-pad pos-stack">
        {!validSession ? (
          <>
            <div className="pos-row-between">
              <h2 className="pos-h1">{selectedTable?.code || 'Chọn bàn'}</h2>
              <StatusBadge tone="green" icon="✓" label="Bàn trống" />
            </div>
            <div className="pos-empty-box">
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>
                Bàn hiện không có món nào cần thanh toán
              </div>
              <div style={{ fontSize: 13, color: '#64748B' }}>
                Vui lòng chọn bàn đang có khách như <strong>Bàn 05</strong>.
              </div>
            </div>
          </>
        ) : (
          <>
            <div
              className="pos-row-between"
              style={{ paddingBottom: 12, borderBottom: '1px solid #E0E0E0' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h2 className="pos-h1">{selectedTable.code}</h2>
                  <span style={{ color: '#64748B', fontWeight: 600 }}>
                    · {session.orderCode}
                  </span>
                </div>
                <p className="pos-sub">
                  Phiên phục vụ đang mở · {branch.name}
                </p>
              </div>
              <StatusBadge
                tone="amber"
                icon="⏳"
                label={
                  session.status === 'PaymentPending'
                    ? 'Chờ thanh toán'
                    : 'Bàn đang có khách'
                }
              />
            </div>

            {preparingItems.length > 0 && (
              <div className="pos-callout pos-callout-amber">
                <span style={{ flexShrink: 0, marginTop: 1 }}>
                  <AlertIcon size={16} />
                </span>
                <div>
                  <strong>Cảnh báo:</strong> Bàn vẫn còn món{' '}
                  <strong>
                    {preparingItems.map((i) => `${i.quantity} ${i.dishName}`).join(', ')}
                  </strong>{' '}
                  đang ở trạng thái <strong>⏳ Đang chế biến</strong>. Vui lòng xác nhận
                  trước khi chốt thanh toán.
                </div>
              </div>
            )}

            <div className="pos-table-wrap">
              <table className="pos-data-table">
                <thead>
                  <tr>
                    <th>Món ăn</th>
                    <th className="is-center">Giờ</th>
                    <th className="is-center">SL</th>
                    <th className="is-right">Đơn giá</th>
                    <th className="is-right">Thành tiền</th>
                    <th className="is-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {session.items.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.dishName}</td>
                      <td className="is-center pos-tabular" style={{ color: '#64748B' }}>
                        {formatVietnamTime(item.orderTime)}
                      </td>
                      <td className="is-center pos-tabular" style={{ fontWeight: 600 }}>
                        {item.quantity}
                      </td>
                      <td className="is-right pos-tabular" style={{ color: '#64748B' }}>
                        {formatVnd(item.unitPrice)}
                      </td>
                      <td className="is-right pos-tabular" style={{ fontWeight: 600 }}>
                        {formatVnd(calculateLineTotal(item))}
                      </td>
                      <td className="is-right">{renderItemBadge(item.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* UC03 Member link */}
            <div className="pos-member-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="pos-member-icon">
                  <CardIcon />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {session.member
                      ? `${session.member.fullName} · ${session.member.cardCode}`
                      : 'Chưa gắn thẻ thành viên'}
                  </div>
                  <div className="pos-sub" style={{ margin: 0 }}>
                    {session.member
                      ? `Tạm tính: +${session.pointsEarned} điểm (10.000đ = 1 điểm)`
                      : 'Quét thẻ trước khi chốt để tích điểm'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="pos-btn pos-btn-secondary pos-btn-sm"
                onClick={() => onToggleMember(selectedTable.id)}
              >
                {session.member ? 'Bỏ gắn thẻ' : 'Quét thẻ thành viên'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 4 }}>
              <div className="pos-total-row">
                <span className="pos-total-label">Tổng tiền phải trả</span>
                <span className="pos-total-value pos-tabular">
                  {formatVnd(session.totalAmount)}
                </span>
              </div>
              <button
                type="button"
                className="pos-btn pos-btn-primary pos-btn-lg"
                onClick={() => onStartPayment(selectedTable.id)}
              >
                <CashIcon />
                Thanh toán {selectedTable.code}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

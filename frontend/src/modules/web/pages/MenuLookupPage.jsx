import { useEffect, useMemo, useState } from 'react';
import { webMockData } from '../domain/webMockData.js';
import { getMenuByBranch } from '../services/webPortalService.js';
import BranchMenuFilter from '../components/BranchMenuFilter.jsx';
import '../web-portal.css';

const branches = Object.keys(webMockData.menusByBranch).map((id) => ({
  id,
  name: id === webMockData.branch.id ? webMockData.branch.name : id,
}));

const formatMoney = (amount) => `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;

export default function MenuLookupPage() {
  const [branchId, setBranchId] = useState(webMockData.branch.id);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setError('');

    getMenuByBranch(branchId)
      .then((result) => {
        if (isCurrent) setMenu(result);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setMenu(null);
          setError(requestError?.message || 'Chưa tải được thực đơn. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [branchId]);

  const categories = useMemo(
    () => ['Tất cả', ...new Set((menu?.items || []).map((item) => item.category))],
    [menu],
  );
  const visibleItems = selectedCategory === 'Tất cả'
    ? menu?.items || []
    : (menu?.items || []).filter((item) => item.category === selectedCategory);

  function changeBranch(nextBranchId) {
    setBranchId(nextBranchId);
    setSelectedCategory('Tất cả');
  }

  return (
    <main className="web-portal web-menu-page">
      <header className="web-page-heading">
        <div>
          <span className="web-eyebrow">SRMS · WEBSITE TRA CỨU</span>
          <h1>Thực đơn chi nhánh</h1>
          <p>Khám phá các món đang phục vụ tại chi nhánh bạn chọn.</p>
        </div>
        <span className="web-heading-mark" aria-hidden="true">MỞ CỬA</span>
      </header>

      <BranchMenuFilter
        branches={branches}
        selectedBranchId={branchId}
        onBranchChange={changeBranch}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      {error && <p className="web-alert web-alert-error" role="alert">{error}</p>}
      {loading ? (
        <p className="web-loading" role="status">Đang tải thực đơn…</p>
      ) : (
        <section className="web-menu-results" aria-label="Món ăn đang phục vụ">
          <div className="web-results-heading">
            <div>
              <span className="web-eyebrow">CHI NHÁNH</span>
              <h2>{menu?.branch.name || 'Thực đơn'}</h2>
            </div>
            <span className="web-result-count">{visibleItems.length} món</span>
          </div>

          {visibleItems.length ? (
            <div className="web-dish-grid">
              {visibleItems.map((item) => (
                <article className="web-dish-card" key={item.id}>
                  {item.image ? (
                    <img className="web-dish-image" src={item.image} alt={item.name} loading="lazy" decoding="async" />
                  ) : (
                    <div className="web-dish-placeholder" aria-hidden="true">SRMS</div>
                  )}
                  <div className="web-dish-content">
                    <div className="web-dish-meta">
                      <span>{item.category}</span>
                      <span className="web-status-badge" aria-label={`Trạng thái: ${item.status}`}>
                        <i aria-hidden="true" />
                        Đang phục vụ
                      </span>
                    </div>
                    <h3>{item.name}</h3>
                    <strong className="web-dish-price">{formatMoney(item.priceAmount)}</strong>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="web-empty-state">
              <strong>Chưa có món trong danh mục này</strong>
              <span>Hãy chọn danh mục khác để xem thực đơn.</span>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

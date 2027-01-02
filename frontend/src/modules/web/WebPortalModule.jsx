import { useState } from 'react';
import MemberPortalPage from './pages/MemberPortalPage.jsx';
import MenuLookupPage from './pages/MenuLookupPage.jsx';
import SupportRatingPage from './pages/SupportRatingPage.jsx';
import './web-portal.css';

const pages = [
  { id: 'menu', label: 'Thực đơn' },
  { id: 'member', label: 'Thành viên' },
  { id: 'support', label: 'Hỗ trợ & đánh giá' },
];

export default function WebPortalModule() {
  const [activePage, setActivePage] = useState('menu');

  return (
    <>
      <header className="web-shell-header">
        <a className="web-shell-brand" href="/web.html" aria-label="SRMS — Trang chủ website">
          SRMS <span>Self Restaurant</span>
        </a>
        <nav className="web-shell-nav" aria-label="Điều hướng website">
          {pages.map((page) => (
            <button
              key={page.id}
              type="button"
              className={activePage === page.id ? 'is-active' : ''}
              aria-current={activePage === page.id ? 'page' : undefined}
              onClick={() => setActivePage(page.id)}
            >
              {page.label}
            </button>
          ))}
        </nav>
      </header>
      {activePage === 'menu' && <MenuLookupPage />}
      {activePage === 'member' && <MemberPortalPage />}
      {activePage === 'support' && <SupportRatingPage />}
    </>
  );
}

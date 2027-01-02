import { useEffect, useState } from 'react';

export default function RegisterLinkModal({ notice, onClose, onSubmit }) {
  const [mode, setMode] = useState('register');

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmit(Object.fromEntries(formData.entries()));
  }

  return (
    <div
      className="web-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="web-register-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="web-register-modal-title"
      >
        <button className="web-modal-close" onClick={onClose} type="button" aria-label="Đóng">
          ×
        </button>
        <span className="web-eyebrow">SRMS · THÀNH VIÊN</span>
        <h2 id="web-register-modal-title">Đăng ký hoặc liên kết thẻ</h2>
        <p className="web-modal-intro">Chọn cách bạn muốn sử dụng chương trình thành viên SRMS.</p>

        <form id="web-register-form" onSubmit={handleSubmit}>
          <div className="web-modal-tabs" role="radiogroup" aria-label="Loại thao tác">
            <label className="web-modal-tab">
              <input
                checked={mode === 'register'}
                name="action"
                onChange={() => setMode('register')}
                type="radio"
                value="register"
              />
              <span>Đăng ký mới</span>
            </label>
            <label className="web-modal-tab">
              <input
                checked={mode === 'link'}
                name="action"
                onChange={() => setMode('link')}
                type="radio"
                value="link"
              />
              <span>Liên kết thẻ</span>
            </label>
          </div>

          <div className="web-register-fields">
            {mode === 'link' ? (
              <label className="web-filter-field">
                <span>Số thẻ thành viên</span>
                <input name="cardNumber" placeholder="Ví dụ: SRMS-8899" required />
              </label>
            ) : (
              <label className="web-filter-field">
                <span>Họ và tên</span>
                <input name="customerName" autoComplete="name" placeholder="Nhập họ và tên" required />
              </label>
            )}
            <label className="web-filter-field">
              <span>Số điện thoại</span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="Nhập số điện thoại" required />
            </label>
          </div>
          {notice && <p className="web-alert web-alert-error" role="status">{notice}</p>}
          <div className="web-modal-actions">
            <button className="web-button web-button-quiet" onClick={onClose} type="button">Đóng</button>
            <button className="web-button web-button-primary" type="submit">Tiếp tục</button>
          </div>
        </form>
      </section>
    </div>
  );
}

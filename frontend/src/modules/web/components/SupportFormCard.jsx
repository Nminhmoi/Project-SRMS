import { useState } from 'react';

export default function SupportFormCard({
  error,
  isSubmitting,
  onDismissError,
  onSubmit,
}) {
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const succeeded = await onSubmit(message);
    if (succeeded) setMessage('');
  }

  return (
    <section className="web-form-card" aria-labelledby="web-support-title">
      <div className="web-form-card-heading">
        <span className="web-form-icon" aria-hidden="true">?</span>
        <div>
          <span className="web-eyebrow">CHÚNG TÔI LUÔN SẴN SÀNG</span>
          <h2 id="web-support-title">Gửi yêu cầu hỗ trợ</h2>
        </div>
      </div>
      <p className="web-form-description">Mô tả điều bạn cần, nhân viên tại chi nhánh sẽ hỗ trợ bạn.</p>

      <form className="web-feedback-form" onSubmit={handleSubmit}>
        <label className="web-filter-field">
          <span>Nội dung yêu cầu</span>
          <textarea
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              if (error) onDismissError();
            }}
            placeholder="Ví dụ: Tôi cần hỗ trợ về đơn hàng…"
            rows="5"
            required
          />
        </label>
        {error && (
          <div className="web-alert web-alert-error" role="alert">
            <button className="web-alert-close" onClick={onDismissError} type="button" aria-label="Đóng lỗi">×</button>
            <div className="web-error-details">
              <p><strong>code</strong><code>{error.code}</code></p>
              <p><strong>message</strong><span>{error.message}</span></p>
            </div>
          </div>
        )}
        <button className="web-button web-button-primary web-submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Đang gửi…' : 'Gửi yêu cầu'}
        </button>
        <p className="web-form-footnote">Yêu cầu trùng từ cùng bàn trong 60 giây sẽ bị từ chối.</p>
      </form>
    </section>
  );
}

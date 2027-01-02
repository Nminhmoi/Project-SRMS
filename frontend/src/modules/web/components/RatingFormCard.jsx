import { useState } from 'react';

export default function RatingFormCard({
  error,
  isSubmitting,
  isSubmitted,
  onDismissError,
  onSubmit,
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const succeeded = await onSubmit({ rating, comment });
    if (succeeded) setComment('');
  }

  return (
    <section className="web-form-card" aria-labelledby="web-rating-title">
      <div className="web-form-card-heading">
        <span className="web-form-icon web-form-icon-rating" aria-hidden="true">★</span>
        <div>
          <span className="web-eyebrow">Ý KIẾN CỦA BẠN RẤT QUÝ GIÁ</span>
          <h2 id="web-rating-title">Đánh giá trải nghiệm</h2>
        </div>
      </div>
      <p className="web-form-description">Đơn DH005 đã có món hoàn tất. Hãy chia sẻ cảm nhận của bạn.</p>

      <form className="web-feedback-form" onSubmit={handleSubmit}>
        <fieldset className="web-rating-field">
          <legend>Chất lượng trải nghiệm</legend>
          <div className="web-rating-stars" role="radiogroup" aria-label="Số sao từ 1 đến 5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                aria-label={`${star} sao`}
                aria-pressed={rating === star}
                className={star <= rating ? 'is-selected' : ''}
                key={star}
                onClick={() => {
                  setRating(star);
                  if (error) onDismissError();
                }}
                type="button"
              >
                ★
              </button>
            ))}
            <span>{rating} / 5</span>
          </div>
        </fieldset>
        <label className="web-filter-field">
          <span>Nhận xét <small>(không bắt buộc)</small></span>
          <textarea
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              if (error) onDismissError();
            }}
            placeholder="Điều gì khiến bạn hài lòng?"
            rows="4"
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
        {isSubmitted ? (
          <p className="web-alert web-alert-success" role="status">Phiên này đã nhận đánh giá của bạn.</p>
        ) : (
          <button className="web-button web-button-primary web-submit-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Đang gửi…' : 'Gửi đánh giá'}
          </button>
        )}
        <p className="web-form-footnote">Mỗi phiên chỉ gửi được một đánh giá; cần ít nhất một món hoàn tất.</p>
      </form>
    </section>
  );
}

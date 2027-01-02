import { useState } from 'react';
import RatingFormCard from '../components/RatingFormCard.jsx';
import SupportFormCard from '../components/SupportFormCard.jsx';
import { webMockData } from '../domain/webMockData.js';
import { submitReview, submitSupportRequest } from '../services/webPortalService.js';
import '../web-portal.css';

function normalizeError(error) {
  return {
    code: typeof error?.code === 'string' ? error.code : 'WEB_PORTAL_ERROR',
    message: typeof error?.message === 'string' && error.message
      ? error.message
      : 'Đã xảy ra lỗi. Vui lòng thử lại.',
  };
}

export default function SupportRatingPage() {
  const [supportSubmitting, setSupportSubmitting] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [supportError, setSupportError] = useState(null);
  const [reviewError, setReviewError] = useState(null);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [toast, setToast] = useState('');

  async function handleSupportSubmit(message) {
    setSupportSubmitting(true);
    setSupportError(null);
    setToast('');
    try {
      await submitSupportRequest({
        tableId: webMockData.table.id,
        sessionId: webMockData.session.id,
        message,
      });
      setToast(`Đã ghi nhận yêu cầu hỗ trợ cho đơn ${webMockData.orders[0].code}.`);
      return true;
    } catch (error) {
      setSupportError(normalizeError(error));
      return false;
    } finally {
      setSupportSubmitting(false);
    }
  }

  async function handleReviewSubmit({ rating, comment }) {
    setReviewSubmitting(true);
    setReviewError(null);
    setToast('');
    try {
      await submitReview({
        sessionId: webMockData.session.id,
        rating,
        comment,
      });
      setReviewSubmitted(true);
      setToast(`Cảm ơn bạn đã đánh giá đơn ${webMockData.orders[0].code}.`);
      return true;
    } catch (error) {
      setReviewError(normalizeError(error));
      return false;
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <main className="web-portal web-support-page">
      <header className="web-page-heading">
        <div>
          <span className="web-eyebrow">SRMS · CHĂM SÓC KHÁCH HÀNG</span>
          <h1>Hỗ trợ &amp; đánh giá</h1>
          <p>Gửi yêu cầu hỗ trợ hoặc chia sẻ trải nghiệm của bạn tại SRMS.</p>
        </div>
        <span className="web-order-reference">Đơn gần đây <strong>{webMockData.orders[0].code}</strong></span>
      </header>

      <div className="web-support-grid">
        <SupportFormCard
          error={supportError}
          isSubmitting={supportSubmitting}
          onDismissError={() => setSupportError(null)}
          onSubmit={handleSupportSubmit}
        />
        <RatingFormCard
          error={reviewError}
          isSubmitting={reviewSubmitting}
          isSubmitted={reviewSubmitted}
          onDismissError={() => setReviewError(null)}
          onSubmit={handleReviewSubmit}
        />
      </div>

      {toast && (
        <div className="web-toast" role="status">
          <span aria-hidden="true">✓</span>
          <p>{toast}</p>
          <button onClick={() => setToast('')} type="button" aria-label="Đóng thông báo">×</button>
        </div>
      )}
    </main>
  );
}

import { useEffect, useState } from 'react';
import MemberCardQR from '../components/MemberCardQR.jsx';
import RegisterLinkModal from '../components/RegisterLinkModal.jsx';
import { webMockData } from '../domain/webMockData.js';
import { formatUtcDateTime, getMemberCardInfo } from '../services/webPortalService.js';
import '../web-portal.css';

const formatMoney = (amount) => `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;

export default function MemberPortalPage() {
  const [memberInfo, setMemberInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalNotice, setModalNotice] = useState('');

  useEffect(() => {
    let isCurrent = true;

    getMemberCardInfo(webMockData.member.cardNumber)
      .then((result) => {
        if (isCurrent) setMemberInfo(result);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(requestError?.message || 'Chưa tải được thông tin thẻ thành viên.');
        }
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  function openRegisterLinkModal() {
    setModalNotice('');
    setIsModalOpen(true);
  }

  function handleRegisterLink() {
    setModalNotice('Biểu mẫu minh hoạ; đăng ký/liên kết chưa được lưu vì mock service chưa hỗ trợ thao tác này.');
  }

  const expectedOrder = memberInfo?.history.find((order) => order.code === 'DH005');

  return (
    <main className="web-portal web-member-page">
      <header className="web-page-heading">
        <div>
          <span className="web-eyebrow">SRMS · THÀNH VIÊN</span>
          <h1>Thẻ thành viên của bạn</h1>
          <p>Tra cứu thông tin thẻ, điểm và lịch sử dùng bữa.</p>
        </div>
        <button className="web-button web-button-primary" onClick={openRegisterLinkModal} type="button">
          Đăng ký / liên kết thẻ
        </button>
      </header>

      {error && <p className="web-alert web-alert-error" role="alert">{error}</p>}
      {loading ? (
        <p className="web-loading" role="status">Đang tải thông tin thành viên…</p>
      ) : memberInfo ? (
        <>
          <MemberCardQR member={memberInfo.card} />

          <section className="web-history-section">
            <div className="web-section-heading">
              <div>
                <span className="web-eyebrow">HOẠT ĐỘNG GẦN ĐÂY</span>
                <h2>Lịch sử đơn hàng</h2>
              </div>
              {expectedOrder && (
                <span className="web-points-preview">
                  Điểm dự kiến đơn DH005: +{expectedOrder.expectedPoints}
                </span>
              )}
            </div>
            <div className="web-history-list">
              {memberInfo.history.map((order) => (
                <article className="web-history-order" key={order.id}>
                  <div className="web-history-order-heading">
                    <div>
                      <span className="web-eyebrow">MÃ ĐƠN</span>
                      <h3>{order.code}</h3>
                    </div>
                    <time dateTime={order.createdAt}>{formatUtcDateTime(order.createdAt)}</time>
                  </div>
                  <ul className="web-history-items">
                    {order.items.map((item) => (
                      <li key={item.dishId}>
                        <span>{item.dishName} <small>× {item.quantity}</small></span>
                        <span className="web-order-item-status">{item.status === 'Done' ? 'Hoàn tất' : item.status}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="web-history-total">
                    <span>Tổng đơn</span>
                    <strong>{formatMoney(order.totalAmount)}</strong>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : null}

      {isModalOpen && (
        <RegisterLinkModal
          notice={modalNotice}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleRegisterLink}
        />
      )}
    </main>
  );
}

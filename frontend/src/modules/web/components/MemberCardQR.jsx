export default function MemberCardQR({ member }) {
  return (
    <section className="web-member-card" aria-label="Thẻ thành viên">
      <div className="web-member-card-copy">
        <span className="web-member-card-brand">SRMS <i aria-hidden="true">●</i> MEMBER</span>
        <p className="web-member-card-label">THẺ THÀNH VIÊN</p>
        <h2>{member.customerName}</h2>
        <p className="web-member-number">{member.cardNumber}</p>
        <div className="web-member-points">
          <span>Điểm hiện có</span>
          <strong>{new Intl.NumberFormat('vi-VN').format(member.pointsBalance)} <small>điểm</small></strong>
        </div>
      </div>
      <div className="web-qr-wrap">
        <svg className="web-qr-placeholder" viewBox="0 0 84 84" role="img" aria-label={`QR minh hoạ cho thẻ ${member.cardNumber}`}>
          <rect width="84" height="84" rx="4" fill="#fff" />
          <path d="M8 8h24v24H8zM52 8h24v24H52zM8 52h24v24H8z" fill="#263238" />
          <path d="M13 13h14v14H13zM57 13h14v14H57zM13 57h14v14H13z" fill="#fff" />
          <path d="M17 17h6v6h-6zM61 17h6v6h-6zM17 61h6v6h-6z" fill="#263238" />
          <path
            d="M38 8h6v6h-6zM36 18h8v6h-8zM38 28h6v8h-6zM50 36h8v6h-8zM64 36h6v8h-6zM34 40h8v6h-8zM46 48h6v8h-6zM58 48h8v6h-8zM38 54h6v8h-6zM48 64h8v6h-8zM62 60h8v8h-8zM34 70h8v6h-8z"
            fill="#263238"
          />
        </svg>
        <span>QR minh hoạ</span>
      </div>
    </section>
  );
}

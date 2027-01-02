import React, { useState } from 'react';
import './customer-ordering.css';

const sampleDishes = [
  {
    id: 'lau-thai-tomyum',
    name: 'Lẩu Thái Tomyum',
    category: 'Lẩu',
    price: 250000,
    image: '/assets/dish-lau-thai-tomyum.png',
    description: 'Chua cay đậm vị, dùng kèm rau và nấm.',
    available: true,
  },
  {
    id: 'thit-bo-my',
    name: 'Thịt bò Mỹ',
    category: 'Món nhúng',
    price: 120000,
    image: '/assets/dish-thit-bo-my.png',
    description: 'Thịt bò Mỹ thái lát, mềm và vừa vị.',
    available: true,
  },
];

const steps = [
  { id: 'menu', label: 'Thực đơn', icon: '▤' },
  { id: 'cart', label: 'Giỏ món', icon: '🛒' },
  { id: 'orders', label: 'Đơn tại bàn', icon: '◷' },
  { id: 'bill', label: 'Xem hóa đơn', icon: '▣' },
];

const formatMoney = (amount) => `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;

export default function CustomerOrderingModule({
  tableLabel = 'Bàn 05',
  orderCode = 'DH005',
  menuItems = sampleDishes,
  orders = [],
  onSubmitOrder,
}) {
  const [screen, setScreen] = useState('menu');
  const [category, setCategory] = useState('Tất cả');
  const [cart, setCart] = useState({ 'lau-thai-tomyum': 1, 'thit-bo-my': 2 });
  const [submittedItems, setSubmittedItems] = useState([]);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visibleDishes = category === 'Tất cả'
    ? menuItems
    : menuItems.filter((dish) => dish.category === category);

  const cartItems = menuItems
    .filter((dish) => (cart[dish.id] || 0) > 0)
    .map((dish) => ({ ...dish, quantity: cart[dish.id] }));
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const totalPortions = cartItems.reduce((total, item) => total + item.quantity, 0);
  const visibleOrders = orders.length ? orders : submittedItems;
  const orderSubtotal = visibleOrders.reduce((total, item) => total + item.price * item.quantity, 0);

  function updateQuantity(dishId, delta) {
    const dish = menuItems.find((item) => item.id === dishId);
    if (!dish?.available || submitting) return;
    setCart((current) => ({
      ...current,
      [dishId]: Math.max(0, (current[dishId] || 0) + delta),
    }));
    setSubmitMessage('');
  }

  async function submitOrder() {
    if (!cartItems.length) {
      setSubmitMessage('Giỏ món đang trống. Hãy chọn món trước khi gửi.');
      return;
    }
    if (!onSubmitOrder) {
      setSubmitMessage('Chưa kết nối chức năng gửi món. Giỏ món của bạn vẫn được giữ lại.');
      return;
    }
    setSubmitting(true);
    setSubmitMessage('');
    try {
      await onSubmitOrder(cartItems.map(({ id, quantity }) => ({ dishId: id, quantity })));
      setSubmittedItems(cartItems);
      setCart({});
      setScreen('orders');
    } catch (error) {
      setSubmitMessage(error?.message || 'Chưa gửi được món. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="srms-customer" aria-label="Gọi món tại bàn">
      <header className="srms-topbar">
        <div>
          <strong>SRMS</strong>
          <span>Gọi món tại bàn</span>
        </div>
        <span className="srms-table-chip">{tableLabel}</span>
      </header>

      <nav className="srms-steps" aria-label="Các bước gọi món">
        {steps.map((step, index) => (
          <button
            className={`srms-step ${screen === step.id ? 'is-active' : ''}`}
            key={step.id}
            onClick={() => setScreen(step.id)}
            type="button"
          >
            <span className="srms-step-icon" aria-hidden="true">{step.icon}</span>
            <span>{step.label}</span>
            <small>{String(index + 1).padStart(2, '0')}</small>
          </button>
        ))}
      </nav>

      {screen === 'menu' && (
        <MenuView
          category={category}
          dishes={visibleDishes}
          cart={cart}
          items={cartItems}
          subtotal={subtotal}
          totalPortions={totalPortions}
          tableLabel={tableLabel}
          onCategory={setCategory}
          onQuantity={updateQuantity}
          onOpenCart={() => setScreen('cart')}
        />
      )}
      {screen === 'cart' && (
        <CartView
          items={cartItems}
          subtotal={subtotal}
          totalPortions={totalPortions}
          tableLabel={tableLabel}
          message={submitMessage}
          submitting={submitting}
          onQuantity={updateQuantity}
          onSubmit={submitOrder}
          onBrowse={() => setScreen('menu')}
        />
      )}
      {screen === 'orders' && (
        <OrdersView
          items={visibleOrders}
          subtotal={orderSubtotal}
          orderCode={orderCode}
          tableLabel={tableLabel}
          onBill={() => setScreen('bill')}
        />
      )}
      {screen === 'bill' && (
        <BillView
          items={visibleOrders}
          subtotal={orderSubtotal}
          orderCode={orderCode}
          tableLabel={tableLabel}
          onBack={() => setScreen('orders')}
        />
      )}
    </main>
  );
}

function MenuView({ category, dishes: shownDishes, cart, items, subtotal, totalPortions, tableLabel, onCategory, onQuantity, onOpenCart }) {
  return (
    <>
      <Intro eyebrow="THỰC ĐƠN HÔM NAY" title="Chọn món cho bàn bạn" subtitle="Món ăn được cập nhật theo tình trạng phục vụ tại chi nhánh." />
      <div className="srms-layout">
        <section className="srms-main-column">
          <div className="srms-category-row" aria-label="Danh mục thực đơn">
            {['Tất cả', 'Lẩu', 'Món nhúng'].map((item) => (
              <button className={`srms-category ${category === item ? 'is-active' : ''}`} key={item} onClick={() => onCategory(item)} type="button">{item}</button>
            ))}
          </div>
          <div className="srms-dish-grid">
            {shownDishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} quantity={cart[dish.id] || 0} onQuantity={onQuantity} />
            ))}
          </div>
        </section>
        <CartSummary items={items} subtotal={subtotal} totalPortions={totalPortions} tableLabel={tableLabel} onOpenCart={onOpenCart} />
      </div>
    </>
  );
}

function DishCard({ dish, quantity, onQuantity }) {
  return (
    <article className="srms-dish-card">
      <div className="srms-dish-image-wrap">
        <img className="srms-dish-image" src={dish.image} alt={dish.name} loading="lazy" decoding="async" />
        <span className={`srms-availability ${dish.available ? 'available' : 'unavailable'}`}>
          <i />{dish.available ? 'Đang phục vụ' : 'Tạm hết'}
        </span>
      </div>
      <div className="srms-dish-content">
        <div className="srms-dish-copy">
          <span className="srms-dish-category">{dish.category}</span>
          <h2>{dish.name}</h2>
          <p>{dish.description}</p>
          <strong className="srms-dish-price">{formatMoney(dish.price)} <span>/ phần</span></strong>
        </div>
        <div className="srms-quantity srms-quantity-card" aria-label={`Số lượng ${dish.name}`}>
          {quantity > 0 ? (
            <>
              <button onClick={() => onQuantity(dish.id, -1)} type="button" aria-label={`Giảm ${dish.name}`}>−</button>
              <span>{quantity}</span>
              <button onClick={() => onQuantity(dish.id, 1)} type="button" aria-label={`Tăng ${dish.name}`}>+</button>
            </>
          ) : (
              <button className="srms-add-button" disabled={!dish.available} onClick={() => onQuantity(dish.id, 1)} type="button">{dish.available ? '+ Thêm món' : 'Tạm hết'}</button>
          )}
        </div>
      </div>
    </article>
  );
}

function CartSummary({ items, subtotal, totalPortions, tableLabel, onOpenCart }) {
  return (
    <aside className="srms-summary srms-sticky-summary">
      <div className="srms-summary-title"><span className="srms-icon-tile">🛒</span><div><h2>Giỏ món</h2><p>{tableLabel} · Gọi món tại bàn</p></div></div>
      {items.length ? (
        <ul className="srms-summary-list">
          {items.map((item) => <li key={item.id}><span>{item.name} <small>× {item.quantity}</small></span><strong>{formatMoney(item.price * item.quantity)}</strong></li>)}
        </ul>
      ) : <p className="srms-empty">Chưa có món trong giỏ.</p>}
      <div className="srms-summary-line"><span>Số phần</span><strong>{totalPortions} phần</strong></div>
      <div className="srms-summary-total"><span>Tạm tính</span><strong>{formatMoney(subtotal)}</strong></div>
      <button className="srms-primary-button" onClick={onOpenCart} type="button">Xem giỏ món <span>→</span></button>
      <p className="srms-summary-note">Giá tạm tính, hóa đơn được xác nhận tại quầy thu ngân.</p>
    </aside>
  );
}

function CartView({ items, subtotal, totalPortions, tableLabel, message, submitting, onQuantity, onSubmit, onBrowse }) {
  return (
    <>
      <Intro eyebrow="XÁC NHẬN MÓN" title="Kiểm tra giỏ món" subtitle="Điều chỉnh số lượng và kiểm tra tạm tính trước khi gửi đơn đến bếp." />
      <div className="srms-layout">
        <section className="srms-panel srms-cart-panel">
          <div className="srms-panel-heading"><h2>Món đã chọn</h2><span>Đơn giá theo phần</span></div>
          {items.length ? items.map((item) => (
            <div className="srms-cart-item" key={item.id}>
              <img src={item.image} alt="" />
              <div className="srms-cart-item-info"><strong>{item.name}</strong><span>{formatMoney(item.price)} / phần</span></div>
              <QuantityControl id={item.id} quantity={item.quantity} onQuantity={onQuantity} name={item.name} />
              <strong className="srms-cart-item-total">{formatMoney(item.price * item.quantity)}</strong>
            </div>
          )) : <p className="srms-empty srms-cart-empty">Giỏ món chưa có món. Quay lại thực đơn để chọn món.</p>}
          <div className="srms-hint"><span className="srms-icon-tile muted">♧</span><div><strong>Món sẽ được chuyển đến bếp</strong><p>Kiểm tra số lượng lần cuối. Sau khi gửi, bạn có thể theo dõi tiến độ tại bàn.</p></div></div>
        </section>
        <aside className="srms-summary">
          <div className="srms-summary-title"><span className="srms-icon-tile">🛒</span><div><h2>Tóm tắt đơn</h2><p>{tableLabel} · Gọi món tại bàn</p></div></div>
          <div className="srms-summary-line"><span>Số phần</span><strong>{totalPortions} phần</strong></div>
          <div className="srms-summary-total"><span>Tạm tính</span><strong>{formatMoney(subtotal)}</strong></div>
          {message && <p className="srms-feedback" role="status">{message}</p>}
          <button className="srms-primary-button" disabled={submitting || !items.length} onClick={onSubmit} type="button">{submitting ? 'Đang gửi…' : 'Gửi đơn đến bếp'}</button>
          <button className="srms-secondary-button" onClick={onBrowse} type="button">← &nbsp; Tiếp tục chọn món</button>
        </aside>
      </div>
    </>
  );
}

function QuantityControl({ id, quantity, onQuantity, name }) {
  return <div className="srms-quantity" aria-label={`Số lượng ${name}`}><button onClick={() => onQuantity(id, -1)} type="button" aria-label={`Giảm ${name}`}>−</button><span>{quantity}</span><button onClick={() => onQuantity(id, 1)} type="button" aria-label={`Tăng ${name}`}>+</button></div>;
}

function OrdersView({ items, subtotal, orderCode, tableLabel, onBill }) {
  return (
    <>
      <Intro eyebrow="TIẾN ĐỘ ĐƠN HÀNG" title="Theo dõi đơn tại bàn" subtitle={`Đơn ${orderCode} đã được gửi. Theo dõi tiến độ chuẩn bị món ngay tại đây.`} />
      <div className="srms-layout">
        <section className="srms-panel srms-order-panel">
          <div className="srms-order-heading"><span className="srms-icon-tile">▣</span><div><h2>Đơn {orderCode}</h2><p>{tableLabel} · Đơn tại bàn</p></div><span className="srms-status preparing">◷ Đang chuẩn bị</span></div>
          {items.length ? items.map((item) => <div className="srms-order-item" key={item.id}><img src={item.image} alt=""/><div><strong>{item.name}</strong><span>{formatMoney(item.price)} / phần</span></div><b>×{item.quantity}</b><strong>{formatMoney(item.price * item.quantity)}</strong></div>) : <p className="srms-empty">Chưa có lượt gọi món nào trong phiên này.</p>}
          <div className="srms-order-total"><span>Tạm tính</span><strong>{formatMoney(subtotal)}</strong></div>
        </section>
        <aside className="srms-summary srms-progress">
          <h2>Tiến độ đơn</h2>
          <ProgressRow icon="✓" tone="green" title="Đã gửi đến bếp" detail="Bếp đã nhận đơn." />
          <ProgressRow icon="♧" tone="amber" title="Đang chuẩn bị" detail="Bếp đang chuẩn bị món." />
          <ProgressRow icon="♧" tone="gray" title="Sẵn sàng phục vụ" detail="Món sẽ được mang ra bàn." />
          <button className="srms-primary-button" onClick={onBill} type="button">Xem hóa đơn tạm tính</button>
        </aside>
      </div>
      <div className="srms-support-note"><span className="srms-icon-tile muted">ⓘ</span><div><strong>Cần hỗ trợ?</strong><p>Hãy báo nhân viên phục vụ nếu cần thay đổi món.</p></div><small>03 / 04</small></div>
    </>
  );
}

function ProgressRow({ icon, tone, title, detail }) {
  return <div className="srms-progress-row"><span className={`srms-progress-icon ${tone}`}>{icon}</span><div><strong>{title}</strong><p>{detail}</p></div></div>;
}

function BillView({ items, subtotal, orderCode, tableLabel, onBack }) {
  return (
    <>
      <Intro eyebrow="CHI TIẾT THANH TOÁN" title="Hóa đơn tạm tính" subtitle={`Kiểm tra các món đã gọi và tổng tiền của ${tableLabel}. Thanh toán tại quầy thu ngân.`} />
      <div className="srms-layout">
        <section className="srms-panel srms-bill-panel">
          <div className="srms-order-heading"><span className="srms-icon-tile">▣</span><div><h2>Hóa đơn {orderCode}</h2><p>{tableLabel} · Hóa đơn tạm tính</p></div><span className="srms-status view-only">♙ Chỉ xem</span></div>
          <div className="srms-bill-table"><div className="srms-bill-row srms-bill-head"><span>MÓN</span><span>SL</span><span>ĐƠN GIÁ</span><span>THÀNH TIỀN</span></div>
            {items.map((item) => <div className="srms-bill-row" key={item.id}><strong>{item.name}</strong><span>{item.quantity}</span><span>{formatMoney(item.price)}</span><strong>{formatMoney(item.price * item.quantity)}</strong></div>)}
          </div>
          <div className="srms-order-total"><span>Tổng tạm tính</span><strong>{formatMoney(subtotal)}</strong></div>
        </section>
        <aside className="srms-summary srms-counter-card">
          <div className="srms-counter-title"><span className="srms-icon-tile">▤</span><h2>Thanh toán tại quầy</h2></div>
          <p>Đọc mã đơn hoặc số bàn cho thu ngân để được hỗ trợ thanh toán.</p>
          <div className="srms-summary-line"><span>Mã đơn</span><strong>{orderCode}</strong></div>
          <div className="srms-summary-line"><span>Số bàn</span><strong>{tableLabel}</strong></div>
          <button className="srms-secondary-button" onClick={onBack} type="button">← &nbsp; Quay lại theo dõi đơn</button>
        </aside>
      </div>
      <div className="srms-bill-note"><span className="srms-icon-tile muted">♙</span><div><strong>Hóa đơn chỉ để đối chiếu</strong><p>Không thu tiền và không chỉnh sửa món trên màn hình này.</p></div></div>
    </>
  );
}

function Intro({ eyebrow, title, subtitle }) {
  return <section className="srms-intro"><span>{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></section>;
}

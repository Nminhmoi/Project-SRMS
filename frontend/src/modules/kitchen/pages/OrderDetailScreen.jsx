import React from 'react';
import {orderStatus,STATUS,formatTime,formatElapsed,elapsed,isDelayed} from '../domain/kitchenDomain.js';
import {Button,Badge,Icon,PageHeading,Empty} from '../components/ui.jsx';
export default function OrderDetailScreen({order,now,delayMinutes,onBack,onDone,onCancel,busy}){
  if(!order)return <><Button icon="arrow" onClick={onBack}>Quay lại bảng bếp</Button><Empty title="Không tìm thấy đơn" description="Đơn có thể đã được cập nhật. Vui lòng quay lại bảng bếp."/></>;
  return <>
    <div><Button icon="arrow" onClick={onBack}>Quay lại bảng bếp</Button></div>
    <PageHeading title={order.tableLabel+' · '+order.orderCode} description={'Giờ gọi '+formatTime(order.orderTime)+' · '+order.items.reduce((a,i)=>a+i.quantity,0)+' suất'} action={<Badge status={orderStatus(order.items)}/>}/>
    {order.sessionStatus==='PaymentPending'&&<div className="sk-alert sk-alert--warning"><Icon name="alert"/>Bàn đang chờ thanh toán. Nếu hủy món, hệ thống cần cập nhật hóa đơn chưa thanh toán và thông báo thu ngân.</div>}
    <section className="sk-panel"><div className="sk-panel-head"><h2>Chi tiết món trong lượt gọi</h2><small>Thao tác riêng từng món</small></div><div className="sk-table-scroll"><table className="sk-table"><thead><tr><th>Món ăn</th><th>Số lượng</th><th>Giờ gọi</th><th>Thời gian</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{order.items.map(i=><tr key={i.orderDetailId}><td><strong>{i.dishName}</strong></td><td><span className="sk-qty">{i.quantity}×</span></td><td>{formatTime(i.orderTime||order.orderTime)}</td><td>{i.status===STATUS.Preparing?<span className={isDelayed(order,i,now,delayMinutes)?'sk-text-danger':''}>{formatElapsed(elapsed(i.orderTime||order.orderTime,now))}</span>:formatTime(i.readyTime||i.cancelledAt)}</td><td><Badge status={i.status}/></td><td>{i.status===STATUS.Preparing?<div className="sk-row-actions"><Button kind="primary" icon="check" disabled={busy} onClick={()=>onDone(i.orderDetailId)}>Đã xong</Button><Button kind="danger-outline" icon="x" disabled={busy} onClick={()=>onCancel(order,i)}>Hủy món</Button></div>:<span className="sk-muted">Đã xử lý</span>}</td></tr>)}</tbody></table></div></section>
  </>;
}

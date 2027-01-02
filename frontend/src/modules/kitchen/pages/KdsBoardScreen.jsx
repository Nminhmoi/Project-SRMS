import React,{useState} from 'react';
import {boardMetrics,boardGroups,formatTime,formatElapsed,elapsed,isDelayed,STATUS,STATUS_LABEL} from '../domain/kitchenDomain.js';
import {Icon,Button,Badge,Empty,PageHeading,Search} from '../components/ui.jsx';
const columns=[
  {status:STATUS.Preparing,title:'Đang chế biến',tone:'amber',icon:'clock'},
  {status:STATUS.Done,title:'Đã nấu xong',tone:'green',icon:'check'},
  {status:STATUS.Cancelled,title:'Đã hủy',tone:'red',icon:'x'},
];
function OrderCard({order,status,now,delayMinutes,onDetail,onDone,onCancel,busy}){
  const delayed=order.items.some(i=>isDelayed(order,i,now,delayMinutes));
  const waiting=order.items.reduce((max,i)=>Math.max(max,elapsed(i.orderTime||order.orderTime,now)),0);
  return <article className={'sk-ticket'+(delayed?' sk-ticket--late':'')}>
    <button type="button" className="sk-ticket-head" onClick={()=>onDetail(order.orderId)} aria-label={'Xem chi tiết '+order.orderCode+' '+order.tableLabel}>
      <div><div className="sk-ticket-title">{order.tableLabel}<Icon name="forward" size={17}/></div><small>{order.orderCode} · {formatTime(order.orderTime)}</small></div>
      {status===STATUS.Preparing&&<span className={delayed?'sk-wait sk-wait--late':'sk-wait'}><Icon name={delayed?'alert':'clock'} size={15}/>{formatElapsed(waiting)}</span>}
    </button>
    {order.items.map(item=><div className="sk-ticket-item" key={item.orderDetailId}>
      <div className="sk-item-main"><span className="sk-qty">{item.quantity}×</span><div><strong>{item.dishName}</strong><small>{item.status===STATUS.Done?'Hoàn tất '+formatTime(item.readyTime):item.status===STATUS.Cancelled?'Hủy '+formatTime(item.cancelledAt):'Gọi lúc '+formatTime(item.orderTime)}</small></div></div>
      {status===STATUS.Preparing&&<div className="sk-item-actions"><Button kind="primary" icon="check" disabled={busy} onClick={()=>onDone(item.orderDetailId)}>Đã xong</Button><Button kind="danger-outline" icon="x" disabled={busy} onClick={()=>onCancel(order,item)}>Hủy</Button></div>}
    </div>)}
  </article>;
}
export default function KdsBoardScreen({data,now,delayMinutes,onDetail,onDone,onCancel,onSimulate,busy}){
  const [query,setQuery]=useState(''),[filter,setFilter]=useState('all');
  const metrics=boardMetrics(data.orders,now,delayMinutes);
  const stats=[['Đơn đang xử lý',metrics.orders,'board','neutral'],['Đang chế biến',metrics.preparing,'clock','amber'],['Đã nấu xong',metrics.done,'check','green'],['Món trễ',metrics.delayed,'alert','red']];
  return <>
    <PageHeading title="Bảng điều phối bếp" description="Theo dõi lượt gọi món và cập nhật tiến độ chế biến tại chi nhánh." action={onSimulate&&<Button icon="plus" onClick={onSimulate} disabled={busy}>Mô phỏng đơn mới</Button>}/>
    <div className="sk-stats">{stats.map(([label,value,icon,tone])=><div className="sk-stat" key={label}><span className={'sk-stat-icon sk-tone--'+tone}><Icon name={icon}/></span><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
    <div className="sk-toolbar"><div className="sk-segments" aria-label="Lọc bảng bếp"><Button kind={filter==='all'?'selected':'secondary'} onClick={()=>setFilter('all')} aria-pressed={filter==='all'}>Tất cả món</Button><Button kind={filter==='late'?'selected':'secondary'} icon="alert" onClick={()=>setFilter('late')} aria-pressed={filter==='late'}>Trễ giờ ({metrics.delayed})</Button></div><Search value={query} onChange={setQuery}/><small className="sk-toolbar-note">Cảnh báo từ {delayMinutes} phút (mẫu)</small></div>
    <div className="sk-board">
      {columns.map(({status,title,tone,icon})=>{const orders=boardGroups(data.orders,status,query,filter==='late',now,delayMinutes);return <section className={'sk-lane sk-lane--'+tone} key={status}>
        <div className="sk-lane-head"><div><Icon name={icon}/><h2>{title}</h2></div><span className="sk-lane-count">{orders.reduce((n,o)=>n+o.items.length,0)}</span></div>
        <div className="sk-lane-body">{orders.length?orders.map(o=><OrderCard key={o.orderId} order={o} status={status} now={now} delayMinutes={delayMinutes} onDetail={onDetail} onDone={onDone} onCancel={onCancel} busy={busy}/>):<Empty title="Không có món" description={filter==='late'?'Không có món quá thời gian cảnh báo.':'Món '+STATUS_LABEL[status].toLowerCase()+' sẽ xuất hiện tại đây.'} icon={icon}/>}</div>
      </section>;})}
    </div>
  </>;
}

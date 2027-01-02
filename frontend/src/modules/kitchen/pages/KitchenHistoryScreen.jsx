import React,{useState} from 'react';
import {itemRows,matches,formatTime,formatDate,STATUS,elapsed,formatElapsed} from '../domain/kitchenDomain.js';
import {Button,Badge,Empty,PageHeading,Search} from '../components/ui.jsx';
export default function KitchenHistoryScreen({data,onDetail}){
  const [query,setQuery]=useState(''),[status,setStatus]=useState('all');
  const rows=itemRows(data.orders).filter(({item})=>item.status!==STATUS.Preparing);
  const result=rows.filter(({order,item})=>(status==='all'||item.status===status)&&matches(query,order.orderCode,order.tableLabel,item.dishName)).sort((a,b)=>Date.parse(b.item.readyTime||b.item.cancelledAt)-Date.parse(a.item.readyTime||a.item.cancelledAt));
  return <>
    <PageHeading title="Lịch sử chế biến" description={'Ngày '+formatDate(data.now)+' · Tra cứu món đã hoàn tất hoặc đã hủy.'}/>
    <div className="sk-toolbar"><Search value={query} onChange={setQuery}/><select aria-label="Trạng thái lịch sử" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Tất cả trạng thái</option><option value="Done">Đã nấu xong</option><option value="Cancelled">Đã hủy</option></select></div>
    <section className="sk-panel"><div className="sk-table-scroll"><table className="sk-table"><thead><tr><th>Mã đơn / Bàn</th><th>Món ăn</th><th>SL</th><th>Giờ gọi</th><th>Hoàn tất / hủy</th><th>Thời lượng</th><th>Trạng thái</th><th>Chi tiết</th></tr></thead><tbody>{result.map(({order,item})=><tr key={item.orderDetailId}><td><strong>{order.orderCode}</strong><small>{order.tableLabel}</small></td><td><strong>{item.dishName}</strong></td><td>{item.quantity}</td><td>{formatTime(item.orderTime||order.orderTime)}</td><td>{formatTime(item.readyTime||item.cancelledAt)}</td><td>{item.readyTime||item.cancelledAt?formatElapsed(elapsed(item.orderTime||order.orderTime,item.readyTime||item.cancelledAt)):'—'}</td><td><Badge status={item.status}/></td><td><Button icon="forward" onClick={()=>onDetail(order.orderId)}>Xem</Button></td></tr>)}</tbody></table>{!result.length&&<Empty title="Chưa có lịch sử phù hợp" description="Món hoàn tất hoặc hủy sẽ được ghi nhận tại đây." icon="history"/>}</div><footer className="sk-table-footer">Hiển thị {result.length} / {rows.length} dòng món đã xử lý</footer></section>
  </>;
}

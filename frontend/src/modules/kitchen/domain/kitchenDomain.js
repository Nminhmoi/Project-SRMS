export const STATUS = Object.freeze({Preparing:'Preparing',Done:'Done',Cancelled:'Cancelled'});
export const STATUS_LABEL = Object.freeze({Preparing:'Đang chế biến',Done:'Đã nấu xong',Cancelled:'Đã hủy'});
export const MENU_STATUS = Object.freeze({Available:'Available',Unavailable:'Unavailable'});
// UI-only demo warning threshold. Not a server-side SLA.
export const DEMO_DELAY_MINUTES = 15;
export const formatTime = time => time ? new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(time)) : '—';
export const formatDate = time => new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(time));
export const dateKey = time => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(time));
export const formatElapsed = ms => {const m=Math.max(0,Math.floor(ms/60000));return m<60?m+' phút':Math.floor(m/60)+'g '+m%60+'p';};
export const elapsed = (orderTime,now) => Math.max(0,new Date(now).getTime()-new Date(orderTime).getTime());
export const isDelayed = (order,item,now,threshold=DEMO_DELAY_MINUTES) => item.status===STATUS.Preparing && elapsed(item.orderTime||order.orderTime,now)>=threshold*60000;
export function orderStatus(items) {
  if(!items.length) return null;
  if(items.every(i=>i.status===STATUS.Cancelled)) return STATUS.Cancelled;
  if(items.filter(i=>i.status!==STATUS.Cancelled).every(i=>i.status===STATUS.Done)) return STATUS.Done;
  return STATUS.Preparing;
}
export const canTransition = (current,next) => current===STATUS.Preparing && [STATUS.Done,STATUS.Cancelled].includes(next);
export const fold = text => String(text??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
export const matches = (query,...fields) => fields.some(field=>fold(field).includes(fold(query)));
export function boardMetrics(orders,now,threshold=DEMO_DELAY_MINUTES) {
  const rows=orders.flatMap(o=>o.items.map(item=>({order:o,item})));
  return {orders:orders.filter(o=>orderStatus(o.items)===STATUS.Preparing).length,preparing:rows.filter(r=>r.item.status===STATUS.Preparing).length,done:rows.filter(r=>r.item.status===STATUS.Done).length,delayed:rows.filter(r=>isDelayed(r.order,r.item,now,threshold)).length};
}
export function itemRows(orders) {
  return orders.flatMap(order=>order.items.map(item=>({order,item})));
}
export function boardGroups(orders,status,query,onlyDelayed,now,threshold=DEMO_DELAY_MINUTES) {
  return orders.map(order=>({...order,items:order.items.filter(item=>item.status===status&&(!onlyDelayed||isDelayed(order,item,now,threshold))&&matches(query,order.orderCode,order.tableLabel,item.dishName))})).filter(o=>o.items.length).sort((a,b)=>new Date(a.orderTime)-new Date(b.orderTime));
}

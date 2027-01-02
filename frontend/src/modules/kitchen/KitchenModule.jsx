import React,{useEffect,useRef,useState} from 'react';
import './kitchen.css';
import {createDemoKitchenService} from './services/demoKitchenService.js';
import {STATUS,MENU_STATUS,DEMO_DELAY_MINUTES,formatTime,formatDate} from './domain/kitchenDomain.js';
import {Badge,Button,Icon,Modal} from './components/ui.jsx';
import KdsBoardScreen from './pages/KdsBoardScreen.jsx';
import OrderDetailScreen from './pages/OrderDetailScreen.jsx';
import DailyMenuScreen from './pages/DailyMenuScreen.jsx';
import KitchenHistoryScreen from './pages/KitchenHistoryScreen.jsx';

const navigation=[{id:'board',label:'Bảng bếp',icon:'board'},{id:'menu',label:'Thực đơn ngày',icon:'menu'},{id:'history',label:'Lịch sử chế biến',icon:'history'}];
function ConfirmDialog({modal,onClose,onConfirm,busy,error}){
  const cancel=modal.type==='cancel';
  const unavailable=modal.item.status===MENU_STATUS.Available;
  return <Modal title={cancel?'Xác nhận hủy món':unavailable?'Xác nhận báo hết món':'Xác nhận mở bán lại'} onClose={onClose} busy={busy}>
    <div className="sk-modal-body">
      <div className={'sk-confirm-symbol '+(cancel||unavailable?'sk-tone--red':'sk-tone--green')}><Icon name={cancel||unavailable?'alert':'check'} size={28}/></div>
      <h3>{modal.item.dishName}</h3>
      {cancel?<><p className="sk-muted">{modal.order.tableLabel} · {modal.order.orderCode} · Số lượng: {modal.item.quantity}</p><p>Món sẽ chuyển sang “Đã hủy” và không thể chuyển lại trạng thái đang chế biến. Món hủy không tính vào hóa đơn chưa thanh toán.</p>{modal.order.sessionStatus==='PaymentPending'&&<div className="sk-alert sk-alert--warning"><Icon name="alert"/>Đơn đang chờ thanh toán. Backend phải tính lại hóa đơn chưa thanh toán và thông báo thu ngân.</div>}</>:<p>{unavailable?'Món sẽ không còn được gọi mới tại chi nhánh trong ngày này. Các đơn đã gọi giữ nguyên trạng thái.':'Món sẽ xuất hiện trở lại trong thực đơn đang phục vụ tại chi nhánh.'}</p>}
      {error&&<div className="sk-alert" role="alert"><Icon name="alert"/>{error}</div>}
    </div><footer className="sk-modal-actions"><Button disabled={busy} onClick={onClose}>{cancel?'Quay lại':'Hủy'}</Button><Button disabled={busy} kind={cancel||unavailable?'danger':'primary'} onClick={onConfirm}>{busy?'Đang xử lý…':cancel?'Xác nhận hủy món':unavailable?'Báo hết món':'Mở bán lại'}</Button></footer>
  </Modal>;
}
function Shell({page,data,now,demo,onNavigate,onRefresh,busy,children}){
  return <>
    <header className="sk-header"><div className="sk-brand"><span className="sk-brand-mark"><Icon name="chef" size={26}/></span><div><strong>SRMS · Kitchen Display System</strong><small>{data.branch.name}</small></div></div><div className="sk-header-end">
      <div className="sk-live"><Badge tone="neutral" icon="board" label={data.branch.name}/></div>
      <div className="sk-time"><strong>{formatTime(now)}</strong><small>{formatDate(now)}</small></div>
      <Button className="sk-icon-btn" aria-label="Làm mới dữ liệu" title="Làm mới dữ liệu" icon="refresh" onClick={onRefresh} disabled={busy}/>
    </div></header>
    <nav className="sk-nav" aria-label="Điều hướng bếp"><div className="sk-nav-tabs">{navigation.map(n=><button type="button" key={n.id} className={'sk-nav-item'+((page===n.id||page==='detail'&&n.id==='board')?' is-active':'')} aria-current={page===n.id?'page':undefined} onClick={()=>onNavigate(n.id)}><Icon name={n.icon}/>{n.label}</button>)}</div><div className="sk-operator"><span className="sk-avatar"><Icon name="chef" size={18}/></span><div><strong>{data.account.fullName}</strong><small>Đầu bếp</small></div></div></nav>
    <main className="sk-content">{children}</main>
  </>;
}
export default function KitchenModule({service:providedService,delayMinutes=DEMO_DELAY_MINUTES}={}){
  const [service]=useState(()=>providedService||createDemoKitchenService());
  const [data,setData]=useState(null),[page,setPage]=useState('board'),[selectedId,setSelectedId]=useState(null),[backPage,setBackPage]=useState('board');
  const [now,setNow]=useState(null),[modal,setModal]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[modalError,setModalError]=useState(''),[toast,setToast]=useState('');
  const [loading,setLoading]=useState(true),[loadAttempt,setLoadAttempt]=useState(0);
  const lock=useRef(false);
  const apply=next=>{setData(next);setNow(next.now);};
  // The app shell handles authentication. Demo adapter is pre-authorized only for local preview.
  // A real service must already carry the authenticated Chef session and enforce scope server-side.
  useEffect(()=>{
    let cancelled=false;
    setLoading(true);setError('');
    async function init(){
      try {
        const next=await service.getSnapshot();
        if(next?.account?.role!=='Chef'||next.account.status!=='Active'||!next.account.branchId||next.account.branchId!==next.branch?.id)
          throw new Error('Không có phiên Chef hợp lệ tại chi nhánh này.');
        if(!cancelled)apply(next);
      } catch(e) { if(!cancelled)setError(e?.message||'Không tải được dữ liệu bếp.'); }
      finally {if(!cancelled)setLoading(false);}
    }
    init();return()=>{cancelled=true;};
  },[service,loadAttempt]);
  useEffect(()=>{if(!data?.account?.id||!service.subscribe)return undefined;return service.subscribe(next=>apply(next));},[data?.account?.id,service]);
  useEffect(()=>{if(!data?.now)return;const start=Date.now(),base=Date.parse(data.now);const timer=setInterval(()=>setNow(new Date(base+Math.max(0,Date.now()-start)).toISOString()),1000);return()=>clearInterval(timer);},[data?.now]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(t);},[toast]);
  async function run(action,onError=setError){if(lock.current)return false;lock.current=true;setBusy(true);setError('');onError('');try{await action();return true;}catch(e){onError(e?.message||'Không thể thực hiện thao tác. Vui lòng thử lại.');return false;}finally{lock.current=false;setBusy(false);}}
  const navigate=p=>{setPage(p);setError('');setToast('');setModal(null);};
  const detail=id=>{setSelectedId(id);setBackPage(page==='history'?'history':'board');navigate('detail');};
  const done=id=>run(async()=>{apply(await service.setItemStatus({orderDetailId:id,status:STATUS.Done}));setToast('Đã cập nhật món hoàn tất.');});
  const cancel=(order,item)=>{setModalError('');setModal({type:'cancel',order,item});};
  const availability=item=>{setModalError('');setModal({type:'availability',item});};
  const confirm=async()=>{
    if(!modal)return;
    const ok=await run(async()=>{
      if(modal.type==='cancel'){apply(await service.setItemStatus({orderDetailId:modal.item.orderDetailId,status:STATUS.Cancelled}));setToast('Đã hủy món.');}
      else{const status=modal.item.status===MENU_STATUS.Available?MENU_STATUS.Unavailable:MENU_STATUS.Available;apply(await service.setAvailability({dishId:modal.item.dishId,status}));setToast(status===MENU_STATUS.Available?'Đã mở bán lại món.':'Đã cập nhật món hết hàng.');}
    },setModalError);
    if(ok)setModal(null);
  };
  const refresh=()=>run(async()=>{apply(await service.getSnapshot());setToast('Đã làm mới dữ liệu.');});
  const simulate=()=>run(async()=>{apply(await service.simulateIncomingOrder());setToast('Đã nhận một lượt gọi món mô phỏng.');});
  const selected=data?.orders.find(o=>o.orderId===selectedId);
  return <div className="srms-kitchen">{!data?<section className="sk-startup" aria-live="polite"><span className="sk-brand-mark"><Icon name="chef" size={26}/></span><h1>Bếp KDS</h1>{loading?<p>Đang tải dữ liệu bếp…</p>:<><div className="sk-alert" role="alert"><Icon name="alert"/>{error}</div><Button icon="refresh" onClick={()=>setLoadAttempt(n=>n+1)}>Thử lại</Button></>}</section>:<Shell page={page} data={data} now={now||data.now} demo={Boolean(service.isDemo)} onNavigate={navigate} onRefresh={refresh} busy={busy}>
    {error&&<div className="sk-alert" role="alert"><Icon name="alert"/><span>{error}</span><button type="button" className="sk-icon-btn" aria-label="Đóng cảnh báo" onClick={()=>setError('')}><Icon name="x"/></button></div>}
    {page==='board'&&<KdsBoardScreen data={data} now={now||data.now} delayMinutes={delayMinutes} onDetail={detail} onDone={done} onCancel={cancel} onSimulate={service.isDemo&&service.simulateIncomingOrder?simulate:undefined} busy={busy}/>}
    {page==='detail'&&<OrderDetailScreen order={selected} now={now||data.now} delayMinutes={delayMinutes} onBack={()=>navigate(backPage)} onDone={done} onCancel={cancel} busy={busy}/>}
    {page==='menu'&&<DailyMenuScreen data={data} onAvailability={availability} busy={busy}/>}
    {page==='history'&&<KitchenHistoryScreen data={data} onDetail={detail}/>}
    {modal&&<ConfirmDialog modal={modal} onClose={()=>{if(!busy)setModal(null);}} onConfirm={confirm} busy={busy} error={modalError}/>}
    {toast&&<div className="sk-toast" role="status"><Icon name="check"/>{toast}<button type="button" className="sk-icon-btn" aria-label="Đóng thông báo" onClick={()=>setToast('')}><Icon name="x"/></button></div>}
  </Shell>}</div>;
}

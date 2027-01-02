import React,{useEffect,useState} from 'react';
import './admin.css';
import {createDemoAdminService} from './services/demoAdminService.js';
import {dishCanDelete,tableCanDelete,formatMoney,formatDate} from './domain/adminDomain.js';
import {Alert,Badge,Button,Empty,Modal,ModalActions} from './components/ui.jsx';
import EditDialog from './components/EditDialog.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DishesPage from './pages/DishesPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import BranchesPage,{TablesPage} from './pages/BranchesPage.jsx';

const nav=[{id:'menu',label:'Danh mục món ăn'},{id:'users',label:'Tài khoản & phân quyền'},{id:'branches',label:'Chi nhánh & bàn ăn'}];
const saveMessages={dish:'Đã cập nhật danh mục món ăn thành công.',user:'Đã lưu thông tin tài khoản và phân quyền thành công.',branch:'Đã cập nhật thông tin chi nhánh và sơ đồ bàn ăn thành công.',table:'Đã cập nhật thông tin chi nhánh và sơ đồ bàn ăn thành công.'};
const saveMethods={dish:'saveDish',user:'saveUser',branch:'saveBranch',table:'saveTable'};

function Shell({user,data,page,branchId,onNavigate,onLogout,children}){
  const branch=data.branches.find(b=>b.id===branchId)||data.branches[0];
  const initials=(user.fullName||'Admin').split(' ').filter(Boolean).map(v=>v[0]).slice(0,2).join('').toUpperCase();
  const visibleNav=user.branchId?[{id:'users',label:'Tài khoản & phân quyền'},{id:'tables',label:'Bàn ăn'}]:nav;
  return <div className="sa-layout">
    <aside className="sa-sidebar">
      <div className="sa-brand"><span className="sa-brand-mark">S</span><div><strong>SRMS</strong><small>BACK-OFFICE</small></div></div>
      <div className="sa-side-rule"/><h2>QUẢN TRỊ</h2>
      <nav aria-label="Menu quản trị">{visibleNav.map(n=><button className={'sa-nav-item'+(page===n.id||(page==='tables'&&n.id==='branches')?' is-active':'')} aria-current={page===n.id||(page==='tables'&&n.id==='branches')?'page':undefined} key={n.id} type="button" onClick={()=>onNavigate(n.id)}>{n.label}</button>)}</nav>
      <div className="sa-sidebar-footer"><small>Phiên đăng nhập Admin</small><Button onClick={onLogout}>Đăng xuất</Button></div>
    </aside>
    <div className="sa-main">
      <header className="sa-header"><div className="sa-header-branch"><strong>{branch?.name||'Quản trị hệ thống'}</strong><span>{user.branchId?'Phạm vi chi nhánh':'Quản trị toàn chuỗi'}</span></div><div className="sa-profile"><span className="sa-avatar">{initials||'AD'}</span><div><strong>{user.username==='admin.q1'?'Admin':user.fullName}</strong><small>Quản trị viên</small></div></div></header>
      <main className="sa-content">{children}</main>
    </div>
  </div>;
}
function HistoryDialog({data,onClose}){
  return <Modal title="Lịch sử thay đổi giá" wide onClose={onClose}>
    <div className="sa-modal-body"><div className="sa-table-card sa-history"><div className="sa-table-scroll"><table className="sa-data-table"><thead><tr><th>Món ăn</th><th>Giá cũ</th><th>Giá mới</th><th>Thời điểm</th><th>Người thực hiện</th></tr></thead><tbody>{data.priceHistory.map(h=><tr key={h.id}><td>{data.dishes.find(d=>d.id===h.dishId)?.name||h.dishId}</td><td>{formatMoney(h.oldPrice)}</td><td className="sa-strong">{formatMoney(h.newPrice)}</td><td>{formatDate(h.changedAt)}</td><td>{h.changedByUsername||data.users.find(u=>u.id===h.changedBy)?.username||h.changedBy}</td></tr>)}</tbody></table>{!data.priceHistory.length&&<Empty>Chưa có lần thay đổi giá nào.</Empty>}</div></div><small>Đơn đã gọi trước khi đổi giá vẫn giữ đơn giá lúc gọi món.</small></div>
    <div className="sa-modal-actions"><Button kind="primary" onClick={onClose}>Đóng</Button></div>
  </Modal>;
}
function BlockDialog({modal,data,onClose}){
  const record=modal.record, dish=modal.entity==='dish';
  const order=data.activeOrders.find(o=>dish?o.items.some(i=>i.dishId===record.id)&&o.sessionStatus!=='Closed':o.tableId===record.id&&o.sessionStatus!=='Closed');
  const table=data.tables.find(t=>t.id===order?.tableId);
  const total=order?.items.filter(i=>i.status!=='Cancelled').reduce((sum,i)=>sum+i.unitPrice*i.quantity,0);
  return <Modal title={dish?'Không thể xóa món':'Không thể xóa bàn'} onClose={onClose}>
    <div className="sa-modal-body"><Alert>{dish?'Món '+record.name+' đang nằm trong đơn hàng hoạt động. Không thể xóa.':'Không thể xóa bàn đang có phiên phục vụ chưa đóng hoặc có hóa đơn chưa thanh toán.'}</Alert>
      {order&&<div className="sa-block-details"><strong>{table?.number||record.number} · Đơn {order.id}</strong><span>Tổng đơn: {formatMoney(total)}</span></div>}
      <p className="sa-muted">Chờ phiên phục vụ hoàn tất rồi thử lại.</p>
    </div>
    <div className="sa-modal-actions"><Button kind="primary" onClick={onClose}>Đã hiểu</Button></div>
  </Modal>;
}
function ConfirmDialog({modal,onClose,onConfirm}){
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const {record,entity}=modal, lock=entity==='user'&&record.status==='Active';
  const title=entity==='user'?(lock?'Xác nhận khóa tài khoản':'Xác nhận mở khóa'):entity==='dish'?'Xóa món ăn':'Xác nhận xóa bàn';
  const headline=entity==='user'?(lock?'Khóa ':'Mở khóa ')+'tài khoản '+record.username+'?':entity==='dish'?'Bạn có muốn xóa món '+record.name+' khỏi danh mục tổng?':'Xóa '+record.number+' khỏi chi nhánh?';
  const detail=entity==='user'?(lock?'Tài khoản sẽ không thể đăng nhập hoặc sử dụng hệ thống.':'Tài khoản được phép đăng nhập lại với quyền đã cấp.'):entity==='dish'?'Món sẽ bị ẩn khỏi hệ thống (xóa mềm). Dữ liệu lịch sử không bị xóa.':'Bàn đang trống và không có phiên phục vụ đang mở.';
  const action=entity==='user'?(lock?'Khóa':'Mở khóa'):entity==='dish'?'Xóa món':'Xóa bàn';
  async function confirm(){if(busy)return;setBusy(true);setMessage('');try{await onConfirm(modal);onClose();}catch(e){setMessage(e.message||'Lỗi hệ thống. Vui lòng thử lại.');}finally{setBusy(false);}}
  return <Modal title={title} onClose={onClose} busy={busy}>
    <div className="sa-modal-body"><Alert>{message}</Alert><h3 className="sa-confirm-title">{headline}</h3><p className="sa-muted">{detail}</p></div>
    <ModalActions onClose={onClose} busy={busy} submitText={action} kind={entity==='user'&&!lock?'primary':'danger'} onSubmit={confirm}/>
  </Modal>;
}

export default function AdminModule({service:providedService}={}){
  const [service]=useState(()=>providedService||createDemoAdminService());
  const [user,setUser]=useState(null),[data,setData]=useState(null);
  const [page,setPage]=useState('menu'),[branchId,setBranchId]=useState('CN001');
  const [modal,setModal]=useState(null),[toast,setToast]=useState(null);

  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(null),4500);return()=>clearTimeout(timer);},[toast]);
  async function login(credentials){
    const account=await service.login(credentials);
    try{const next=await service.getData();setData(next);setUser(account);setBranchId(account.branchId||next.branches[0]?.id||'');setPage(account.branchId?'tables':'menu');setToast(null);}
    catch(e){await service.logout();throw e;}
  }
  async function logout(){await service.logout();setUser(null);setData(null);setModal(null);setToast(null);setPage('menu');}
  const navigate=p=>{setPage(p);setModal(null);setToast(null);};
  const viewTables=id=>{setBranchId(id);navigate('tables');};
  const edit=(entity,record)=>setModal({mode:'edit',entity,record});
  const remove=(entity,record)=>{
    if(entity==='dish'&&!dishCanDelete(record.id,data.activeOrders)||entity==='table'&&!tableCanDelete(record,data.activeSessions)) setModal({mode:'block',entity,record});
    else setModal({mode:'confirm',entity,record});
  };
  function applyData(next){
    setData(next);
    const current=next.users.find(u=>u.id===user.id);
    if(current?.status==='Active'&&current.role==='Admin')setUser(current);
    else {service.logout();setUser(null);setData(null);setModal(null);}
  }
  async function save(entity,form,id){
    const next=await service[saveMethods[entity]](form,id);
    applyData(next);
    setToast({message:saveMessages[entity]});
  }
  async function confirm({entity,record}){
    const next=await service[entity==='dish'?'deleteDish':entity==='table'?'deleteTable':'toggleUser'](record.id);
    applyData(next);
    setToast({message:entity==='dish'?'Đã ẩn món khỏi danh mục tổng.':entity==='table'?'Đã xóa bàn ăn thành công.':record.status==='Active'?'Đã khóa tài khoản.':'Đã mở khóa tài khoản.'});
  }

  const content= !user||!data ? <LoginPage onLogin={login} showDemo={!providedService}/> :
    <Shell user={user} data={data} page={page} branchId={branchId} onNavigate={navigate} onLogout={logout}>
      {page==='menu'&&<DishesPage data={data} onEdit={edit} onDelete={remove} onHistory={()=>setModal({mode:'history'})}/>}
      {page==='users'&&<UsersPage data={data} onEdit={edit} onToggle={record=>setModal({mode:'confirm',entity:'user',record})}/>}
      {page==='branches'&&<BranchesPage data={data} selectedBranchId={branchId} onEdit={edit} onViewTables={viewTables}/>}
      {page==='tables'&&<TablesPage data={data} branchId={branchId} onBack={user.branchId?undefined:()=>navigate('branches')} onEdit={edit} onDelete={remove}/>}
      {toast&&<div className="sa-toast" role="status"><span>{toast.message}</span><button onClick={()=>setToast(null)} aria-label="Đóng thông báo" type="button">×</button></div>}
      {modal?.mode==='edit'&&<EditDialog key={modal.entity+':'+(modal.record?.id||'new')} type={modal.entity} record={modal.record} data={data} branchId={branchId} onClose={()=>setModal(null)} onSave={save}/>}
      {modal?.mode==='confirm'&&<ConfirmDialog key={modal.entity+modal.record.id} modal={modal} onConfirm={confirm} onClose={()=>setModal(null)}/>}
      {modal?.mode==='block'&&<BlockDialog modal={modal} data={data} onClose={()=>setModal(null)}/>}
      {modal?.mode==='history'&&<HistoryDialog data={data} onClose={()=>setModal(null)}/>}
    </Shell>;
  return <div className="srms-admin">{content}</div>;
}

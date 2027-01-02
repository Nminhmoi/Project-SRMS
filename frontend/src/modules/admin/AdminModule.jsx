import React,{useEffect,useState} from 'react';
import './admin.css';
import {createDemoAdminService} from './services/demoAdminService.js';
import {dishCanDelete,tableCanRetire,tableInService,credentialActions,credentialActionLabel,formatMoney,formatDate,adminRoleLabel,adminNavigation,canAccessAdminPage} from './domain/adminDomain.js';
import {Alert,Badge,Button,Empty,Modal,ModalActions} from './components/ui.jsx';
import EditDialog from './components/EditDialog.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DishesPage from './pages/DishesPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import BranchesPage,{TablesPage,CredentialStatus,TableStatus} from './pages/BranchesPage.jsx';

const saveMessages={dish:'Đã cập nhật danh mục món ăn thành công.',user:'Đã lưu thông tin tài khoản và phân quyền thành công.',branch:'Đã cập nhật thông tin chi nhánh và sơ đồ bàn ăn thành công.',table:'Đã cập nhật thông tin chi nhánh và sơ đồ bàn ăn thành công.'};
const saveMethods={dish:'saveDish',user:'saveUser',branch:'saveBranch',table:'saveTable'};

function Shell({user,data,page,branchId,onNavigate,onLogout,children}){
  const branch=data.branches.find(b=>b.id===(user.branchId||branchId));
  const initials=(user.fullName||'Admin').split(' ').filter(Boolean).map(v=>v[0]).slice(0,2).join('').toUpperCase();
  const visibleNav=adminNavigation(user);
  return <div className="sa-layout">
    <aside className="sa-sidebar">
      <div className="sa-brand"><span className="sa-brand-mark">S</span><div><strong>SRMS</strong><small>BACK-OFFICE</small></div></div>
      <div className="sa-side-rule"/><h2>QUẢN TRỊ</h2>
      <nav aria-label="Menu quản trị">{visibleNav.map(n=><button className={'sa-nav-item'+(page===n.id||(page==='tables'&&n.id==='branches')?' is-active':'')} aria-current={page===n.id||(page==='tables'&&n.id==='branches')?'page':undefined} key={n.id} type="button" onClick={()=>onNavigate(n.id)}>{n.label}</button>)}</nav>
      <div className="sa-sidebar-footer"><small>{user.branchId?'Admin chi nhánh':'Admin toàn chuỗi'}</small><Button onClick={onLogout}>Đăng xuất</Button></div>
    </aside>
    <div className="sa-main">
      <header className="sa-header"><div className="sa-header-branch"><strong>{(user.branchId||page==='tables')?branch?.name||'Chi nhánh':'Toàn chuỗi nhà hàng'}</strong><span>{user.branchId?'Phạm vi chi nhánh':'Quản trị toàn chuỗi'}</span></div><div className="sa-profile"><span className="sa-avatar">{initials||'AD'}</span><div><strong>{user.fullName}</strong><small>{adminRoleLabel(user)}</small></div></div></header>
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
  return <Modal title={dish?'Không thể xóa món':'Không thể ngừng sử dụng bàn'} onClose={onClose}>
    <div className="sa-modal-body"><Alert>{dish?'Món '+record.name+' đang nằm trong đơn hàng hoạt động. Không thể xóa.':'Không thể ngừng sử dụng bàn còn phiên phục vụ chưa đóng hoặc có hóa đơn chưa thanh toán.'}</Alert>
      {order&&<div className="sa-block-details"><strong>{table?.number||record.number} · Đơn {order.id}</strong><span>Tổng đơn: {formatMoney(total)}</span></div>}
      <p className="sa-muted">Chờ phiên phục vụ hoàn tất rồi thử lại.</p>
    </div>
    <div className="sa-modal-actions"><Button kind="primary" onClick={onClose}>Đã hiểu</Button></div>
  </Modal>;
}
function DeviceCredentialDialog({record,branch,onClose,onAction}){
  const actions=credentialActions(record);
  return <Modal title="Quản lý xác thực thiết bị" onClose={onClose}>
    <div className="sa-modal-body">
      <div className="sa-device-summary"><h3>{record.number} · {branch?.name}</h3><TableStatus table={record}/></div>
      <div className="sa-device-detail"><span>Mã nhận diện công khai</span><strong>{record.deviceCode}</strong></div>
      <div className="sa-device-detail"><span>Trạng thái credential</span><CredentialStatus table={record}/></div>
      {record.credentialUpdatedAt&&<div className="sa-device-detail"><span>Cập nhật gần nhất</span><span>{formatDate(record.credentialUpdatedAt)}</span></div>}
      <p className="sa-muted">Mã nhận diện không dùng để xác thực. Credential không được hiển thị tại đây; việc cấu hình credential trên tablet cần tích hợp backend.</p>
      {!actions.length&&<p className="sa-muted">Kích hoạt lại bàn trước khi cấp credential thiết bị.</p>}
    </div>
    <div className="sa-modal-actions sa-device-dialog-actions">
      <Button onClick={onClose}>Đóng</Button>
      {actions.map(action=><Button key={action} kind={action==='revoke'?'danger':'primary'} onClick={()=>onAction(action)}>{credentialActionLabel(record,action)}</Button>)}
    </div>
  </Modal>;
}
function ConfirmDialog({modal,onClose,onConfirm}){
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const {record,entity,action:credentialAction}=modal, lock=entity==='user'&&record.status==='Active';
  let title,headline,detail,action,kind='danger';
  if(entity==='user'){
    title=lock?'Xác nhận khóa tài khoản':'Xác nhận mở khóa';
    headline=(lock?'Khóa ':'Mở khóa ')+'tài khoản '+record.username+'?';
    detail=lock?'Tài khoản sẽ không thể đăng nhập hoặc sử dụng hệ thống.':'Tài khoản được phép đăng nhập lại với quyền đã cấp.';
    action=lock?'Khóa':'Mở khóa';kind=lock?'danger':'primary';
  }else if(entity==='dish'){
    title='Xóa món ăn';headline='Bạn có muốn xóa món '+record.name+' khỏi danh mục tổng?';
    detail='Món sẽ bị ẩn khỏi hệ thống (xóa mềm). Dữ liệu lịch sử không bị xóa.';action='Xóa món';
  }else if(entity==='table-retire'){
    title='Ngừng sử dụng bàn';headline='Ngừng sử dụng '+record.number+'?';
    detail='Bản ghi bàn, mã nhận diện và lịch sử giao dịch vẫn được giữ. Credential đang được cấp sẽ bị thu hồi. Bạn có thể kích hoạt lại bàn sau.';
    action='Ngừng sử dụng';
  }else if(entity==='table-reactivate'){
    title='Kích hoạt lại bàn';headline='Kích hoạt lại '+record.number+'?';
    detail='Bàn sẽ trở về danh sách đang sử dụng. Bạn cần cấp credential thiết bị nếu chưa cấp hoặc đã thu hồi.';
    action='Kích hoạt lại';kind='primary';
  }else if(entity==='credential'){
    action=credentialActionLabel(record,credentialAction);
    title='Xác nhận '+action.toLowerCase();headline=action+' cho '+record.number+'?';
    detail=credentialAction==='revoke'?'Credential cũ sẽ không còn hiệu lực xác thực thiết bị. Không thay đổi bản ghi bàn, đơn hoặc hóa đơn.'
      :credentialAction==='rotate'?'Thu hồi credential cũ và cấp credential mới riêng cho tablet. Không sử dụng mã nhận diện làm token.'
      :'Cấp credential mới riêng cho tablet. Mã nhận diện công khai giữ nguyên.';
    kind=credentialAction==='revoke'?'danger':'primary';
  }
  async function confirm(){if(busy)return;setBusy(true);setMessage('');try{await onConfirm(modal);onClose();}catch(e){setMessage(e.message||'Lỗi hệ thống. Vui lòng thử lại.');}finally{setBusy(false);}}
  return <Modal title={title} onClose={onClose} busy={busy}>
    <div className="sa-modal-body"><Alert>{message}</Alert><h3 className="sa-confirm-title">{headline}</h3><p className="sa-muted">{detail}</p></div>
    <ModalActions onClose={onClose} busy={busy} submitText={action} kind={kind} onSubmit={confirm}/>
  </Modal>;
}

export default function AdminModule({service:providedService}={}){
  const [service]=useState(()=>providedService||createDemoAdminService());
  const [user,setUser]=useState(null),[data,setData]=useState(null);
  const [page,setPage]=useState('overview'),[branchId,setBranchId]=useState('CN001');
  const [modal,setModal]=useState(null),[toast,setToast]=useState(null);

  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(null),4500);return()=>clearTimeout(timer);},[toast]);
  async function login(credentials){
    const account=await service.login(credentials);
    try{const next=await service.getData();setData(next);setUser(account);setBranchId(account.branchId||next.branches[0]?.id||'');setPage('overview');setToast(null);}
    catch(e){await service.logout();throw e;}
  }
  async function logout(){await service.logout();setUser(null);setData(null);setModal(null);setToast(null);setPage('overview');}
  const navigate=p=>{if(!canAccessAdminPage(user,p))return;setPage(p);setModal(null);setToast(null);};
  const viewTables=id=>{if(!data.branches.some(b=>b.id===id)||!canAccessAdminPage(user,'tables'))return;setBranchId(id);navigate('tables');};
  const edit=(entity,record)=>setModal({mode:'edit',entity,record});
  const remove=(entity,record)=>{
    if(entity==='dish'&&!dishCanDelete(record.id,data.activeOrders)) setModal({mode:'block',entity,record});
    else setModal({mode:'confirm',entity,record});
  };
  const tableLifecycle=record=>{
    if(!tableInService(record)) setModal({mode:'confirm',entity:'table-reactivate',record});
    else if(!tableCanRetire(record,data.activeSessions,data.activeOrders)) setModal({mode:'block',entity:'table-retire',record});
    else setModal({mode:'confirm',entity:'table-retire',record});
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
  async function confirm({entity,record,action}){
    let next,message;
    if(entity==='dish'){next=await service.deleteDish(record.id);message='Đã ẩn món khỏi danh mục tổng.';}
    else if(entity==='table-retire'){next=await service.retireTable(record.id);message='Đã ngừng sử dụng bàn. Lịch sử vẫn được giữ.';}
    else if(entity==='table-reactivate'){next=await service.reactivateTable(record.id);message='Đã kích hoạt lại bàn.';}
    else if(entity==='credential'){next=await service.manageDeviceCredential(record.id,action);message='Đã cập nhật trạng thái credential.';}
    else {next=await service.toggleUser(record.id);message=record.status==='Active'?'Đã khóa tài khoản.':'Đã mở khóa tài khoản.';}
    applyData(next);
    setToast({message});
  }

  const content= !user||!data ? <LoginPage onLogin={login} /> :
    <Shell user={user} data={data} page={page} branchId={branchId} onNavigate={navigate} onLogout={logout}>
      {page==='overview'&&<OverviewPage actor={user} data={data} onNavigate={navigate} onViewTables={viewTables}/>}
      {page==='menu'&&canAccessAdminPage(user,page)&&<DishesPage data={data} onEdit={edit} onDelete={remove} onHistory={()=>setModal({mode:'history'})}/>}
      {page==='users'&&<UsersPage actor={user} data={data} onEdit={edit} onToggle={record=>setModal({mode:'confirm',entity:'user',record})}/>}
      {page==='branches'&&canAccessAdminPage(user,page)&&<BranchesPage data={data} selectedBranchId={branchId} onEdit={edit} onViewTables={viewTables}/>}
      {page==='tables'&&<TablesPage data={data} branchId={branchId} onBack={user.branchId?undefined:()=>navigate('branches')} onEdit={edit} onLifecycle={tableLifecycle} onDevice={record=>setModal({mode:'device',entity:'credential',record})}/>}
      {toast&&<div className="sa-toast" role="status"><span>{toast.message}</span><button onClick={()=>setToast(null)} aria-label="Đóng thông báo" type="button">×</button></div>}
      {modal?.mode==='edit'&&<EditDialog key={modal.entity+':'+(modal.record?.id||'new')} type={modal.entity} record={modal.record} actor={user} data={data} branchId={branchId} onClose={()=>setModal(null)} onSave={save}/>}
      {modal?.mode==='confirm'&&<ConfirmDialog key={modal.entity+modal.record.id} modal={modal} onConfirm={confirm} onClose={()=>setModal(null)}/>}
      {modal?.mode==='block'&&<BlockDialog modal={modal} data={data} onClose={()=>setModal(null)}/>}
      {modal?.mode==='device'&&<DeviceCredentialDialog record={modal.record} branch={data.branches.find(b=>b.id===modal.record.branchId)} onClose={()=>setModal(null)} onAction={action=>setModal({mode:'confirm',entity:'credential',record:modal.record,action})}/>}
      {modal?.mode==='history'&&<HistoryDialog data={data} onClose={()=>setModal(null)}/>}
    </Shell>;
  return <div className="srms-admin">{content}</div>;
}

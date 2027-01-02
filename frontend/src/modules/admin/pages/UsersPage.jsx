import React,{useState} from 'react';
import { Badge, Button, Empty, PageHeading, Stats } from '../components/ui.jsx';
import { matchQuery, isChainAdmin, canManageAccount, adminRoleLabel } from '../domain/adminDomain.js';

const roleKey=u=>u.role==='Admin'?(u.branchId?'branch-admin':'chain-admin'):u.role;
export default function UsersPage({actor,data,onEdit,onToggle}){
  const chain=isChainAdmin(actor);
  const [query,setQuery]=useState(''),[role,setRole]=useState(''),[status,setStatus]=useState(''),[scope,setScope]=useState('');
  const users=data.users.filter(u=>canManageAccount(actor,u));
  const branchName=id=>id?(data.branches.find(b=>b.id===id)?.name||id):'Toàn chuỗi';
  const roles=[...(chain?[['chain-admin','Boss — Admin toàn chuỗi'],['branch-admin','Admin chi nhánh']]:[]),['Chef','Chef — Đầu bếp'],['Cashier','Cashier — Thu ngân']];
  const filtered=users.filter(u=>(!role||roleKey(u)===role)&&(!status||u.status===status)&&(!scope||(scope==='chain'?!u.branchId:u.branchId===scope))&&matchQuery(query,u.username,u.fullName,branchName(u.branchId)));
  const active=users.filter(u=>u.status==='Active').length;
  return <>
    <PageHeading title={chain?'Tài khoản & phân quyền':'Nhân viên & phân quyền'} description={chain?'Quản lý Admin chi nhánh và tài khoản nhân viên trong toàn chuỗi.':'Quản lý đầu bếp và thu ngân tại chi nhánh được giao.'} action={<Button kind="primary" onClick={()=>onEdit('user')}>+ Tạo tài khoản</Button>}/>
    <Stats items={[{label:chain?'Tài khoản':'Nhân viên',value:users.length,detail:chain?'Tài khoản nội bộ':'Chef và Cashier'},{label:'Đang hoạt động',value:active,detail:'Được phép đăng nhập'},{label:'Đã khóa',value:users.length-active,detail:'Không được phép đăng nhập'}]}/>
    <div className="sa-filters">
      <input className="sa-search" aria-label="Tìm kiếm tài khoản" placeholder="Tìm theo tên hoặc username..." value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="Lọc vai trò" value={role} onChange={e=>setRole(e.target.value)}><option value="">Tất cả vai trò</option>{roles.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>
      {chain&&<select aria-label="Lọc chi nhánh" value={scope} onChange={e=>setScope(e.target.value)}><option value="">Tất cả chi nhánh</option><option value="chain">Toàn chuỗi</option>{data.branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>}
      <select aria-label="Lọc trạng thái" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Tất cả trạng thái</option><option value="Active">Đang hoạt động</option><option value="Locked">Đã khóa</option></select>
    </div>
    <section className="sa-table-card"><div className="sa-table-scroll"><table className="sa-data-table">
      <thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Vai trò</th><th>Chi nhánh</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>{filtered.map(u=><tr key={u.id}><td>{u.username}{u.id===actor.id&&<small className="sa-own-account">Tài khoản của bạn</small>}</td><td className="sa-strong">{u.fullName}</td><td>{adminRoleLabel(u)}</td><td>{branchName(u.branchId)}</td><td><Badge tone={u.status==='Active'?'green':'red'}>{u.status==='Active'?'Đang hoạt động':'Đã khóa'}</Badge></td><td><div className="sa-actions"><Button onClick={()=>onEdit('user',u)} aria-label={'Sửa '+u.username}>Sửa</Button><Button kind="soft" disabled={u.id===actor.id} onClick={()=>onToggle(u)} aria-label={(u.status==='Active'?'Khóa ':'Mở khóa ')+u.username}>{u.status==='Active'?'Khóa':'Mở khóa'}</Button></div></td></tr>)}</tbody>
    </table>{!filtered.length&&<Empty/>}</div><footer className="sa-table-footer">Hiển thị {filtered.length} / {users.length} bản ghi</footer></section>
  </>;
}

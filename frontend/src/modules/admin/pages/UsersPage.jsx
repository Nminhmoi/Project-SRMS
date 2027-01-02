import React,{useState} from 'react';
import { Badge, Button, Empty, PageHeading, Stats } from '../components/ui.jsx';
import { matchQuery, ROLES } from '../domain/adminDomain.js';
export default function UsersPage({data,onEdit,onToggle}){
  const [query,setQuery]=useState(''),[role,setRole]=useState(''),[status,setStatus]=useState('');
  const branchName=id=>data.branches.find(b=>b.id===id)?.name||'Toàn chuỗi';
  const filtered=data.users.filter(u=>(!role||u.role===role)&&(!status||u.status===status)&&matchQuery(query,u.username,u.fullName,branchName(u.branchId)));
  const active=data.users.filter(u=>u.status==='Active').length;
  return <>
    <PageHeading title="Tài khoản & phân quyền" description="Quản lý tài khoản nội bộ, vai trò và phạm vi chi nhánh." action={<Button kind="primary" onClick={()=>onEdit('user')}>+ Tạo tài khoản</Button>}/>
    <Stats items={[{label:'Tài khoản',value:data.users.length,detail:'Tài khoản nội bộ'},{label:'Đang hoạt động',value:active,detail:'Được phép đăng nhập'},{label:'Đã khóa',value:data.users.length-active,detail:'Không được phép đăng nhập'}]}/>
    <div className="sa-filters">
      <input className="sa-search" aria-label="Tìm kiếm tài khoản" placeholder="Tìm theo tên hoặc username..." value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="Lọc vai trò" value={role} onChange={e=>setRole(e.target.value)}><option value="">Tất cả vai trò</option>{ROLES.map(r=><option key={r}>{r}</option>)}</select>
      <select aria-label="Lọc trạng thái" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Tất cả trạng thái</option><option value="Active">Đang hoạt động</option><option value="Locked">Đã khóa</option></select>
    </div>
    <section className="sa-table-card"><div className="sa-table-scroll"><table className="sa-data-table">
      <thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Vai trò</th><th>Chi nhánh</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>{filtered.map(u=><tr key={u.id}><td>{u.username}</td><td className="sa-strong">{u.fullName}</td><td>{u.role}</td><td>{branchName(u.branchId)}</td><td><Badge tone={u.status==='Active'?'green':'red'}>{u.status==='Active'?'Đang hoạt động':'Đã khóa'}</Badge></td><td><div className="sa-actions"><Button onClick={()=>onEdit('user',u)} aria-label={'Sửa '+u.username}>Sửa</Button><Button kind="soft" onClick={()=>onToggle(u)} aria-label={(u.status==='Active'?'Khóa ':'Mở khóa ')+u.username}>{u.status==='Active'?'Khóa':'Mở khóa'}</Button></div></td></tr>)}</tbody>
    </table>{!filtered.length&&<Empty/>}</div><footer className="sa-table-footer">Hiển thị {filtered.length} / {data.users.length} bản ghi</footer></section>
  </>;
}

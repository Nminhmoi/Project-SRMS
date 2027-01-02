import React from 'react';
import { Badge, Button, Empty, PageHeading, Stats } from '../components/ui.jsx';
import { isChainAdmin,tableSummary } from '../domain/adminDomain.js';
import { TableStatus } from './BranchesPage.jsx';

export default function OverviewPage({actor,data,onNavigate,onViewTables}){
  const chain=isChainAdmin(actor);
  const branch=data.branches.find(b=>b.id===actor.branchId);
  const counts=tableSummary(data.tables);
  const staff=data.users.filter(u=>u.role!=='Admin');
  const branchAdmins=data.users.filter(u=>u.role==='Admin'&&u.branchId);
  const stats=chain?[
    {label:'Chi nhánh',value:data.branches.length,detail:data.branches.filter(b=>b.status==='Active').length+' đang hoạt động'},
    {label:'Admin chi nhánh',value:branchAdmins.length,detail:branchAdmins.filter(u=>u.status==='Active').length+' tài khoản hoạt động'},
    {label:'Bàn đang sử dụng',value:counts.total-counts.retired,detail:counts.occupied+' đang phục vụ · '+counts.retired+' ngừng sử dụng'},
  ]:[
    {label:'Nhân viên',value:staff.length,detail:staff.filter(u=>u.status==='Active').length+' tài khoản hoạt động'},
    {label:'Bàn trống',value:counts.available,detail:'Bàn chưa có khách'},
    {label:'Bàn đang phục vụ',value:counts.occupied,detail:counts.retired+' bàn ngừng sử dụng'},
  ];
  return <>
    <PageHeading title="Tổng quan quản trị" description={chain?'Quản lý danh mục, tài khoản và các chi nhánh trong toàn chuỗi.':branch?.name||'Chi nhánh được phân quyền'}/>
    <Stats items={stats}/>
    {chain?<section className="sa-panel">
      <div className="sa-panel-heading"><div><h2>Quản lý chi nhánh</h2></div><Button onClick={()=>onNavigate('branches')}>Tất cả chi nhánh</Button></div>
      <div className="sa-overview-grid">
        {data.branches.map(b=>{
          const admins=branchAdmins.filter(u=>u.branchId===b.id);
          const tables=data.tables.filter(t=>t.branchId===b.id);
          const branchCounts=tableSummary(tables);
          return <article className="sa-overview-branch" key={b.id}>
            <div className="sa-overview-branch-head"><small>{b.id}</small><Badge tone={b.status==='Active'?'green':'red'}>{b.status==='Active'?'Hoạt động':'Không hoạt động'}</Badge></div>
            <h3>{b.name}</h3><p className="sa-muted">{b.address}</p>
            <div className="sa-overview-metric"><span>Admin đang hoạt động</span><strong>{admins.filter(u=>u.status==='Active').length}</strong></div>
            <div className="sa-overview-metric"><span>Nhân viên</span><strong>{staff.filter(u=>u.branchId===b.id).length}</strong></div>
            <div className="sa-overview-metric"><span>Bàn đang phục vụ</span><strong>{branchCounts.occupied} / {branchCounts.total-branchCounts.retired}</strong></div>
            <Button onClick={()=>onViewTables(b.id)}>Xem sơ đồ bàn</Button>
          </article>
        })}
      </div>
      {!data.branches.length&&<Empty>Chưa có chi nhánh.</Empty>}
    </section>:<section className="sa-panel">
      <div className="sa-panel-heading"><div><h2>Sơ đồ bàn tại chi nhánh</h2><p className="sa-muted">{counts.available} bàn trống · {counts.occupied} bàn đang phục vụ · {counts.retired} ngừng sử dụng</p></div><Button onClick={()=>onNavigate('tables')}>Quản lý bàn ăn</Button></div>
      <div className="sa-table-grid">{data.tables.map(t=><button type="button" className="sa-mini-table" key={t.id} onClick={()=>onNavigate('tables')}><strong>{t.number}</strong><div><TableStatus table={t}/><small>{t.deviceCode}</small></div></button>)}</div>
      {!data.tables.length&&<Empty>Chi nhánh chưa có bàn ăn.</Empty>}
    </section>}
    <section className="sa-panel"><h2>Quản lý nhanh</h2><div className="sa-overview-actions">
      <Button kind="primary" onClick={()=>onNavigate('users')}>{chain?'Tài khoản & phân quyền':'Nhân viên & phân quyền'}</Button>
      {chain&&<Button onClick={()=>onNavigate('menu')}>Danh mục món ăn & giá</Button>}
      <Button onClick={()=>onNavigate(chain?'branches':'tables')}>{chain?'Cấu hình chi nhánh':'Cấu hình bàn ăn'}</Button>
    </div></section>
  </>;
}

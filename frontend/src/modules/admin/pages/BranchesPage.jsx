import React,{useState} from 'react';
import {Badge, Button, Empty, PageHeading, Stats} from '../components/ui.jsx';
import {credentialStatusLabel,tableInService,tableStatusLabel,tableSummary} from '../domain/adminDomain.js';

export function TableStatus({table}){
  return <Badge tone={!tableInService(table)?'neutral':table.status==='Occupied'?'amber':'green'}>{tableStatusLabel(table)}</Badge>;
}
export function CredentialStatus({table}){
  return <Badge tone={table.credentialStatus==='Issued'?'green':table.credentialStatus==='Revoked'?'red':'amber'}>{credentialStatusLabel(table)}</Badge>;
}
export default function BranchesPage({data,selectedBranchId,onEdit,onViewTables}){
  const selected=data.branches.find(b=>b.id===selectedBranchId)||data.branches[0];
  const tables=data.tables.filter(t=>t.branchId===selected?.id);
  const counts=tableSummary(tables), total=tableSummary(data.tables);
  return <>
    <PageHeading title="Chi nhánh & bàn ăn" description="Cấu hình chi nhánh, bàn và thiết bị tại bàn." action={<Button kind="primary" onClick={()=>onEdit('branch')}>+ Thêm chi nhánh</Button>}/>
    <Stats items={[{label:'Chi nhánh',value:data.branches.length,detail:'Chi nhánh đang quản lý'},{label:'Bàn đang sử dụng',value:total.total-total.retired,detail:total.retired+' bàn ngừng sử dụng'},{label:'Bàn đang phục vụ',value:total.occupied,detail:'Toàn chuỗi'}]}/>
    <section className="sa-panel"><h2>Danh sách chi nhánh</h2>{data.branches.map(b=><div className="sa-branch-row" key={b.id}><span className="sa-muted">{b.id}</span><div className="sa-branch-name"><strong>{b.name}</strong><small>{b.address}</small></div><Badge tone={b.status==='Active'?'green':'red'}>{b.status==='Active'?'Hoạt động':'Không hoạt động'}</Badge><div className="sa-actions"><Button onClick={()=>onEdit('branch',b)}>Sửa chi nhánh</Button><Button kind="primary" onClick={()=>onViewTables(b.id)}>Xem sơ đồ bàn</Button></div></div>)}</section>
    {selected&&<section className="sa-panel"><h2>Sơ đồ bàn · {selected.name}</h2><p className="sa-muted">{counts.available} bàn trống · {counts.occupied} bàn đang phục vụ · {counts.retired} ngừng sử dụng</p><div className="sa-table-grid">{tables.map(t=><button type="button" className="sa-mini-table" key={t.id} onClick={()=>onViewTables(selected.id)}><strong>{t.number}</strong><div><TableStatus table={t}/><small>{t.deviceCode}</small></div></button>)}</div>{!tables.length&&<Empty>Chi nhánh chưa có bàn ăn.</Empty>}</section>}
  </>;
}
export function TablesPage({data,branchId,onBack,onEdit,onLifecycle,onDevice}){
  const [filter,setFilter]=useState('all');
  const branch=data.branches.find(b=>b.id===branchId);
  const tables=data.tables.filter(t=>t.branchId===branchId);
  const counts=tableSummary(tables);
  const filtered=tables.filter(t=>filter==='all'||(filter==='retired'?!tableInService(t):tableInService(t)&&t.status===filter));
  return <>
    {onBack&&<Button onClick={onBack} className="sa-back">← Chi nhánh</Button>}
    <PageHeading title="Sơ đồ bàn ăn" description={(branch?branch.id+' · '+branch.name:'Chi nhánh')+' · Quản lý bàn và xác thực tablet'} action={<Button kind="primary" onClick={()=>onEdit('table')}>+ Thêm bàn</Button>}/>
    <Stats items={[{label:'Bàn trống',value:counts.available,detail:'Bàn chưa có khách'},{label:'Bàn đang phục vụ',value:counts.occupied,detail:'Phiên phục vụ đang mở'},{label:'Ngừng sử dụng',value:counts.retired,detail:'Bảo toàn bản ghi và lịch sử'}]}/>
    <section className="sa-panel">
      <div className="sa-panel-heading"><div><h2>Sơ đồ & thiết bị tại bàn</h2><p className="sa-muted">Chỉ ngừng sử dụng bàn khi phiên phục vụ và hóa đơn đã hoàn tất.</p></div><div className="sa-table-filter"><select aria-label="Lọc trạng thái bàn" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Tất cả bàn ({counts.total})</option><option value="Available">Bàn trống</option><option value="Occupied">Đang phục vụ</option><option value="retired">Ngừng sử dụng</option></select></div></div>
      <div className="sa-table-grid">{filtered.map(t=><article className={'sa-table-tile'+(!tableInService(t)?' sa-table-retired':'')} key={t.id}>
        <h3>{t.number}</h3><TableStatus table={t}/>
        <div className="sa-device"><small>MÃ NHẬN DIỆN THIẾT BỊ</small><span>{t.deviceCode}</span></div>
        <div className="sa-device"><small>CREDENTIAL THIẾT BỊ</small><CredentialStatus table={t}/></div>
        <Button className="sa-device-button" onClick={()=>onDevice(t)} aria-label={'Quản lý xác thực '+t.number}>Quản lý xác thực</Button>
        <div className="sa-actions sa-table-lifecycle-actions">
          {tableInService(t)&&<Button onClick={()=>onEdit('table',t)} aria-label={'Sửa '+t.number}>Sửa</Button>}
          <Button kind={tableInService(t)?'soft':'primary'} onClick={()=>onLifecycle(t)} aria-label={(tableInService(t)?'Ngừng sử dụng ':'Kích hoạt lại ')+t.number}>{tableInService(t)?'Ngừng sử dụng':'Kích hoạt lại'}</Button>
        </div>
      </article>)}</div>
      {!filtered.length&&<Empty>{tables.length?'Không có bàn ở trạng thái này.':'Chưa có bàn. Bấm “Thêm bàn” để cấu hình.'}</Empty>}
    </section>
  </>;
}

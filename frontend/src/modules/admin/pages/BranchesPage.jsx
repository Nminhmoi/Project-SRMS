import React from 'react';
import {Badge, Button, Empty, PageHeading, Stats} from '../components/ui.jsx';
const isOccupied=t=>t.status==='Occupied';
function TableStatus({table}){return <Badge tone={isOccupied(table)?'amber':'green'}>{isOccupied(table)?'Đang phục vụ':'Bàn trống'}</Badge>;}
export default function BranchesPage({data,selectedBranchId,onEdit,onViewTables}){
  const selected=data.branches.find(b=>b.id===selectedBranchId)||data.branches[0];
  const tables=data.tables.filter(t=>t.branchId===selected?.id);
  const occupied=tables.filter(isOccupied).length;
  return <>
    <PageHeading title="Chi nhánh & bàn ăn" description="Cấu hình chi nhánh, mã bàn và định danh thiết bị tại bàn." action={<Button kind="primary" onClick={()=>onEdit('branch')}>+ Thêm chi nhánh</Button>}/>
    <Stats items={[{label:'Chi nhánh',value:data.branches.length,detail:'Chi nhánh đang quản lý'},{label:'Số bàn',value:tables.length,detail:selected?.name||'Chưa có chi nhánh'},{label:'Bàn đang phục vụ',value:occupied,detail:occupied?tables.filter(isOccupied).map(t=>t.number).join(', '):'Không có bàn đang phục vụ'}]}/>
    <section className="sa-panel"><h2>Danh sách chi nhánh</h2>{data.branches.map(b=><div className="sa-branch-row" key={b.id}><span className="sa-muted">{b.id}</span><div className="sa-branch-name"><strong>{b.name}</strong><small>{b.address}</small></div><Badge tone={b.status==='Active'?'green':'red'}>{b.status==='Active'?'Hoạt động':'Không hoạt động'}</Badge><div className="sa-actions"><Button onClick={()=>onEdit('branch',b)}>Sửa chi nhánh</Button><Button kind="primary" onClick={()=>onViewTables(b.id)}>Xem sơ đồ bàn</Button></div></div>)}</section>
    {selected&&<section className="sa-panel"><h2>Sơ đồ bàn · {selected.name}</h2><p className="sa-muted">Tổng {tables.length} bàn · {tables.length-occupied} bàn trống · {occupied} bàn đang phục vụ</p><div className="sa-table-grid">{tables.map(t=><button type="button" className="sa-mini-table" key={t.id} onClick={()=>onViewTables(selected.id)}><strong>{t.number}</strong><div><TableStatus table={t}/><small>{t.deviceCode}</small></div></button>)}</div>{!tables.length&&<Empty>Chi nhánh chưa có bàn ăn.</Empty>}</section>}
  </>;
}
export function TablesPage({data,branchId,onBack,onEdit,onDelete}){
  const branch=data.branches.find(b=>b.id===branchId);
  const tables=data.tables.filter(t=>t.branchId===branchId);
  return <>
    {onBack&&<Button onClick={onBack} className="sa-back">← Chi nhánh</Button>}
    <PageHeading title="Sơ đồ bàn ăn" description={(branch?.name||'Chi nhánh')+' · Quản lý mã bàn và thiết bị'} action={<Button kind="primary" onClick={()=>onEdit('table')}>+ Thêm bàn</Button>}/>
    <section className="sa-panel">
      <div className="sa-panel-heading"><div><h2>Sơ đồ & định danh bàn</h2><p className="sa-muted">Bàn đang phục vụ không được xóa khi phiên chưa đóng.</p></div><div className="sa-actions"><Badge tone="green">Bàn trống</Badge><Badge tone="amber">Đang phục vụ</Badge></div></div>
      <div className="sa-table-grid">{tables.map(t=><article className="sa-table-tile" key={t.id}><h3>{t.number}</h3><TableStatus table={t}/><div className="sa-device"><small>MÃ THIẾT BỊ</small><span>{t.deviceCode}</span></div><div className="sa-actions"><Button onClick={()=>onEdit('table',t)} aria-label={'Sửa '+t.number}>Sửa</Button><Button kind="soft" onClick={()=>onDelete('table',t)} aria-label={'Xóa '+t.number}>Xóa</Button></div></article>)}</div>
      {!tables.length&&<Empty>Chưa có bàn. Bấm “Thêm bàn” để cấu hình.</Empty>}
    </section>
  </>;
}

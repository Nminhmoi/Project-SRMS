import React,{useState} from 'react';
import {MENU_STATUS,matches,formatDate} from '../domain/kitchenDomain.js';
import {Badge,Button,DishImage,Empty,PageHeading,Search,Icon} from '../components/ui.jsx';
export default function DailyMenuScreen({data,onAvailability,busy}){
  const [query,setQuery]=useState(''),[status,setStatus]=useState('all'),[category,setCategory]=useState('all');
  const categories=[...new Set(data.menu.map(i=>i.category))];
  const available=data.menu.filter(i=>i.status===MENU_STATUS.Available).length;
  const items=data.menu.filter(i=>(status==='all'||i.status===status)&&(category==='all'||i.category===category)&&matches(query,i.dishName,i.category));
  return <>
    <PageHeading title="Thực đơn trong ngày" description={'Ngày '+formatDate(data.now)+' · '+data.branch.name+' · Chỉ cập nhật tình trạng phục vụ.'}/>
    <div className="sk-stats sk-stats--three">
      {[[data.menu.length,'Tổng món','menu','neutral'],[available,'Còn món','check','green'],[data.menu.length-available,'Hết món','x','red']].map(([n,label,icon,tone])=><div className="sk-stat" key={label}><span className={'sk-stat-icon sk-tone--'+tone}><Icon name={icon}/></span><div><span>{label}</span><strong>{n}</strong></div></div>)}
    </div>
    <div className="sk-toolbar"><Search value={query} onChange={setQuery} placeholder="Tìm tên món…" label="Tìm tên món"/><select aria-label="Danh mục" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Tất cả danh mục</option>{categories.map(c=><option key={c}>{c}</option>)}</select><select aria-label="Tình trạng phục vụ" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Tất cả trạng thái</option><option value="Available">Còn món</option><option value="Unavailable">Hết món</option></select></div>
    <section className="sk-menu-grid">{items.map(i=><article className="sk-menu-card" key={i.dishId}><div className="sk-menu-card-top"><DishImage src={i.image} name={i.dishName}/><div><h2>{i.dishName}</h2><p>{i.category}</p></div></div><div className="sk-menu-card-foot"><Badge status={i.status}/><Button kind={i.status===MENU_STATUS.Available?'danger-outline':'primary'} icon={i.status===MENU_STATUS.Available?'x':'check'} disabled={busy} onClick={()=>onAvailability(i)}>{i.status===MENU_STATUS.Available?'Báo hết món':'Mở bán lại'}</Button></div></article>)}</section>
    {!items.length&&<Empty title="Không tìm thấy món" description="Thử đổi từ khóa hoặc bộ lọc."/>}
    <div className="sk-info"><Icon name="menu"/><span>Thay đổi tình trạng chỉ áp dụng cho thực đơn ngày tại chi nhánh. Món đã gọi không bị hủy tự động; giá niêm yết do quản trị viên quản lý.</span></div>
  </>;
}

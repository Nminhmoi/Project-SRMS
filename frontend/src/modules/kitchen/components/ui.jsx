import React,{useEffect,useRef,useState} from 'react';
import {STATUS_LABEL} from '../domain/kitchenDomain.js';
const paths={
  chef:<><path d="M6 13a4.5 4.5 0 1 1 2.4-8.3 4 4 0 0 1 7.2 0A4.5 4.5 0 1 1 18 13v6H6Z"/><path d="M6 16h12M9 19v2h6v-2"/></>,
  board:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/></>,
  menu:<><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></>,
  history:<><path d="M3 11a9 9 0 1 1 3 7M3 5v6h6"/><path d="M12 7v5l3 2"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  x:<path d="m6 6 12 12M18 6 6 18"/>,
  alert:<><path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3h.01"/></>,
  arrow:<path d="m14 6-6 6 6 6M8 12h13"/>,
  forward:<path d="m10 6 6 6-6 6"/>,
  search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  logout:<><path d="M11 4H5v16h6m4-13 5 5-5 5m5-5H9"/></>,
  plus:<path d="M12 5v14M5 12h14"/>,
  refresh:<><path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/></>,
  food:<><path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18M19 3c-3 3-4 6-4 10h4v8"/></>,
  wifi:<><path d="M3 8a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0m-9 4a5 5 0 0 1 6 0M12 20h.01"/></>,
  filter:<><path d="M4 6h16M7 12h10m-7 6h4"/></>,
};
export function Icon({name,size=20, ...props}){
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]||paths.food}</svg>;
}
export function Button({kind='secondary',icon,children,className='',type='button',...rest}){
  return <button type={type} className={'sk-btn sk-btn--'+kind+' '+className} {...rest}>{icon&&<Icon name={icon} size={19}/>} {children}</button>;
}
export function Badge({status,tone,label,icon}){
  const defaults={Preparing:['amber','clock'],Done:['green','check'],Cancelled:['red','x'],Available:['green','check'],Unavailable:['red','x']};
  const [kind,mark]=defaults[status]||['neutral','clock'];
  return <span className={'sk-badge sk-badge--'+(tone||kind)}><Icon name={icon||mark} size={15}/>{label||STATUS_LABEL[status]||(status==='Available'?'Còn món':'Hết món')}</span>;
}
export function Search({value,onChange,placeholder='Tìm theo bàn, mã đơn, tên món…',label='Tìm kiếm'}){
  return <label className="sk-search"><Icon name="search"/><input aria-label={label} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;
}
export function Empty({title='Không có món',description='Các món phù hợp sẽ hiển thị tại đây.',icon='food'}){
  return <section className="sk-empty"><span className="sk-empty-icon"><Icon name={icon} size={25}/></span><strong>{title}</strong><p>{description}</p></section>;
}
export function PageHeading({title,description,action}){
  return <div className="sk-heading"><div><h1>{title}</h1><p>{description}</p></div>{action&&<div className="sk-heading-actions">{action}</div>}</div>;
}
export function Modal({title,children,onClose,busy=false,wide=false}){
  const ref=useRef(null);
  useEffect(()=>{const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close();};},[]);
  return <dialog className={'sk-modal'+(wide?' sk-modal--wide':'')} ref={ref} aria-labelledby="sk-modal-heading" onCancel={e=>{e.preventDefault();if(!busy)onClose();}}><div className="sk-modal-head"><h2 id="sk-modal-heading">{title}</h2><button type="button" className="sk-icon-btn" aria-label="Đóng hộp thoại" disabled={busy} onClick={onClose}><Icon name="x"/></button></div>{children}</dialog>;
}
export function DishImage({src,name}){
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[src]);
  return src&&!failed?<img className="sk-dish-image" src={src} alt={name} onError={()=>setFailed(true)}/>:<span className="sk-dish-placeholder" aria-label="Không có ảnh món"><Icon name="food" size={24}/></span>;
}

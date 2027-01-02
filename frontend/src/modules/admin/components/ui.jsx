import React, { useEffect, useRef, useState } from 'react';
export function Button({kind='secondary',children,type='button',className='',...props}){
  return <button type={type} className={'sa-button sa-button--'+kind+' '+className} {...props}>{children}</button>;
}
export function Badge({tone='neutral',children}){return <span className={'sa-badge sa-badge--'+tone}>{children}</span>;}
export function Stats({items}){
  return <div className="sa-stats">{items.map(({label,value,detail})=><section className="sa-stat" key={label}><p>{label}</p><strong>{value}</strong><small>{detail}</small></section>)}</div>;
}
export function PageHeading({title,description,action}){return <div className="sa-page-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>;}
export function Field({label,required=false,error,children,help,id}){
  return <div className="sa-field"><label htmlFor={id}>{label}{required&&<span className="sa-required"> *</span>}</label>{children}{error?<span id={id+'-note'} className="sa-field-error">{error}</span>:help?<small id={id+'-note'}>{help}</small>:null}</div>;
}
export function TextInput({id,label,value,onChange,error,required,help,...props}){
  return <Field id={id} label={label} required={required} error={error} help={help}><input id={id} value={value??''} onChange={e=>onChange?.(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error||help?id+'-note':undefined} {...props}/></Field>;
}
export function SelectInput({id,label,value,onChange,options,required,error,help,...props}){
  return <Field id={id} label={label} required={required} error={error} help={help}><select id={id} value={value??''} onChange={e=>onChange?.(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error||help?id+'-note':undefined} {...props}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>;
}
export function Modal({title,wide=false,onClose,busy=false,children}){
  const ref=useRef(null);
  useEffect(()=>{const d=ref.current;if(d&&!d.open)d.showModal();return()=>{if(d?.open)d.close();};},[]);
  return <dialog ref={ref} className={'sa-dialog'+(wide?' sa-dialog--wide':'')} aria-labelledby="sa-dialog-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}}>
    <div className="sa-modal-head"><h2 id="sa-dialog-title">{title}</h2><button className="sa-close" type="button" aria-label="Đóng hộp thoại" onClick={onClose} disabled={busy}>×</button></div>
    {children}
  </dialog>;
}
export function ModalActions({onClose,busy,submitText='Lưu',kind='primary',onSubmit}){
  return <div className="sa-modal-actions"><Button onClick={onClose} disabled={busy}>Hủy</Button><Button kind={kind} type={onSubmit?'button':'submit'} onClick={onSubmit} disabled={busy}>{busy?'Đang xử lý…':submitText}</Button></div>;
}
export function Alert({children,tone='error'}){return children?<div role={tone==='error'?'alert':'status'} className={'sa-alert sa-alert--'+tone}>{children}</div>:null;}
export function Empty({children='Không tìm thấy bản ghi phù hợp.'}){return <div className="sa-empty">{children}</div>;}
export function DishImage({src,name}){
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[src]);
  const display=!!src&&(/^(https?:|blob:|data:image\/|\/)/i.test(src));
  return display&&!failed?<img className="sa-dish-img" src={src} alt={name} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>:<div className="sa-dish-placeholder" aria-label={'Chưa có ảnh '+name}>Ảnh</div>;
}

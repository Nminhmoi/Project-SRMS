import React, { useEffect, useRef, useState } from 'react';
import { Alert, Button, Modal, ModalActions, SelectInput, TextInput, DishImage, Field } from './ui.jsx';
import { formatMoney, canAssignRole, isChainAdmin } from '../domain/adminDomain.js';
const roleOptions=[{value:'Chef',label:'Chef — Đầu bếp'},{value:'Cashier',label:'Cashier — Thu ngân'},{value:'Admin',label:'Admin — Quản trị'}];
const branchStatus=[{value:'Active',label:'Hoạt động'},{value:'Inactive',label:'Không hoạt động'}];
const titles={
  dish:['Thêm món ăn mới','Chỉnh sửa món ăn'],
  user:['Tạo tài khoản mới','Chỉnh sửa tài khoản'],
  branch:['Thêm chi nhánh','Chỉnh sửa chi nhánh'],
  table:['Thêm bàn ăn','Chỉnh sửa thông tin bàn'],
};
function initial(type,record,branchId){
  if(type==='dish')return record?{...record,price:String(record.price)}:{name:'',category:'',image:'',price:''};
  if(type==='user')return record?{...record,password:''}:{fullName:'',username:'',password:'',role:'Chef',branchId:branchId||''};
  if(type==='branch')return record?{...record}:{name:'',address:'',phone:'',status:'Active'};
  return record?{...record}:{branchId,number:'',deviceCode:''};
}
export default function EditDialog({type,record,actor,data,branchId,onClose,onSave}){
  const [form,setForm]=useState(()=>initial(type,record,actor.branchId||branchId));
  const [errors,setErrors]=useState({});
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [uploadName,setUploadName]=useState('');
  const tempUrl=useRef(null), saved=useRef(false);
  useEffect(()=>()=>{if(tempUrl.current&&!saved.current)URL.revokeObjectURL(tempUrl.current);},[]);
  function update(key,value){setForm(f=>({...f,[key]:value}));setErrors(e=>({...e,[key]:undefined}));setMessage('');}
  const fields=(key,label,props={})=>({id:'edit-'+key,label,value:form[key],onChange:v=>update(key,v),error:errors[key],...props});
  async function save(e){e.preventDefault();if(busy)return;setBusy(true);setErrors({});setMessage('');try{await onSave(type,form,record?.id);saved.current=true;onClose();}catch(error){setMessage(error.message||'Lỗi hệ thống. Vui lòng thử lại.');setErrors(error.fields||{});}finally{setBusy(false);}}
  function imageSelected(e){
    const file=e.target.files?.[0];if(!file)return;
    if(!file.type.startsWith('image/')){setErrors(p=>({...p,image:'Vui lòng chọn tệp hình ảnh.'}));return;}
    if(tempUrl.current)URL.revokeObjectURL(tempUrl.current);
    tempUrl.current=URL.createObjectURL(file);setUploadName(file.name);update('image',tempUrl.current);
  }
  const chain=isChainAdmin(actor);
  const self=record?.id===actor.id && type==='user';
  const permittedRoles=roleOptions.filter(o=>canAssignRole(actor,o.value));
  const branches=[{value:'',label:form.role==='Admin'?'Toàn chuỗi (không gắn chi nhánh)':'Chọn chi nhánh'},...data.branches.map(b=>({value:b.id,label:b.name}))];
  return <Modal title={titles[type][record?1:0]} onClose={onClose} busy={busy}>
    <form onSubmit={save} noValidate>
      <div className="sa-modal-body">
        <Alert>{message}</Alert>
        {type==='dish'&&<>
          <TextInput {...fields('name','Tên món ăn',{required:true,placeholder:'VD: Nước suối',autoFocus:true})}/>
          <TextInput {...fields('category','Danh mục',{required:true,placeholder:'VD: Đồ uống',list:'sa-categories'})}/>
          <datalist id="sa-categories">{[...new Set(data.dishes.map(d=>d.category))].map(cat=><option key={cat} value={cat}/>)}</datalist>
          <div className="sa-image-row">
            <DishImage src={form.image} name={form.name || 'món ăn'}/>
            <div className="sa-image-control">
              <Field id="edit-image" label="Hình ảnh món ăn" required error={errors.image}>
                <label className="sa-file-label">
                  {form.image ? 'Đổi ảnh' : 'Chọn ảnh từ máy'}
                  <input id="edit-image" type="file" accept="image/*" onChange={imageSelected} aria-label="Chọn hình ảnh món ăn"/>
                </label>
                {uploadName && <small>{uploadName}</small>}
              </Field>
            </div>
          </div>
          <TextInput {...fields('price','Giá niêm yết (VNĐ)',{required:true,inputMode:'numeric',placeholder:'15000',help:record?'Giá hiện tại: '+formatMoney(record.price)+'. Thay đổi sẽ được ghi vào lịch sử.':undefined})}/>
        </>}
        {type==='user'&&<>
          <TextInput {...fields('fullName','Họ tên',{required:true,placeholder:'Nhập họ tên',autoFocus:true})}/>
          <TextInput {...fields('username','Tên đăng nhập',{required:true,autoComplete:'off'})}/>
          <TextInput {...fields('password',record?'Mật khẩu (không đổi nếu để trống)':'Mật khẩu',{required:!record,type:'password',autoComplete:'new-password'})}/>
          <SelectInput {...fields('role','Vai trò',{required:true,options:permittedRoles,disabled:self})}/>
          <SelectInput {...fields('branchId','Chi nhánh',{required:form.role!=='Admin',options:branches,disabled:!chain||self,help:!chain?'Nhân viên thuộc chi nhánh bạn quản lý.':form.role==='Admin'?'Chọn một chi nhánh để cấp quyền Admin chi nhánh; chọn Toàn chuỗi để cấp quyền Boss.':'Chef và Cashier bắt buộc có chi nhánh.'})}/>
        </>}
        {type==='branch'&&<>
          <TextInput {...fields('name','Tên chi nhánh',{required:true,autoFocus:true,placeholder:'VD: Chi nhánh Cầu Giấy'})}/>
          <TextInput {...fields('address','Địa chỉ',{required:true})}/>
          <TextInput {...fields('phone','Số điện thoại',{type:'tel'})}/>
          <SelectInput {...fields('status','Trạng thái',{options:branchStatus,required:true})}/>
        </>}
        {type==='table'&&<>
          <TextInput id="table-branch" label="Chi nhánh" value={data.branches.find(b=>b.id===form.branchId)?.name||''} disabled/>
          <TextInput {...fields('number','Mã số bàn',{required:true,placeholder:'VD: Bàn 09',autoFocus:true})}/>
          <TextInput {...fields('deviceCode','Mã nhận diện thiết bị',{required:true,placeholder:'VD: '+form.branchId+'-TAB-009',help:'Mã công khai (deviceCode), không phải credential. Cấp hoặc thu hồi credential tại mục Quản lý xác thực.'})}/>
        </>}
      </div>
      <ModalActions onClose={onClose} busy={busy}/>
    </form>
  </Modal>;
}

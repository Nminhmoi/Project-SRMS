import React, {useState} from 'react';
import { Alert, Button, TextInput } from '../components/ui.jsx';
import { DEMO_LOGIN } from '../services/demoAdminService.js';
export default function LoginPage({onLogin,showDemo}){
  const [username,setUsername]=useState(showDemo?DEMO_LOGIN.username:'');
  const [password,setPassword]=useState(showDemo?DEMO_LOGIN.password:'');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault();if(busy)return;setMessage('');setBusy(true);
    try{await onLogin({username,password});}catch(err){setMessage(err.message||'Không thể kết nối dịch vụ xác thực. Vui lòng thử lại sau.');}finally{setBusy(false);}
  }
  return <main className="sa-login">
    <section className="sa-login-brand">
      <div className="sa-brand"><span className="sa-brand-mark">S</span><strong>SRMS</strong></div>
      <div className="sa-login-message"><h1>Quản trị nhà hàng</h1><p>Quản lý danh mục món ăn, tài khoản, chi nhánh và bàn ăn trong cùng một hệ thống.</p><div className="sa-brand-accent"/></div>
      <p className="sa-login-branch">Chi nhánh Thanh Trì</p>
    </section>
    <section className="sa-login-content">
      <form className="sa-login-card" onSubmit={submit}>
        <h2>Đăng nhập hệ thống</h2><p>Nhập tài khoản được cấp để truy cập Back-Office.</p>
        <TextInput id="login-username" label="Tên đăng nhập" value={username} onChange={v=>{setUsername(v);setMessage('');}} autoComplete="username" required/>
        <TextInput id="login-password" label="Mật khẩu" type="password" value={password} onChange={v=>{setPassword(v);setMessage('');}} autoComplete="current-password" required/>
        <Button kind="primary" type="submit" className="sa-login-button" disabled={busy}>{busy?'Đang đăng nhập…':'Đăng nhập'}</Button>
        <Alert>{message}</Alert>
        <small>Chỉ tài khoản đang hoạt động mới được đăng nhập.</small>
      </form>
    </section>
  </main>;
}

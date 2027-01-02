import { validateDish, validateUser, validateBranch, validateTable, tableCanRetire, tableCanReactivate, tableInService, credentialActions, dishCanDelete, canManageAccount, canAssignRole } from '../domain/adminDomain.js';

/** In-memory demo fixtures only. No production credentials, API endpoints or DB changes. */
export const DEMO_LOGIN = Object.freeze({ username: 'admin.q1', password: 'demo123' });
export const createSeed = () => ({
  dishes: [
    {id:'M001',name:'Lẩu Thái Tomyum',category:'Lẩu',image:'/assets/dish-lau-thai-tomyum.png',price:250000,isDeleted:false},
    {id:'M002',name:'Thịt bò Mỹ',category:'Món nhúng',image:'/assets/dish-thit-bo-my.png',price:120000,isDeleted:false},
    {id:'M003',name:'Nấm kim châm',category:'Rau & nấm',image:'nam.jpg',price:35000,isDeleted:false},
    {id:'M004',name:'Rau cải',category:'Rau & nấm',image:'rau-cai.jpg',price:30000,isDeleted:false},
    {id:'M005',name:'Mì trứng',category:'Món kèm',image:'mi-trung.jpg',price:25000,isDeleted:false},
    {id:'M006',name:'Đậu hũ non',category:'Món kèm',image:'dau-hu.jpg',price:35000,isDeleted:false},
  ],
  users: [
    {id:'U001',username:'admin.q1',fullName:'Quản trị toàn chuỗi',role:'Admin',branchId:'',status:'Active'},
    {id:'U002',username:'chef.q1',fullName:'Hoàng Khánh Nguyên',role:'Chef',branchId:'CN001',status:'Active'},
    {id:'U003',username:'cashier.q1',fullName:'Lưu Nguyên Vũ',role:'Cashier',branchId:'CN001',status:'Active'},
    {id:'U004',username:'chef.old',fullName:'Nhân viên mẫu',role:'Chef',branchId:'CN001',status:'Locked'},
    {id:'U005',username:'admin.thanhtri',fullName:'Quản trị Thanh Trì',role:'Admin',branchId:'CN001',status:'Active'},
    {id:'U006',username:'admin.haibatrung',fullName:'Quản trị Hai Bà Trưng',role:'Admin',branchId:'CN002',status:'Active'},
    {id:'U007',username:'admin.tanmai',fullName:'Quản trị Tân Mai',role:'Admin',branchId:'CN003',status:'Active'},
    {id:'U008',username:'chef.haibatrung',fullName:'Đầu bếp Hai Bà Trưng',role:'Chef',branchId:'CN002',status:'Active'},
    {id:'U009',username:'cashier.haibatrung',fullName:'Thu ngân Hai Bà Trưng',role:'Cashier',branchId:'CN002',status:'Active'},
    {id:'U010',username:'chef.tanmai',fullName:'Đầu bếp Tân Mai',role:'Chef',branchId:'CN003',status:'Active'},
    {id:'U011',username:'cashier.tanmai',fullName:'Thu ngân Tân Mai',role:'Cashier',branchId:'CN003',status:'Active'},
  ],
  branches: [
  {id:'CN001',name:'Chi nhánh Thanh Trì',address:'Thanh Trì, Hà Nội',phone:'',status:'Active'},
  {id:'CN002',name:'Chi nhánh Hai Bà Trưng',address:'Hai Bà Trưng, Hà Nội',phone:'',status:'Active'},
  {id:'CN003',name:'Chi nhánh Tân Mai',address:'Tân Mai, Hà Nội',phone:'',status:'Active'},
  ],
  tables: ['CN001','CN002','CN003'].flatMap((branchId, branchIndex) =>
    Array.from({length:8}, (_,i) => ({
      id: 'T' + String(branchIndex*8+i+1).padStart(3,'0'),
      branchId,
      number: 'Bàn ' + String(i+1).padStart(2,'0'),
      deviceCode: branchId + '-TAB-' + String(i+1).padStart(3,'0'),
      status: branchIndex===0 && i===4 ? 'Occupied' : 'Available',
      // Synthetic view-model states, not real provisioned tablet credentials.
      isInService:true,
      credentialStatus: branchIndex===0 && (i===0 || i===4) ? 'Issued' : 'NotIssued',
      credentialRevision: branchIndex===0 && (i===0 || i===4) ? 1 : 0,
      credentialUpdatedAt:null,
      credentialUpdatedBy:null
    }))
  ),
  priceHistory: [],
  activeSessions: [{id:'SS005',tableId:'T005',status:'Active'}],
  activeOrders: [{id:'DH005',tableId:'T005',sessionStatus:'Active',items:[{dishId:'M001',quantity:1,unitPrice:250000,status:'Preparing'},{dishId:'M002',quantity:2,unitPrice:120000,status:'Done'}]}],
});
export class AdminDemoError extends Error {
  constructor(message, fields = {}) { super(message); this.name = 'AdminDemoError'; this.fields = fields; }
}
const clone = data => structuredClone(data);
const clean = value => String(value ?? '').trim();
const errorIf = (errors,message) => { if (Object.keys(errors).length) throw new AdminDemoError(message,errors); };
const nextId = (records,prefix) => {
  const n = records.reduce((max,r)=>Math.max(max,Number(String(r.id).replace(/^\D+/,'')||0)),0)+1;
  return prefix+String(n).padStart(3,'0');
};
export function createDemoAdminService(initial = createSeed()) {
  let data = clone(initial);
  // Never store or return credential/token/hash values in the Admin table model.
  // Accept older fixtures while retaining only public fields and mock metadata.
  data.tables=data.tables.map(t=>({
    id:t.id,branchId:t.branchId,number:t.number,deviceCode:t.deviceCode,status:t.status,
    isInService:t.isInService!==false,
    credentialStatus:['Issued','Revoked'].includes(t.credentialStatus)?t.credentialStatus:'NotIssued',
    credentialRevision:Number.isSafeInteger(t.credentialRevision)&&t.credentialRevision>=0?t.credentialRevision:0,
    credentialUpdatedAt:t.credentialUpdatedAt??null,credentialUpdatedBy:t.credentialUpdatedBy??null,
  }));
  // Synthetic demo passwords are private to this service; never persist them.
  const passwords = new Map(data.users.map(u=>[u.id,DEMO_LOGIN.password]));
  let actorId = null, offline = false;
  const checkNetwork = () => { if (offline) throw new AdminDemoError('Không thể kết nối hệ thống. Vui lòng thử lại sau.'); };
  const checkAdmin = () => {
    checkNetwork();
    const u = data.users.find(u=>u.id===actorId);
    if (!u || u.role!=='Admin' || u.status!=='Active') throw new AdminDemoError('Phiên quản trị không hợp lệ. Vui lòng đăng nhập lại.');
    return u;
  };
  const snapshot = () => {
    const scope = data.users.find(u => u.id === actorId)?.branchId;
    if (!scope) return clone(data);
    const tables = data.tables.filter(t => t.branchId === scope);
    const tableIds = new Set(tables.map(t => t.id));
    return clone({...data,
      // Keep the signed-in actor for session refresh; other Admins are managed by Boss.
      users:data.users.filter(u=>u.id===actorId || (u.branchId===scope && u.role!=='Admin')),
      dishes:[],priceHistory:[],
      branches:data.branches.filter(b=>b.id===scope),tables,
      activeSessions:data.activeSessions.filter(s=>tableIds.has(s.tableId)),
      activeOrders:data.activeOrders.filter(o=>tableIds.has(o.tableId))
    });
  };
  const checkScope=(actor,targetBranchId)=>{
    if(actor.branchId && actor.branchId!==targetBranchId) throw new AdminDemoError('Bạn không có quyền tại chi nhánh này.');
  };
  const checkChainAdmin=actor=>{
    if(actor.branchId) throw new AdminDemoError('Admin chi nhánh không có quyền quản lý cấu hình toàn chuỗi.');
  };
  const scopedTable=(actor,id)=>{
    const t=data.tables.find(t=>t.id===id);
    if(!t) throw new AdminDemoError('Không tìm thấy bàn.');
    checkScope(actor,t.branchId);
    return t;
  };
  const updateTable=(id,patch)=>{
    data.tables=data.tables.map(t=>t.id===id?{...t,...patch}:t);
    return snapshot();
  };
  const credentialPatch=(table,actor,action)=>({
    credentialStatus:action==='revoke'?'Revoked':'Issued',
    credentialRevision:table.credentialRevision+(action==='revoke'?0:1),
    credentialUpdatedAt:new Date().toISOString(),
    credentialUpdatedBy:actor.id,
  });
  return {
    async login({username,password}) {
      actorId=null;
      checkNetwork();
      const u=data.users.find(u=>u.username.toLowerCase()===clean(username).toLowerCase());
      if (!u || passwords.get(u.id)!==password) throw new AdminDemoError('Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng thử lại.');
      if (u.status!=='Active') throw new AdminDemoError('Tài khoản đã bị khóa hoặc chưa được kích hoạt. Vui lòng liên hệ quản trị viên.');
      if (u.role!=='Admin') throw new AdminDemoError('Tài khoản không có quyền truy cập Back-Office. Hãy sử dụng phân hệ được cấp quyền.');
      actorId=u.id; return clone(u);
    },
    async logout(){ actorId=null; },
    async getData(){ checkAdmin(); return snapshot(); },
    setOffline(value){ offline=Boolean(value); }, // test hook, not a UI control
    async saveDish(form,id){
      const actor=checkAdmin(); checkChainAdmin(actor); errorIf(validateDish(form,data.dishes,id),'Dữ liệu không hợp lệ. Vui lòng kiểm tra thông tin món.');
      const existing=data.dishes.find(d=>d.id===id && !d.isDeleted);
      if(id&&!existing) throw new AdminDemoError('Không tìm thấy món cần sửa.');
      const record={id:existing?.id||nextId(data.dishes,'M'),name:clean(form.name),category:clean(form.category),image:clean(form.image),price:Number(form.price),isDeleted:false};
      if(existing){
        if(existing.price!==record.price) data.priceHistory.unshift({id:nextId(data.priceHistory,'PH'),dishId:record.id,changedBy:actor.id,changedByUsername:actor.username,oldPrice:existing.price,newPrice:record.price,changedAt:new Date().toISOString()});
        data.dishes=data.dishes.map(d=>d.id===id?record:d);
      }else data.dishes.push(record);
      return snapshot();
    },
    async deleteDish(id){
      const actor=checkAdmin(); checkChainAdmin(actor); const d=data.dishes.find(d=>d.id===id&&!d.isDeleted);
      if(!d) throw new AdminDemoError('Không tìm thấy món ăn.');
      if(!dishCanDelete(id,data.activeOrders)) throw new AdminDemoError('Món ăn đang nằm trong đơn hàng hoạt động. Không thể xóa.');
      data.dishes=data.dishes.map(d=>d.id===id?{...d,isDeleted:true}:d); return snapshot();
    },
    async saveUser(form,id){
      const actor=checkAdmin();
      const existing=data.users.find(u=>u.id===id);
      if(id&&!existing) throw new AdminDemoError('Không tìm thấy tài khoản.');
      if(existing && !canManageAccount(actor,existing)) throw new AdminDemoError('Bạn không có quyền quản lý tài khoản này.');
      if(!canAssignRole(actor,form.role)) throw new AdminDemoError('Bạn không có quyền cấp vai trò này.');
      checkScope(actor,form.branchId||'');
      if(existing?.id===actor.id && (form.role!==actor.role || (form.branchId||'')!==(actor.branchId||'')))
        throw new AdminDemoError('Không thể tự thay đổi vai trò hoặc phạm vi quản trị.');
      errorIf(validateUser(form,data.users,data.branches,id),'Vui lòng kiểm tra thông tin tài khoản.');
      const record={id:existing?.id||nextId(data.users,'U'),username:clean(form.username),fullName:clean(form.fullName),role:form.role,branchId:form.branchId||'',status:existing?.status||'Active'};
      if(form.password) passwords.set(record.id,form.password);
      if(existing) data.users=data.users.map(u=>u.id===id?record:u); else data.users.push(record);
      return snapshot();
    },
    async toggleUser(id){
      const actor=checkAdmin(); const u=data.users.find(u=>u.id===id);
      if(!u) throw new AdminDemoError('Không tìm thấy tài khoản.');
      if(!canManageAccount(actor,u)) throw new AdminDemoError('Bạn không có quyền quản lý tài khoản này.');
      if(u.id===actor.id) throw new AdminDemoError('Không thể tự khóa tài khoản đang đăng nhập.');
      data.users=data.users.map(v=>v.id===id?{...v,status:v.status==='Active'?'Locked':'Active'}:v); return snapshot();
    },
    async saveBranch(form,id){
      const actor=checkAdmin();checkChainAdmin(actor); errorIf(validateBranch(form),'Vui lòng kiểm tra thông tin chi nhánh.');
      const existing=data.branches.find(b=>b.id===id);
      if(id&&!existing) throw new AdminDemoError('Không tìm thấy chi nhánh.');
      const record={id:existing?.id||nextId(data.branches,'CN'),name:clean(form.name),address:clean(form.address),phone:clean(form.phone),status:form.status};
      if(existing) data.branches=data.branches.map(b=>b.id===id?record:b); else data.branches.push(record);
      return snapshot();
    },
    async saveTable(form,id){
      const actor=checkAdmin();
      const existing=data.tables.find(t=>t.id===id);
      if(id&&!existing) throw new AdminDemoError('Không tìm thấy bàn.');
      const branchId=existing?.branchId||form.branchId;
      checkScope(actor,branchId);
      if(existing&&!tableInService(existing)) throw new AdminDemoError('Hãy kích hoạt lại bàn trước khi chỉnh sửa thông tin.');
      if(!data.branches.some(b=>b.id===branchId)) throw new AdminDemoError('Chi nhánh không tồn tại.');
      errorIf(validateTable({...form,branchId},data.tables,id),'Vui lòng kiểm tra mã bàn hoặc mã thiết bị.');
      const record={
        ...(existing||{id:nextId(data.tables,'T'),status:'Available',isInService:true,
          credentialStatus:'NotIssued',credentialRevision:0,credentialUpdatedAt:null,credentialUpdatedBy:null}),
        branchId,number:clean(form.number),deviceCode:clean(form.deviceCode),
      };
      if(existing) data.tables=data.tables.map(t=>t.id===id?record:t); else data.tables.push(record);
      return snapshot();
    },
    // Local lifecycle flow; no physical deletion or proposed backend endpoint.
    async retireTable(id){
      const actor=checkAdmin(),t=scopedTable(actor,id);
      if(!tableCanRetire(t,data.activeSessions,data.activeOrders))
        throw new AdminDemoError('Không thể ngừng sử dụng bàn đã ngừng hoặc còn phiên phục vụ/hóa đơn chưa hoàn tất.');
      const revoked=t.credentialStatus==='Issued'?credentialPatch(t,actor,'revoke'):{};
      return updateTable(id,{isInService:false,...revoked});
    },
    async reactivateTable(id){
      const actor=checkAdmin(),t=scopedTable(actor,id);
      if(!tableCanReactivate(t,data.activeSessions,data.activeOrders)) throw new AdminDemoError('Không thể kích hoạt lại bàn ở trạng thái hiện tại.');
      // A revoked credential never becomes issued just because the table is reactivated.
      return updateTable(id,{isInService:true});
    },
    async manageDeviceCredential(id,action){
      const actor=checkAdmin(),t=scopedTable(actor,id);
      if(!credentialActions(t).includes(action))
        throw new AdminDemoError('Không thể thực hiện thao tác credential ở trạng thái hiện tại.');
      // Emulate status/revision only. Real issue/revoke, hash storage and secure tablet provisioning belong to backend.
      return updateTable(id,credentialPatch(t,actor,action));
    },
  };
}

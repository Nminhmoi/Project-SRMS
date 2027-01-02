/** Business validation for the local UI demo. Production backend remains authoritative. */
export const ROLES = ['Admin', 'Chef', 'Cashier'];
// Boss is the display name for an Admin with no assigned branch, not a new API role.
export const isChainAdmin = actor => actor?.role === 'Admin' && !actor.branchId;
export const isBranchAdmin = actor => actor?.role === 'Admin' && Boolean(actor.branchId);
export const adminRoleLabel = user => user.role === 'Admin'
  ? (user.branchId ? 'Admin chi nhánh' : 'Boss — Admin toàn chuỗi')
  : ({Chef:'Chef — Đầu bếp',Cashier:'Cashier — Thu ngân'}[user.role] || user.role);
export function canManageAccount(actor, target) {
  return isChainAdmin(actor) || (isBranchAdmin(actor) && target?.branchId === actor.branchId && ['Chef','Cashier'].includes(target.role));
}
export function canAssignRole(actor, role) {
  return ROLES.includes(role) && (isChainAdmin(actor) || (isBranchAdmin(actor) && role !== 'Admin'));
}
export function adminNavigation(actor) {
  const common = [{id:'overview',label:'Tổng quan'}];
  if (isChainAdmin(actor)) return [...common,{id:'menu',label:'Danh mục món ăn'},{id:'users',label:'Tài khoản & phân quyền'},{id:'branches',label:'Chi nhánh & bàn ăn'}];
  if (isBranchAdmin(actor)) return [...common,{id:'users',label:'Nhân viên & phân quyền'},{id:'tables',label:'Bàn ăn'}];
  return [];
}
export const canAccessAdminPage = (actor, page) => adminNavigation(actor).some(n=>n.id===page) || (isChainAdmin(actor) && page==='tables');
export const ACCOUNT_STATUS = ['Active', 'Locked'];
export const BRANCH_STATUS = ['Active', 'Inactive'];
export const TABLE_STATUS = ['Available', 'Occupied'];
// Local Admin view-model only; lifecycle is separate from the shared occupancy enum.
export const tableInService = table => table.isInService !== false;
export const tableAvailable = table => tableInService(table) && table.status === 'Available';
export const tableOccupied = table => tableInService(table) && table.status === 'Occupied';
export const tableStatusLabel = table => !tableInService(table) ? 'Ngừng sử dụng' : table.status === 'Occupied' ? 'Đang phục vụ' : 'Bàn trống';
export const credentialStatusLabel = table => ({Issued:'Đã cấp',Revoked:'Đã thu hồi',NotIssued:'Chưa cấp'}[table.credentialStatus] || 'Chưa cấp');
export function credentialActions(table) {
  if (!tableInService(table)) return [];
  if (table.credentialStatus === 'Issued') return ['rotate','revoke'];
  return ['issue'];
}
export const credentialActionLabel = (table,action) => action === 'revoke' ? 'Thu hồi credential' : action === 'rotate' || table.credentialStatus === 'Revoked' ? 'Cấp lại credential' : 'Cấp credential';
export function tableSummary(tables) {
  return {total:tables.length, available:tables.filter(tableAvailable).length,
    occupied:tables.filter(tableOccupied).length, retired:tables.filter(t=>!tableInService(t)).length};
}
const norm = (value) => String(value ?? '').trim();
const comparable = (value) => norm(value).toLocaleLowerCase('vi-VN');
export const formatMoney = (amount) => new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
export const formatDate = (instant) => new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
}).format(new Date(instant));
export const fold = (value) => comparable(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
export const matchQuery = (query, ...values) => !fold(query) || values.some(v => fold(v).includes(fold(query)));
const required = (errors, key, value, max, label) => {
  if (!norm(value)) errors[key] = label + ' là bắt buộc.';
  else if (norm(value).length > max) errors[key] = label + ' không được vượt quá ' + max + ' ký tự.';
};
const unique = (records, id, field, value) => !records.some(r => r.id !== id && comparable(r[field]) === comparable(value));
export const validPrice = value => /^\d+$/.test(norm(value)) && Number.isSafeInteger(Number(value)) && Number(value) > 0 && Number(value) <= 999999999999999;
export function validateDish(form, dishes, id) {
  const errors = {};
  required(errors, 'name', form.name, 150, 'Tên món ăn');
  required(errors, 'category', form.category, 100, 'Danh mục');
  required(errors, 'image', form.image, 500, 'Hình ảnh');
  if (!validPrice(form.price)) errors.price = 'Giá bán phải là số nguyên VNĐ lớn hơn 0 (tối đa 15 chữ số).';
  if (!errors.name && !unique(dishes, id, 'name', form.name)) errors.name = 'Tên món ăn đã tồn tại.';
  return errors;
}
export function validateUser(form, users, branches, id) {
  const errors = {};
  required(errors,'fullName',form.fullName,100,'Họ tên');
  required(errors,'username',form.username,50,'Tên đăng nhập');
  if (!errors.username && !unique(users,id,'username',form.username)) errors.username = 'Tên đăng nhập đã tồn tại.';
  if (!id && !norm(form.password)) errors.password = 'Mật khẩu là bắt buộc.';
  if (!ROLES.includes(form.role)) errors.role = 'Chọn vai trò hợp lệ.';
  if (form.role !== 'Admin' && !form.branchId) errors.branchId = 'Chef/Cashier bắt buộc thuộc một chi nhánh.';
  else if (form.branchId && !branches.some(b => b.id === form.branchId)) errors.branchId = 'Chi nhánh không tồn tại.';
  return errors;
}
export function validateBranch(form) {
  const errors = {};
  required(errors,'name',form.name,150,'Tên chi nhánh');
  required(errors,'address',form.address,255,'Địa chỉ');
  if (norm(form.phone) && (!/^[+\d\s().-]+$/.test(norm(form.phone)) || norm(form.phone).length > 20)) errors.phone = 'Số điện thoại không đúng định dạng.';
  if (!BRANCH_STATUS.includes(form.status)) errors.status = 'Trạng thái chi nhánh không hợp lệ.';
  return errors;
}
export function validateTable(form, tables, id) {
  const errors = {};
  required(errors,'number',form.number,20,'Số hiệu bàn');
  required(errors,'deviceCode',form.deviceCode,50,'Mã thiết bị');
  if (!errors.number && tables.some(t => t.id !== id && t.branchId === form.branchId && comparable(t.number) === comparable(form.number))) errors.number = 'Mã bàn đã tồn tại trong chi nhánh.';
  if (!errors.deviceCode && !unique(tables,id,'deviceCode',form.deviceCode)) errors.deviceCode = 'Mã thiết bị đã được gán cho bàn khác.';
  return errors;
}
export function hasOpenTableSession(table, sessions, orders = []) {
  return table.status !== 'Available' ||
    sessions.some(s => s.tableId === table.id && s.status !== 'Closed') ||
    orders.some(o => o.tableId === table.id && o.sessionStatus !== 'Closed');
}
export function tableCanRetire(table, sessions, orders = []) {
  return tableInService(table) && !hasOpenTableSession(table,sessions,orders);
}
export function tableCanReactivate(table, sessions, orders = []) {
  return !tableInService(table) && !hasOpenTableSession(table,sessions,orders);
}
export function dishCanDelete(dishId, activeOrders) {
  return !activeOrders.some(o => o.sessionStatus !== 'Closed' && o.items.some(i => i.dishId === dishId));
}

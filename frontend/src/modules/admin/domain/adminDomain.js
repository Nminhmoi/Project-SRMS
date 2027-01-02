/** Business validation for the local UI demo. Production backend remains authoritative. */
export const ROLES = ['Admin', 'Chef', 'Cashier'];
export const ACCOUNT_STATUS = ['Active', 'Locked'];
export const BRANCH_STATUS = ['Active', 'Inactive'];
export const TABLE_STATUS = ['Available', 'Occupied'];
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
export function tableCanDelete(table, activeSessions) {
  return table.status !== 'Occupied' && !activeSessions.some(s => s.tableId === table.id && s.status !== 'Closed');
}
export function dishCanDelete(dishId, activeOrders) {
  return !activeOrders.some(o => o.sessionStatus !== 'Closed' && o.items.some(i => i.dishId === dishId));
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemoAdminService,createSeed,DEMO_LOGIN} from '../services/demoAdminService.js';
import {validateDish,validateUser,validateTable,tableCanRetire,tableCanReactivate,tableSummary,tableAvailable,credentialActions,credentialActionLabel,dishCanDelete,formatMoney,matchQuery,adminNavigation,canAccessAdminPage,adminRoleLabel,canManageAccount} from '../domain/adminDomain.js';

const loggedIn=async(initial)=>{
  const service=createDemoAdminService(initial);
  await service.login(DEMO_LOGIN);
  return service;
};

test('UC15 Admin login and no password exposure',async()=>{
  const service=createDemoAdminService();
  const user=await service.login(DEMO_LOGIN);
  assert.equal(user.role,'Admin');
  assert.ok(!('password' in user));
  assert.ok((await service.getData()).users.every(u=>!('password' in u)));
  await service.logout();
  await assert.rejects(()=>service.getData(),/Phiên quản trị/);
});

test('UC15 invalid login and locked account',async()=>{
  const service=createDemoAdminService();
  await assert.rejects(()=>service.login({username:'admin.q1',password:'wrong'}),/không chính xác/);
  await assert.rejects(()=>service.login({username:'chef.old',password:'demo123'}),/đã bị khóa/);
  await assert.rejects(()=>service.login({username:'chef.q1',password:'demo123'}),/không có quyền/);
});

test('UC15 connection error',async()=>{
  const s=createDemoAdminService();
  s.setOffline(true);
  await assert.rejects(()=>s.login(DEMO_LOGIN),/Không thể kết nối/);
});

test('UC12 add dish then filter by unaccented term',async()=>{
  const s=await loggedIn();
  const d=await s.saveDish({
    name:'Nước suối',
    category:'Đồ uống',
    price:'15000',
    image:'water.jpg'
  });
  assert.equal(d.dishes.length,7);
  assert.equal(d.dishes[6].price,15000);
  assert.ok(matchQuery('nuoc suoi',d.dishes[6].name));
  assert.equal(d.priceHistory.length,0);
});

test('UC12 duplicate names, invalid prices, missing image',()=>{
  const seed=createSeed();
  const form={
    name:'Thịt bò Mỹ',
    category:'Món nhúng',
    price:'0',
    image:''
  };
  assert.deepEqual(
    Object.keys(validateDish(form,seed.dishes)).sort(),
    ['image','name','price']
  );
  const d=seed.dishes[0];
  assert.deepEqual(validateDish(d,seed.dishes,d.id),{});
});

test('UC12 edits save price history and leave previous unitPrice unchanged',async()=>{
  const s=await loggedIn();
  let initial=await s.getData();
  let d=await s.saveDish({...initial.dishes[1],price:'125000'},'M002');

  assert.equal(d.dishes[1].price,125000);
  assert.equal(d.priceHistory.length,1);

  assert.deepEqual(
    [
      d.priceHistory[0].oldPrice,
      d.priceHistory[0].newPrice,
      d.priceHistory[0].changedBy
    ],
    [120000,125000,'U001']
  );

  assert.equal(d.activeOrders[0].items[1].unitPrice,120000);

  assert.equal(
    d.activeOrders[0].items.reduce(
      (v,i)=>v+i.unitPrice*i.quantity,0
    ),
    490000
  );

  d=await s.saveDish({
    ...d.dishes[1],
    name:'Thịt bò Mỹ đặc biệt'
  },'M002');

  assert.equal(d.priceHistory.length,1);
});

test('UC12 rejects both dishes already in DH005',async()=>{
  const s=await loggedIn();

  await assert.rejects(
    ()=>s.deleteDish('M001'),
    /đơn hàng hoạt động/
  );

  await assert.rejects(
    ()=>s.deleteDish('M002'),
    /đơn hàng hoạt động/
  );

  const d=await s.getData();
  assert.equal(d.dishes.filter(r=>r.isDeleted).length,0);
});

test('UC12 soft delete preserves record and name uniqueness',async()=>{
  const s=await loggedIn();
  const d=await s.deleteDish('M003');

  assert.equal(d.dishes.length,6);
  assert.equal(
    d.dishes.find(r=>r.id==='M003').isDeleted,
    true
  );

  await assert.rejects(
    ()=>s.saveDish({
      name:'Nấm kim châm',
      category:'Rau',
      price:10000,
      image:'img.jpg'
    }),
    /Dữ liệu không hợp lệ/
  );
});

test('UC13 create and edit valid Chef, role branch requirement',async()=>{
  const s=await loggedIn();

  const form={
    username:'chef.new',
    fullName:'Nhân viên mới',
    password:'local-demo',
    role:'Chef',
    branchId:'CN001'
  };

  let d=await s.saveUser(form);
  assert.equal(d.users.length,createSeed().users.length+1);

  const u=d.users.at(-1);
  assert.equal(u.branchId,'CN001');
  assert.ok(!('password' in u));

  d=await s.saveUser({
    ...u,
    password:'',
    role:'Cashier'
  },u.id);

  assert.equal(d.users.at(-1).role,'Cashier');

  assert.ok(
    validateUser(
      {...form,branchId:''},
      d.users,
      d.branches,
      u.id
    ).branchId
  );
});

test('UC13 duplicate username',async()=>{
  const s=await loggedIn();

  await assert.rejects(
    ()=>s.saveUser({
      username:'CHEF.Q1',
      fullName:'Mẫu',
      role:'Chef',
      branchId:'CN001',
      password:'demo123'
    }),
    e=>Boolean(e.fields.username)
  );
});

test('UC13 lock & unlock status updates',async()=>{
  const s=await loggedIn();

  let d=await s.toggleUser('U002');
  assert.equal(
    d.users.find(u=>u.id==='U002').status,
    'Locked'
  );

  d=await s.toggleUser('U004');
  assert.equal(
    d.users.find(u=>u.id==='U004').status,
    'Active'
  );
});

test('UC13 Admin without branch',async()=>{
  const s=await loggedIn();

  const d=await s.saveUser({
    username:'admin.new',
    fullName:'Admin mới',
    role:'Admin',
    branchId:'',
    password:'sample'
  });

  await s.logout();

  assert.equal(
    (await s.login({
      username:'admin.new',
      password:'sample'
    })).branchId,
    ''
  );

  assert.equal(
    (await s.getData()).users.length,
    d.users.length
  );
});

test('UC14 add and edit branch',async()=>{
  const s=await loggedIn();

  let d=await s.saveBranch({
    name:'Chi nhánh Cầu Giấy',
    address:'Cầu Giấy, Hà Nội',
    phone:'0900000001',
    status:'Active'
  });

  assert.equal(
    d.branches.length,
    createSeed().branches.length+1
  );

  const b=d.branches.at(-1);

  d=await s.saveBranch({
    ...b,
    address:'Địa chỉ mới',
    status:'Inactive'
  },b.id);

  assert.equal(
    d.branches.at(-1).status,
    'Inactive'
  );
});

test('UC14 add and edit table; available default',async()=>{
  const s=await loggedIn();

  let d=await s.saveTable({
    branchId:'CN001',
    number:'Bàn 09',
    deviceCode:'CN001-TAB-009'
  });

  const t=d.tables.at(-1);

  assert.equal(t.status,'Available');

  assert.equal(
    d.tables.length,
    createSeed().tables.length+1
  );

  d=await s.saveTable({
    ...t,
    number:'Bàn 10'
  },t.id);

  assert.equal(
    d.tables.at(-1).number,
    'Bàn 10'
  );
});

test('UC14 table numbers scoped to branch and device code globally unique',async()=>{
  const s=await loggedIn();
  let d=await s.getData();

  assert.ok(
    validateTable({
      number:'Bàn 01',
      deviceCode:'CN001-TAB-001',
      branchId:'CN001'
    },d.tables).number
  );

  d=await s.saveBranch({
    name:'CN khác',
    address:'Địa chỉ mẫu',
    status:'Active'
  });

  const branchId=d.branches.at(-1).id;

  await assert.rejects(
    ()=>s.saveTable({
      number:'Bàn 01',
      deviceCode:'CN001-TAB-001',
      branchId
    }),
    e=>Boolean(e.fields.deviceCode)
  );

  d=await s.saveTable({
    number:'Bàn 01',
    deviceCode:branchId+'-TAB-001',
    branchId
  });

  assert.equal(
    d.tables.at(-1).branchId,
    branchId
  );
});

test('UC14 occupied and PaymentPending tables blocked, available table can retire without deletion',async()=>{
  const s=await loggedIn();

  await assert.rejects(
    ()=>s.retireTable('T005'),
    /không thể ngừng sử dụng/i
  );

  const d=await s.retireTable('T001');
  assert.equal(d.tables.find(t=>t.id==='T001').isInService,false);

  assert.equal(
    d.tables.length,
    createSeed().tables.length
  );

  assert.equal(
    tableCanRetire(
      {id:'T001',status:'Available'},
      [{tableId:'T001',status:'PaymentPending'}]
    ),
    false
  );
});

test('Branch-scoped Admin cannot modify another branch',async()=>{
  const s=await loggedIn();

  await s.saveBranch({
    name:'CN khác',
    address:'Địa chỉ',
    status:'Active'
  });

  await s.saveUser({
    username:'admin.branch',
    fullName:'Admin chi nhánh',
    role:'Admin',
    branchId:'CN001',
    password:'sample'
  });

  await s.logout();

  await s.login({
    username:'admin.branch',
    password:'sample'
  });

  assert.equal(
    (await s.getData()).branches.length,
    1
  );

  await assert.rejects(
    ()=>s.saveTable({
      branchId:'CN002',
      number:'Bàn 09',
      deviceCode:'CN002-TAB-009'
    }),
    /không có quyền/
  );
});

test('No changes on save when connection fails',async()=>{
  const s=await loggedIn();

  s.setOffline(true);

  await assert.rejects(
    ()=>s.saveDish({
      name:'Mới',
      category:'Món',
      price:'15000',
      image:'img.jpg'
    }),
    /Không thể kết nối/
  );

  s.setOffline(false);

  assert.equal(
    (await s.getData()).dishes.length,
    6
  );
});

test('format money and basic matching',()=>{
  assert.equal(
    formatMoney(490000),
    '490.000đ'
  );

  assert.ok(matchQuery('ban 05','Bàn 05'));

  assert.equal(
    dishCanDelete('M001',createSeed().activeOrders),
    false
  );
});
const branchLogin=(s,username)=>s.login({username,password:DEMO_LOGIN.password});
test('V2 seeded Boss and each branch Admin get the intended scope and navigation',async()=>{
  const s=await loggedIn();
  let d=await s.getData();
  assert.equal(d.branches.length,3);
  assert.equal(d.tables.length,24);
  assert.equal(d.users.filter(u=>u.role==='Admin'&&!u.branchId).length,1);
  assert.equal(d.users.filter(u=>u.role==='Admin'&&u.branchId).length,3);
  assert.deepEqual(adminNavigation(d.users[0]).map(n=>n.id),['overview','menu','users','branches']);
  for(const [name,id] of [['admin.thanhtri','CN001'],['admin.haibatrung','CN002'],['admin.tanmai','CN003']]){
    await s.logout();
    const actor=await branchLogin(s,name);
    d=await s.getData();
    assert.equal(actor.branchId,id);
    assert.equal(adminRoleLabel(actor),'Admin chi nhánh');
    assert.deepEqual(d.branches.map(b=>b.id),[id]);
    assert.equal(d.tables.length,8);
    assert.ok(d.tables.every(t=>t.branchId===id));
    assert.ok(d.users.every(u=>u.branchId===id));
    assert.ok(d.users.some(u=>u.id===actor.id));
    assert.ok(d.users.filter(u=>u.role==='Admin').every(u=>u.id===actor.id));
    assert.ok(d.users.every(u=>!('password' in u)));
    assert.equal(d.dishes.length,0);
    assert.equal(d.priceHistory.length,0);
    assert.equal(d.activeOrders.length,id==='CN001'?1:0);
    assert.deepEqual(adminNavigation(actor).map(n=>n.id),['overview','users','tables']);
    assert.equal(canAccessAdminPage(actor,'menu'),false);
    assert.equal(canAccessAdminPage(actor,'branches'),false);
    assert.equal(canManageAccount(actor,actor),false);
  }
});
test('V2 branch Admin can manage own Chef/Cashier but not users of another branch',async()=>{
  const s=createDemoAdminService();
  await branchLogin(s,'admin.haibatrung');
  const form={username:'cashier.hbt.new',fullName:'Thu ngân mới',role:'Cashier',branchId:'CN002',password:'local-test'};
  let d=await s.saveUser(form);
  const created=d.users.find(u=>u.username===form.username);
  assert.equal(created.branchId,'CN002');
  d=await s.saveUser({...created,role:'Chef',password:''},created.id);
  assert.equal(d.users.find(u=>u.id===created.id).role,'Chef');
  d=await s.toggleUser(created.id);
  assert.equal(d.users.find(u=>u.id===created.id).status,'Locked');
  d=await s.toggleUser(created.id);
  assert.equal(d.users.find(u=>u.id===created.id).status,'Active');
  await assert.rejects(()=>s.saveUser({...form,username:'chef.outside',branchId:'CN003'}),/không có quyền/);
  await assert.rejects(()=>s.saveUser({...created,branchId:'CN001'},created.id),/không có quyền/);
  await assert.rejects(()=>s.toggleUser('U002'),/không có quyền/);
  await assert.rejects(()=>s.saveUser({...form,username:'outside',branchId:'CN002'},'U002'),/không có quyền/);
});
test('V2 branch Admin cannot create Admin, promote staff, or edit/lock any Admin',async()=>{
  const s=await loggedIn();
  const peerForm={username:'admin.peer',fullName:'Admin cùng chi nhánh',role:'Admin',branchId:'CN001',password:'local-test'};
  let d=await s.saveUser(peerForm);
  const peer=d.users.find(u=>u.username===peerForm.username);
  await s.logout();
  const actor=await branchLogin(s,'admin.thanhtri');
  const staff=(await s.getData()).users.find(u=>u.id==='U002');
  for(const branchId of ['','CN001','CN002']){
    await assert.rejects(()=>s.saveUser({...peerForm,username:'admin.unauthorized',branchId}),/không có quyền/);
  }
  await assert.rejects(()=>s.saveUser({...staff,role:'Admin'},staff.id),/không có quyền/);
  await assert.rejects(()=>s.saveUser({...peer,role:'Chef'},peer.id),/không có quyền/);
  await assert.rejects(()=>s.saveUser({...actor,fullName:'Tên khác'},actor.id),/không có quyền/);
  for(const id of [actor.id,peer.id,'U001','U006']){
    await assert.rejects(()=>s.toggleUser(id),/không có quyền/);
  }
  d=await s.getData();
  assert.ok(!d.users.some(u=>u.id===peer.id));
  await s.logout();
  await s.login(DEMO_LOGIN);
  d=await s.getData();
  assert.equal(d.users.find(u=>u.id===staff.id).role,'Chef');
  assert.equal(d.users.find(u=>u.id===peer.id).status,'Active');
  assert.ok(!d.users.some(u=>u.username==='admin.unauthorized'));
});
test('V2 branch Admin can manage own tables; global menu, branches and other tables are protected',async()=>{
  const s=createDemoAdminService();
  await branchLogin(s,'admin.thanhtri');
  const seed=createSeed();
  await assert.rejects(()=>s.saveDish({...seed.dishes[0],price:260000},'M001'),/không có quyền/);
  await assert.rejects(()=>s.deleteDish('M003'),/không có quyền/);
  await assert.rejects(()=>s.saveBranch({...seed.branches[0],name:'Tên khác'},'CN001'),/không có quyền/);
  await assert.rejects(()=>s.saveBranch({name:'CN khác',address:'Hà Nội',status:'Active'}),/không có quyền/);
  await assert.rejects(()=>s.saveTable({...seed.tables[8],number:'Bàn 99'},'T009'),/không có quyền/);
  await assert.rejects(()=>s.retireTable('T009'),/không có quyền/);
  await assert.rejects(()=>s.retireTable('T005'),/không thể ngừng sử dụng/i);
  let d=await s.saveTable({branchId:'CN001',number:'Bàn 09',deviceCode:'CN001-TAB-009'});
  const added=d.tables.find(t=>t.number==='Bàn 09');
  assert.equal(added.branchId,'CN001');
  d=await s.saveTable({...added,number:'Bàn 10'},added.id);
  assert.equal(d.tables.find(t=>t.id===added.id).number,'Bàn 10');
  d=await s.retireTable(added.id);
  assert.equal(d.tables.length,9);
  assert.equal(d.tables.find(t=>t.id===added.id).isInService,false);
  assert.equal(tableSummary(d.tables).retired,1);
});
test('V2 Boss creates, reassigns, locks and unlocks branch Admin; cannot change own scope or lock self',async()=>{
  const s=await loggedIn();
  let d=await s.saveUser({username:'admin.newbranch',fullName:'Quản trị mới',role:'Admin',branchId:'CN002',password:'local-test'});
  const created=d.users.find(u=>u.username==='admin.newbranch');
  d=await s.saveUser({...created,branchId:'CN003',password:''},created.id);
  assert.equal(d.users.find(u=>u.id===created.id).branchId,'CN003');
  await s.toggleUser(created.id);
  const boss=d.users.find(u=>u.id==='U001');
  await assert.rejects(()=>s.toggleUser(boss.id),/Không thể tự khóa/);
  await assert.rejects(()=>s.saveUser({...boss,branchId:'CN001'},boss.id),/Không thể tự thay đổi/);
  await assert.rejects(()=>s.saveUser({...boss,role:'Chef',branchId:'CN001'},boss.id),/Không thể tự thay đổi/);
  await s.logout();
  await assert.rejects(()=>s.login({username:created.username,password:'local-test'}),/đã bị khóa/);
  await s.login(DEMO_LOGIN);
  await s.toggleUser(created.id);
  await s.logout();
  const account=await s.login({username:created.username,password:'local-test'});
  assert.equal(account.branchId,'CN003');
  assert.deepEqual((await s.getData()).branches.map(b=>b.id),['CN003']);
});
test('V2 failed login does not preserve a previous privileged session',async()=>{
  const s=await loggedIn();
  await assert.rejects(()=>s.login({...DEMO_LOGIN,password:'wrong'}),/không chính xác/);
  await assert.rejects(()=>s.getData(),/Phiên quản trị/);
});

test('V3 retirement preserves historical links, original identity and unique identifiers',async()=>{
  const seed=createSeed();
  seed.activeSessions.push({id:'SS001',tableId:'T001',status:'Closed',closeReason:'Paid'});
  seed.activeOrders.push({id:'DH001',tableId:'T001',sessionStatus:'Closed',items:[{dishId:'M001',quantity:1,unitPrice:250000,status:'Done'}]});
  const s=await loggedIn(seed);
  let d=await s.retireTable('T001');
  const table=d.tables.find(t=>t.id==='T001');
  assert.equal(table.id,seed.tables[0].id);
  assert.equal(table.deviceCode,seed.tables[0].deviceCode);
  assert.equal(table.status,'Available');
  assert.equal(table.isInService,false);
  assert.deepEqual(d.activeSessions,seed.activeSessions);
  assert.deepEqual(d.activeOrders,seed.activeOrders);
  assert.equal(d.tables.length,24);
  assert.ok(d.activeSessions.every(x=>d.tables.some(t=>t.id===x.tableId)));
  assert.ok(d.activeOrders.every(x=>d.tables.some(t=>t.id===x.tableId)));
  assert.equal(tableAvailable(table),false);
  assert.deepEqual(tableSummary(d.tables),{total:24,available:22,occupied:1,retired:1});
  await assert.rejects(()=>s.saveTable({branchId:'CN001',number:'Bàn 01',deviceCode:'CN001-TAB-099'}),e=>Boolean(e.fields.number));
  await assert.rejects(()=>s.saveTable({branchId:'CN002',number:'Bàn 09',deviceCode:table.deviceCode}),e=>Boolean(e.fields.deviceCode));
  await assert.rejects(()=>s.saveTable({...table,number:'Bàn 11'},table.id),/kích hoạt lại/);
  d=await s.saveTable({branchId:'CN001',number:'Bàn 09',deviceCode:'CN001-TAB-009'});
  assert.equal(d.tables.at(-1).id,'T025');
  assert.equal(d.tables.at(-1).credentialStatus,'NotIssued');
  assert.equal(typeof s.deleteTable,'undefined');
});
test('V3 retirement blocked by any open session or open order, even stale available status',async()=>{
  for(const state of ['Active','PaymentPending']){
    const seed=createSeed();
    seed.activeSessions.push({id:'SS001',tableId:'T001',status:state});
    const s=await loggedIn(seed);
    const before=await s.getData();
    await assert.rejects(()=>s.retireTable('T001'),/không thể ngừng sử dụng/i);
    assert.deepEqual(await s.getData(),before);
  }
  const seed=createSeed();
  seed.activeOrders.push({id:'DH001',tableId:'T001',sessionStatus:'PaymentPending',items:[]});
  const s=await loggedIn(seed);
  const before=await s.getData();
  await assert.rejects(()=>s.retireTable('T001'),/không thể ngừng sử dụng/i);
  assert.deepEqual(await s.getData(),before);
});
test('V3 retired table revokes issued credential, reactivation preserves identity but never restores it',async()=>{
  const s=await loggedIn();
  let d=await s.retireTable('T001');
  let t=d.tables.find(t=>t.id==='T001');
  assert.equal(t.credentialStatus,'Revoked');
  assert.equal(t.credentialRevision,1);
  assert.equal(t.credentialUpdatedBy,'U001');
  assert.deepEqual(credentialActions(t),[]);
  assert.equal(tableCanReactivate(t,d.activeSessions,d.activeOrders),true);
  await assert.rejects(()=>s.retireTable(t.id),/không thể ngừng/i);
  await assert.rejects(()=>s.manageDeviceCredential(t.id,'issue'),/không thể thực hiện/i);
  d=await s.reactivateTable(t.id);
  t=d.tables.find(t=>t.id==='T001');
  assert.equal(t.isInService,true);
  assert.equal(t.credentialStatus,'Revoked');
  assert.equal(t.credentialRevision,1);
  assert.equal(t.deviceCode,'CN001-TAB-001');
  assert.equal(tableAvailable(t),true);
  assert.deepEqual(credentialActions(t),['issue']);
  assert.equal(credentialActionLabel(t,'issue'),'Cấp lại credential');
  await assert.rejects(()=>s.reactivateTable(t.id),/không thể kích hoạt/i);
  d=await s.manageDeviceCredential(t.id,'issue');
  assert.equal(d.tables.find(t=>t.id==='T001').credentialRevision,2);
  assert.equal(d.tables.find(t=>t.id==='T001').credentialStatus,'Issued');
});
test('V3 credential issue, rotate, revoke and reissue are separate from public device code and session data',async()=>{
  const s=await loggedIn();
  let d=await s.getData();
  const original=d.tables.find(t=>t.id==='T002');
  const sessions=structuredClone(d.activeSessions),orders=structuredClone(d.activeOrders);
  assert.deepEqual(credentialActions(original),['issue']);
  await assert.rejects(()=>s.manageDeviceCredential(original.id,'rotate'),/không thể thực hiện/i);
  await assert.rejects(()=>s.manageDeviceCredential(original.id,'revoke'),/không thể thực hiện/i);
  d=await s.manageDeviceCredential(original.id,'issue');
  let t=d.tables.find(t=>t.id===original.id);
  assert.equal(t.credentialRevision,1);
  assert.equal(t.credentialStatus,'Issued');
  assert.equal(t.credentialUpdatedBy,'U001');
  assert.ok(Number.isFinite(Date.parse(t.credentialUpdatedAt)));
  assert.deepEqual(credentialActions(t),['rotate','revoke']);
  await assert.rejects(()=>s.manageDeviceCredential(t.id,'issue'),/không thể thực hiện/i);
  d=await s.manageDeviceCredential(t.id,'rotate');
  t=d.tables.find(t=>t.id===original.id);
  assert.equal(t.credentialRevision,2);
  assert.equal(t.credentialStatus,'Issued');
  d=await s.manageDeviceCredential(t.id,'revoke');
  t=d.tables.find(t=>t.id===original.id);
  assert.equal(t.credentialStatus,'Revoked');
  assert.equal(t.credentialRevision,2);
  await assert.rejects(()=>s.manageDeviceCredential(t.id,'revoke'),/không thể thực hiện/i);
  d=await s.manageDeviceCredential(t.id,'issue');
  t=d.tables.find(t=>t.id===original.id);
  assert.equal(t.credentialRevision,3);
  assert.equal(t.credentialStatus,'Issued');
  assert.equal(t.status,original.status);
  assert.equal(t.deviceCode,original.deviceCode);
  assert.deepEqual(d.activeSessions,sessions);
  assert.deepEqual(d.activeOrders,orders);
  // Revocation on an occupied table does not close an existing session or alter its orders.
  d=await s.manageDeviceCredential('T005','revoke');
  assert.equal(d.tables.find(t=>t.id==='T005').status,'Occupied');
  assert.deepEqual(d.activeSessions,sessions);
  assert.deepEqual(d.activeOrders,orders);
});
test('V3 editing public code cannot inject credentials or bypass workflow',async()=>{
  const seed=createSeed();
  seed.tables[0].tableDeviceToken='synthetic-private-token';
  seed.tables[0].credentialHash='synthetic-private-hash';
  const s=await loggedIn(seed);
  const d=await s.getData();
  const table=d.tables.find(t=>t.id==='T001');
  assert.ok(!('tableDeviceToken' in table));
  assert.ok(!('credentialHash' in table));
  assert.ok(!JSON.stringify(d).includes('synthetic-private'));
  const updated=await s.saveTable({...table,deviceCode:'CN001-TAB-A01',credentialStatus:'Revoked',
    credentialRevision:99,isInService:false,tableDeviceToken:'forged',credentialHash:'forged'},table.id);
  const t=updated.tables.find(t=>t.id===table.id);
  assert.equal(t.deviceCode,'CN001-TAB-A01');
  assert.equal(t.credentialStatus,'Issued');
  assert.equal(t.credentialRevision,1);
  assert.equal(t.isInService,true);
  assert.ok(!('tableDeviceToken' in t));
  assert.ok(!('credentialHash' in t));
});
test('V3 lifecycle and credential operations enforce branch scope and active admin session',async()=>{
  const s=await loggedIn();
  await s.retireTable('T009');
  await s.logout();
  await branchLogin(s,'admin.thanhtri');
  const before=await s.getData();
  await assert.rejects(()=>s.retireTable('T010'),/không có quyền/);
  await assert.rejects(()=>s.reactivateTable('T009'),/không có quyền/);
  for(const action of ['issue','rotate','revoke']){
    await assert.rejects(()=>s.manageDeviceCredential('T010',action),/không có quyền/);
  }
  assert.deepEqual(await s.getData(),before);
  const d=await s.manageDeviceCredential('T002','issue');
  assert.equal(d.tables.find(t=>t.id==='T002').credentialUpdatedBy,'U005');
  assert.ok(d.tables.every(t=>t.branchId==='CN001'));
  await s.retireTable('T002');
  await s.reactivateTable('T002');
  await s.logout();
  await assert.rejects(()=>s.retireTable('T003'),/Phiên quản trị/);
  await assert.rejects(()=>s.reactivateTable('T003'),/Phiên quản trị/);
  await assert.rejects(()=>s.manageDeviceCredential('T003','issue'),/Phiên quản trị/);
});
test('V3 offline lifecycle or credential changes leave data untouched',async()=>{
  const s=await loggedIn();
  await s.retireTable('T003');
  const before=await s.getData();
  s.setOffline(true);
  await assert.rejects(()=>s.retireTable('T002'),/Không thể kết nối/);
  await assert.rejects(()=>s.reactivateTable('T003'),/Không thể kết nối/);
  await assert.rejects(()=>s.manageDeviceCredential('T001','rotate'),/Không thể kết nối/);
  s.setOffline(false);
  assert.deepEqual(await s.getData(),before);
});

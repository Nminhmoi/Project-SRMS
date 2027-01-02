import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemoAdminService,createSeed,DEMO_LOGIN} from '../services/demoAdminService.js';
import {validateDish,validateUser,validateTable,tableCanDelete,dishCanDelete,formatMoney,matchQuery} from '../domain/adminDomain.js';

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
  assert.equal(d.users.length,5);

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

test('UC14 occupied and PaymentPending tables blocked, available table can delete',async()=>{
  const s=await loggedIn();

  await assert.rejects(
    ()=>s.deleteTable('T005'),
    /không thể xóa/i
  );

  const d=await s.deleteTable('T001');

  assert.equal(
    d.tables.length,
    createSeed().tables.length-1
  );

  assert.equal(
    tableCanDelete(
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
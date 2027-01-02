import {STATUS,MENU_STATUS,canTransition,orderStatus,dateKey} from '../domain/kitchenDomain.js';

// Demo-only fixtures. Real Chef authentication, persistence and STOMP are backend responsibilities.
export const DEMO_BRANCH=Object.freeze({id:'CN001',name:'Chi nhánh Quận 1'});
const clone=value=>structuredClone(value);
const sampleInstant=(date,hhmm)=>new Date(date+'T'+hhmm+':00+07:00').toISOString();
export function createKitchenSeed(day=dateKey(new Date())) {
  const t=time=>sampleInstant(day,time);
  const make=(orderId,orderCode,tableId,tableLabel,time,items,sessionStatus='Active')=>({orderId,orderCode,tableId,tableLabel,branchId:DEMO_BRANCH.id,sessionId:'SS'+orderCode.slice(2),orderTime:t(time),sessionStatus,items:items.map(i=>({...i,orderTime:t(i.time||time),readyTime:i.ready?t(i.ready):null,cancelledAt:i.cancelled?t(i.cancelled):null}))});
  return {
    account:{id:'CHEF001',username:'chef.q1',fullName:'Hoàng Khánh Nguyên',role:'Chef',branchId:DEMO_BRANCH.id,status:'Active'},
    branch:DEMO_BRANCH,menuDate:day,now:t('19:24'),
    orders:[
      make(5,'DH005',5,'Bàn 05','19:15',[
        {orderDetailId:51,dishId:101,dishName:'Lẩu Thái Tomyum',quantity:1,status:STATUS.Preparing,time:'19:15'},
        {orderDetailId:52,dishId:205,dishName:'Thịt bò Mỹ',quantity:2,status:STATUS.Done,time:'19:16',ready:'19:22'}
      ]),
      make(4,'DH004',3,'Bàn 03','19:04',[
        {orderDetailId:41,dishId:308,dishName:'Nấm kim châm',quantity:2,status:STATUS.Preparing},
        {orderDetailId:42,dishId:410,dishName:'Mì trứng',quantity:1,status:STATUS.Preparing}
      ]),
      make(6,'DH006',8,'Bàn 08','19:21',[
        {orderDetailId:61,dishId:506,dishName:'Đậu hũ non',quantity:3,status:STATUS.Preparing}
      ],'PaymentPending'),
      make(3,'DH003',2,'Bàn 02','19:02',[
        {orderDetailId:31,dishId:607,dishName:'Rau cải',quantity:1,status:STATUS.Done,ready:'19:11'},
        {orderDetailId:32,dishId:308,dishName:'Nấm kim châm',quantity:1,status:STATUS.Cancelled,cancelled:'19:10'}
      ])
    ],
    menu:[
      {dishId:101,dishName:'Lẩu Thái Tomyum',category:'Lẩu',status:MENU_STATUS.Available,image:'/assets/dish-lau-thai-tomyum.png'},
      {dishId:205,dishName:'Thịt bò Mỹ',category:'Món nhúng',status:MENU_STATUS.Available,image:'/assets/dish-thit-bo-my.png'},
      {dishId:308,dishName:'Nấm kim châm',category:'Rau & nấm',status:MENU_STATUS.Available},
      {dishId:410,dishName:'Mì trứng',category:'Món kèm',status:MENU_STATUS.Available},
      {dishId:506,dishName:'Đậu hũ non',category:'Món kèm',status:MENU_STATUS.Available},
      {dishId:607,dishName:'Rau cải',category:'Rau & nấm',status:MENU_STATUS.Unavailable},
    ].map(item=>({...item,branchId:DEMO_BRANCH.id,menuDate:day})),
  };
}

export function createDemoKitchenService(initial=createKitchenSeed(),{clock=Date.now}={}){
  let state=clone(initial), offline=false;
  const listeners=new Set(), seenEvents=new Set();
  const started=clock(), anchor=new Date(state.now).getTime();
  const now=()=>new Date(anchor+Math.max(0,clock()-started)).toISOString();
  const snapshot=()=>clone({...state,now:now(),orders:state.orders.filter(o=>o.branchId===state.account.branchId).map(o=>({...o,status:orderStatus(o.items)})),menu:state.menu.filter(m=>m.branchId===state.account.branchId&&m.menuDate===state.menuDate)});
  const notify=()=>{if(!offline){const data=snapshot();for(const listener of listeners) listener(data);}};
  const assertChef=()=>{if(offline)throw new Error('Mất kết nối. Vui lòng thử lại.');if(state.account.role!=='Chef'||state.account.status!=='Active'||!state.account.branchId||state.account.branchId!==state.branch.id)throw new Error('Phiên đầu bếp không hợp lệ.');};
  const findItem=id=>{const order=state.orders.find(o=>o.branchId===state.account.branchId&&o.items.some(i=>i.orderDetailId===id));if(!order)throw new Error('Không tìm thấy món tại chi nhánh này.');return {order,item:order.items.find(i=>i.orderDetailId===id)};};
  const service={
    isDemo:true,
    async getSnapshot(){assertChef();return snapshot();},
    subscribe(listener){listeners.add(listener);return ()=>listeners.delete(listener);},
    async setItemStatus({orderDetailId,status}){
      assertChef();const {item}=findItem(orderDetailId);
      if(!canTransition(item.status,status))throw new Error('Món đã hoàn tất hoặc đã hủy, không thể thay đổi trạng thái.');
      item.status=status;
      if(status===STATUS.Done)item.readyTime=now();
      if(status===STATUS.Cancelled)item.cancelledAt=now();
      notify();return snapshot();
    },
    async setAvailability({dishId,status}){
      assertChef();if(!Object.values(MENU_STATUS).includes(status))throw new Error('Trạng thái phục vụ không hợp lệ.');
      const item=state.menu.find(m=>m.dishId===dishId&&m.branchId===state.account.branchId&&m.menuDate===state.menuDate);
      if(!item)throw new Error('Món không thuộc thực đơn ngày của chi nhánh.');
      item.status=status;
      // Existing orders are unchanged. Backend only rejects future orders for unavailable dishes.
      notify();return snapshot();
    },
    // Simulate receiving exactly the already-agreed OrderCreated payload, from the server only.
    // The authenticated branch and presentation table label come from the demo's local context.
    async acceptOrderCreated(event,{branchId=state.account.branchId,tableLabel}={}){
      assertChef();
      if(branchId!==state.account.branchId)throw new Error('Sự kiện không thuộc chi nhánh.');
      if(event?.eventType!=='OrderCreated'||!event.eventId||!event.orderId||!event.tableId||!event.sessionId||!Number.isFinite(Date.parse(event.orderTime))||!event.items?.length||event.items.some(i=>!i.orderDetailId||!i.dishName||!Number.isInteger(i.quantity)||i.quantity<1||i.status!==STATUS.Preparing)||new Set(event.items.map(i=>i.orderDetailId)).size!==event.items.length)throw new Error('Sự kiện đơn không hợp lệ.');
      if(seenEvents.has(event.eventId)||state.orders.some(o=>o.orderId===event.orderId))return snapshot();
      if(event.items.some(i=>state.orders.some(o=>o.items.some(v=>v.orderDetailId===i.orderDetailId))))throw new Error('Trùng mã chi tiết món.');
      const order={orderId:event.orderId,orderCode:'DH'+String(event.orderId).padStart(3,'0'),sessionId:event.sessionId,tableId:event.tableId,tableLabel:tableLabel||'Bàn '+String(event.tableId).padStart(2,'0'),branchId,orderTime:event.orderTime,sessionStatus:'Active',items:event.items.map(i=>({orderDetailId:i.orderDetailId,dishId:i.dishId,dishName:i.dishName,quantity:i.quantity,status:STATUS.Preparing,orderTime:event.orderTime,readyTime:null,cancelledAt:null}))};
      seenEvents.add(event.eventId);state.orders.push(order);notify();return snapshot();
    },
    async simulateIncomingOrder(){
      assertChef();
      const dish=state.menu.find(m=>m.branchId===state.account.branchId&&m.menuDate===state.menuDate&&m.status===MENU_STATUS.Available);
      if(!dish)throw new Error('Không còn món đang phục vụ để mô phỏng đơn mới.');
      const orderId=Math.max(6,...state.orders.map(o=>o.orderId))+1;
      const orderDetailId=Math.max(62,...state.orders.flatMap(o=>o.items.map(i=>i.orderDetailId)))+1;
      return service.acceptOrderCreated({eventId:'demo-'+orderId,eventType:'OrderCreated',orderId,tableId:10,sessionId:100+orderId,orderTime:now(),items:[{orderDetailId,dishId:dish.dishId,dishName:dish.dishName,quantity:1,status:STATUS.Preparing}]},{tableLabel:'Bàn 10'});
    },
    setOffline(value){offline=Boolean(value);}, // test hook
  };
  return service;
}

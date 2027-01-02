import React, {useState} from 'react';
import { Button, DishImage, Empty, PageHeading, Stats } from '../components/ui.jsx';
import { formatMoney, matchQuery } from '../domain/adminDomain.js';
export default function DishesPage({data,onEdit,onDelete,onHistory}){
  const [query,setQuery]=useState(''),[category,setCategory]=useState('');
  const dishes=data.dishes.filter(d=>!d.isDeleted);
  const categories=[...new Set(dishes.map(d=>d.category))];
  const filtered=dishes.filter(d=>(!category||d.category===category)&&matchQuery(query,d.id,d.name,d.category));
  const latestChange = data.priceHistory[0];
  const latestDish = data.dishes.find(d => d.id === latestChange?.dishId);
  return <>
    <PageHeading title="Danh mục món ăn tổng" description="Quản lý món ăn và giá niêm yết chuẩn của toàn chuỗi." action={<Button kind="primary" onClick={()=>onEdit('dish')}>+ Thêm món mới</Button>}/>
    <Stats items={[{label:'Danh mục món ăn',value:dishes.length,detail:'Món đang có trong hệ thống'},{label:'Danh mục',value:categories.length,detail:'Nhóm món ăn'},{label:'Cập nhật giá gần nhất',value:latestChange?formatMoney(latestChange.newPrice):'—',detail:latestChange?(latestDish?.name||latestChange.dishId):'Chưa có thay đổi giá'}]}/>
    <div className="sa-filters">
      <input className="sa-search" aria-label="Tìm kiếm tên món ăn" placeholder="Tìm kiếm tên món ăn..." value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="Lọc theo danh mục" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Tất cả danh mục</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
      <Button className="sa-filter-right" onClick={onHistory}>Lịch sử thay đổi giá</Button>
    </div>
    <section className="sa-table-card"><div className="sa-table-scroll"><table className="sa-data-table">
      <thead><tr><th>Mã món</th><th>Tên món</th><th>Danh mục</th><th>Hình ảnh</th><th>Giá niêm yết</th><th>Thao tác</th></tr></thead>
      <tbody>{filtered.map(d=><tr key={d.id}><td>{d.id}</td><td className="sa-strong">{d.name}</td><td>{d.category}</td><td><DishImage src={d.image} name={d.name}/></td><td>{formatMoney(d.price)}</td><td><div className="sa-actions"><Button onClick={()=>onEdit('dish',d)} aria-label={'Sửa '+d.name}>Sửa</Button><Button kind="soft" onClick={()=>onDelete('dish',d)} aria-label={'Xóa '+d.name}>Xóa</Button></div></td></tr>)}</tbody>
    </table>{!filtered.length&&<Empty/>}</div><footer className="sa-table-footer">Hiển thị {filtered.length} / {dishes.length} bản ghi</footer></section>
  </>;
}

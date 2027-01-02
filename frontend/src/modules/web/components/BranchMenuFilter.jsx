export default function BranchMenuFilter({
  branches,
  selectedBranchId,
  onBranchChange,
  categories,
  selectedCategory,
  onCategoryChange,
}) {
  return (
    <section className="web-filter-panel" aria-label="Bộ lọc thực đơn">
      <label className="web-filter-field">
        <span>Chi nhánh</span>
        <select value={selectedBranchId} onChange={(event) => onBranchChange(event.target.value)}>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>{branch.name}</option>
          ))}
        </select>
      </label>
      <label className="web-filter-field">
        <span>Danh mục món</span>
        <select value={selectedCategory} onChange={(event) => onCategoryChange(event.target.value)}>
          {categories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>
    </section>
  );
}

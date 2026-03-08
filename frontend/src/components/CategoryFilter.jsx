const CategoryFilter = ({ categories, selected, onSelect }) => {
  return (
    <div className="category-filter">
      <h3 className="filter-title">Categories</h3>
      <ul className="filter-list">
        <li>
          <button
            className={`filter-btn ${!selected ? 'active' : ''}`}
            onClick={() => onSelect(null)}
          >
            All Products
          </button>
        </li>
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              className={`filter-btn ${selected === cat.slug ? 'active' : ''}`}
              onClick={() => onSelect(cat.slug)}
            >
              {cat.name}
              <span className="filter-count">{cat.product_count}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CategoryFilter;

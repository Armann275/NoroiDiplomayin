import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import ProductGrid from '../components/ProductGrid';
import CategoryFilter from '../components/CategoryFilter';
import SearchBar from '../components/SearchBar';
import { useProducts } from '../hooks/useProducts';

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(1);

  const category = searchParams.get('category') || '';

  const { products, pagination, loading } = useProducts({
    ...(category ? { category } : {}),
    ...(search ? { search } : {}),
    sort,
    page,
    limit: 9,
  });

  useEffect(() => {
    api.get('/api/categories').then((res) => setCategories(res.data));
  }, []);

  const handleCategorySelect = (slug) => {
    const params = {};
    if (slug) params.category = slug;
    if (search) params.search = search;
    if (sort !== 'newest') params.sort = sort;
    setSearchParams(params);
    setPage(1);
  };

  const handleSearch = (val) => {
    setSearch(val);
    const params = {};
    if (category) params.category = category;
    if (val) params.search = val;
    if (sort !== 'newest') params.sort = sort;
    setSearchParams(params);
    setPage(1);
  };

  const handleSort = (val) => {
    setSort(val);
    setPage(1);
  };

  return (
    <div className="shop-page container">
      <div className="shop-header">
        <h1 className="page-title">Our Collection</h1>
        <p className="page-subtitle">Handcrafted 925 sterling silver jewelry</p>
      </div>

      <div className="shop-layout">
        {/* Sidebar */}
        <aside className="shop-sidebar">
          <CategoryFilter
            categories={categories}
            selected={category}
            onSelect={handleCategorySelect}
          />
        </aside>

        {/* Main */}
        <main className="shop-main">
          <div className="shop-toolbar">
            <SearchBar value={search} onChange={handleSearch} />
            <select
              className="sort-select"
              value={sort}
              onChange={(e) => handleSort(e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {pagination && (
            <p className="results-count">{pagination.total} product{pagination.total !== 1 ? 's' : ''} found</p>
          )}

          <ProductGrid products={products} loading={loading} />

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-outline btn-sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span className="pagination-info">Page {page} of {pagination.pages}</span>
              <button
                className="btn btn-outline btn-sm"
                disabled={page >= pagination.pages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ShopPage;

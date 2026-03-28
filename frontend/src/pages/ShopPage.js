import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiSearch } from 'react-icons/fi';
import { productAPI } from '../utils/api';
import ProductCard from '../components/common/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CATEGORIES = ['clothing', 'accessories', 'art', 'jewelry', 'books', 'home-decor', 'gifts', 'other'];
const SORT_OPTIONS = [
  { value: '', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    sort: '',
    page: 1,
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
        const { data } = await productAPI.getAll(params);
        setProducts(data.data);
        setPagination(data.pagination);
      } catch {} finally { setLoading(false); }
    };
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    const kw = searchParams.get('keyword');
    const cat = searchParams.get('category');
    if (kw || cat) setFilters((prev) => ({ ...prev, keyword: kw || '', category: cat || '', page: 1 }));
  }, [searchParams]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ keyword: '', category: '', minPrice: '', maxPrice: '', sort: '', page: 1 });
    setSearchParams({});
  };

  const activeFilterCount = [filters.keyword, filters.category, filters.minPrice, filters.maxPrice].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-serif font-semibold text-divine-blue">Christian Marketplace</h1>
        <p className="text-gray-500 text-sm mt-1">{pagination.total} faith-inspired products</p>
      </div>

      {/* Search & Controls */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Search products..." value={filters.keyword}
            onChange={(e) => updateFilter('keyword', e.target.value)}
            className="input-field pl-10 text-sm" />
        </div>
        <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}
          className="input-field w-auto text-sm">
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${showFilters ? 'bg-divine-blue text-white border-divine-blue' : 'bg-white text-gray-700 border-gray-300 hover:border-divine-blue'}`}>
          <FiFilter size={16} />
          Filters {activeFilterCount > 0 && <span className="bg-divine-gold text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{activeFilterCount}</span>}
        </button>
        {activeFilterCount > 0 && (
          <button onClick={clearFilters} className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium">
            <FiX size={16} /> Clear All
          </button>
        )}
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button key={cat} onClick={() => updateFilter('category', filters.category === cat ? '' : cat)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors capitalize ${filters.category === cat ? 'bg-divine-blue text-white border-divine-blue' : 'bg-white text-gray-600 border-gray-300 hover:border-divine-blue'}`}>
                    {cat.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Min Price ($)</label>
              <input type="number" placeholder="0" value={filters.minPrice} onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="input-field text-sm" min="0" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Max Price ($)</label>
              <input type="number" placeholder="Any" value={filters.maxPrice} onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="input-field text-sm" min="0" />
            </div>
          </div>
        </div>
      )}

      {/* Products */}
      {loading ? (
        <LoadingSpinner size="lg" className="py-24" />
      ) : products.length === 0 ? (
        <div className="text-center py-24">
          <span className="text-6xl">✝️</span>
          <p className="text-gray-500 mt-4 text-lg">No products found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
          <button onClick={clearFilters} className="mt-4 btn-outline text-sm">Clear Filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              <button disabled={filters.page <= 1} onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40 hover:bg-gray-50">Previous</button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setFilters((prev) => ({ ...prev, page: p }))}
                  className={`w-10 h-10 rounded-lg text-sm font-medium ${filters.page === p ? 'bg-divine-blue text-white' : 'border hover:bg-gray-50'}`}>
                  {p}
                </button>
              ))}
              <button disabled={filters.page >= pagination.pages} onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40 hover:bg-gray-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ShopPage;

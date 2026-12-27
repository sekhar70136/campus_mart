import React, { useEffect, useState } from 'react';
import productService from '../../services/productService.js';
import wishlistService from '../../services/wishlistService.js';
import { useToast } from '../../hooks/useToast.js';
import ProductCard from '../../components/ProductCard.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import FilterSidebar from '../../components/FilterSidebar.jsx';
import Pagination from '../../components/Pagination.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Loader from '../../components/Loader.jsx';
import { SlidersHorizontal, MapPin, BookOpen, Shirt, DraftingCompass, Calculator, Cpu, Bed, Bike, Armchair, MoreHorizontal } from 'lucide-react';

const CATEGORIES = [
  { name: 'Books', icon: BookOpen },
  { name: 'Lab Coats', icon: Shirt },
  { name: 'Drafter', icon: DraftingCompass },
  { name: 'Scientific Calculator', icon: Calculator },
  { name: 'Electronics', icon: Cpu },
  { name: 'Hostel Essentials', icon: Bed },
  { name: 'Bicycle', icon: Bike },
  { name: 'Furniture', icon: Armchair },
  { name: 'Others', icon: MoreHorizontal },
];

const COLLEGES = [
  'JNTU Kakinada',
  'JNTU Anantapur',
  'JNTU Vizianagaram',
  'SRKR',
  'PR Siddhartha',
  'Krishna Institute of Technology',
  'RVR JC',
  'GMRIT',
  'ANITS',
  'GRIET',
  'MVGR',
  'VIIT',
];

const BrowseProductsPage = () => {
  const { addToast } = useToast();

  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Filter/Query states
  const [search, setSearch] = useState('');
  const [college, setCollege] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Fetch Wishlist IDs to show bookmarks correctly
  const fetchWishlist = async () => {
    try {
      const response = await wishlistService.getWishlist();
      if (response.success) {
        const ids = new Set(response.wishlist.map((item) => item.product?._id));
        setWishlistIds(ids);
      }
    } catch {
      console.error('[Marketplace] Wishlist fetch failed');
    }
  };

  // Fetch Products matching current filter states
  const fetchProducts = React.useCallback(async (signal) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 8, // 8 items per page
        sort,
        status: 'Available',
      };
      if (search) params.search = search;
      if (college) params.college = college;
      if (category) params.category = category;
      if (condition) params.condition = condition;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const response = await productService.getAllProducts(params, signal);
      if (signal.aborted) return;
      if (response.success) {
        setProducts(response.products);
        setTotalPages(response.totalPages);
        setTotalProducts(response.totalProducts);
      }
    } catch (err) {
      if (!signal.aborted) addToast(err.response?.data?.message || 'Failed to fetch products.', 'error');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [page, sort, search, college, category, condition, minPrice, maxPrice, addToast]);

  useEffect(() => {
    fetchWishlist();
  }, []);

  useEffect(() => {
    const request = new AbortController();
    fetchProducts(request.signal);
    return () => request.abort();
  }, [fetchProducts]);

  const handleWishlistToggle = async (productId) => {
    if (wishlistLoading) return;
    setWishlistLoading(true);
    const isWishlisted = wishlistIds.has(productId);

    try {
      if (isWishlisted) {
        const response = await wishlistService.removeFromWishlist(productId);
        if (response.success) {
          setWishlistIds((prev) => {
            const updated = new Set(prev);
            updated.delete(productId);
            return updated;
          });
          addToast('Removed from wishlist', 'info');
        }
      } else {
        const response = await wishlistService.addToWishlist(productId);
        if (response.success) {
          setWishlistIds((prev) => {
            const updated = new Set(prev);
            updated.add(productId);
            return updated;
          });
          addToast('Saved to wishlist', 'success');
        }
      }
    } catch {
      addToast('Wishlist action failed.', 'error');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleApplyFilters = (filters) => {
    setCollege(filters.college);
    setCategory(filters.category);
    setCondition(filters.condition);
    setMinPrice(filters.minPrice);
    setMaxPrice(filters.maxPrice);
    setPage(1); // Reset page to 1
    setMobileFiltersOpen(false);
  };

  const handleClearFilters = () => {
    setCollege('');
    setCategory('');
    setCondition('');
    setMinPrice('');
    setMaxPrice('');
    setSearch('');
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const handleCategoryClick = (catName) => {
    setCategory(category === catName ? '' : catName);
    setPage(1);
  };

  const handleCollegeChange = (e) => {
    setCollege(e.target.value);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-brand-600">Campus marketplace</h1>
        <div className="flex flex-col gap-3 sm:flex-row lg:w-2/3">
          <label className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2">
            <MapPin className="h-5 w-5 text-brand-500" />
            <select aria-label="Campus" value={college} onChange={handleCollegeChange}
              className="min-w-0 flex-1 bg-transparent text-sm sm:w-40">
              <option value="">My campus</option>
              <option value="all">All campuses</option>
              {COLLEGES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <SearchBar initialValue={search} onSearch={query => { setSearch(query); setPage(1); }} />
        </div>
      </div>

      <section aria-label="Categories">
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-9">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.name}
                aria-pressed={category === cat.name}
                onClick={() => handleCategoryClick(cat.name)}
                className={`flex flex-col items-center justify-center space-y-2 px-1 py-3 rounded-xl border transition duration-150 ${
                  category === cat.name
                    ? 'border-brand-500 bg-brand-50 text-brand-600'
                    : 'bg-white border-slate-200 hover:border-brand-500 hover:bg-brand-50 text-slate-600'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-bold text-center leading-tight">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Browse Panel */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <FilterSidebar
            initialFilters={{ college, category, condition, minPrice, maxPrice }}
            onApplyFilters={handleApplyFilters}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Mobile Filter toggle button */}
        <div className="lg:hidden w-full flex items-center justify-between">
          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="flex items-center space-x-1.5 px-4 py-2 border rounded-md bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold border-slate-300"
          >
            <SlidersHorizontal className="w-4.5 h-4.5" />
            <span>Filters</span>
          </button>
          <span className="text-xs text-slate-500 font-bold">
            {totalProducts} {totalProducts === 1 ? "item" : "items"} available
          </span>
        </div>

        {/* Mobile Filters Drawer Modal */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:hidden">
            <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileFiltersOpen(false)} />
            <div className="relative bg-white w-full max-w-sm rounded-lg overflow-y-auto max-h-[85vh] p-4 shadow-xl z-10 border border-slate-100">
              <FilterSidebar
                initialFilters={{ college, category, condition, minPrice, maxPrice }}
                onApplyFilters={handleApplyFilters}
                onClearFilters={handleClearFilters}
              />
            </div>
          </div>
        )}

        {/* Listings display grid */}
        <div className="flex-grow w-full space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-lg font-extrabold text-slate-800 hidden lg:block">
              Listings ({totalProducts})
            </h2>
            <div className="flex items-center space-x-2 text-sm ml-auto">
              <span className="text-slate-500 font-semibold">Sort by:</span>
              <select
                aria-label="Sort listings" value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="bg-transparent border-none text-brand-600 font-bold focus:outline-none cursor-pointer"
              >
                <option value="latest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <Loader text="Loading marketplace listings..." />
          ) : products.length === 0 ? (
            <EmptyState
              title="No items found"
              description="Try another search or choose All campuses to see more listings."
              actionText="Clear filters"
              onActionClick={handleClearFilters}
            />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((prod) => (
                  <ProductCard
                    key={prod._id}
                    product={prod}
                    isWishlisted={wishlistIds.has(prod._id)}
                    onWishlistToggle={handleWishlistToggle}
                  />
                ))}
              </div>
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrowseProductsPage;

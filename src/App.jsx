import { useState, useEffect, useMemo, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// Components
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import KpiGrid from './components/KpiGrid';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import InventoryInsights from './components/InventoryInsights';
import BusinessInsights from './components/BusinessInsights';
import { SearchBar, FilterPanel } from './components/SearchBar';
import ProductGrid from './components/ProductGrid';
import ComparisonPanel from './components/ComparisonPanel';
import ReportsCenter from './components/ReportsCenter';
import RecentActivity from './components/RecentActivity';
import LoadingScreen from './components/LoadingScreen';

// Utilities
import { searchProducts } from './utils';

// ========================
// AMBIENT BACKGROUND
// ========================
const AmbientBackground = () => (
  <>
    <div className="ambient-bg">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div className="orb orb-4" />
    </div>
    <div className="noise-overlay" />
  </>
);

// ========================
// SECTION DIVIDER
// ========================
const SectionDivider = () => <div className="divider" />;

// ========================
// DEFAULT FILTER STATE
// ========================
const DEFAULT_FILTERS = {
  category: 'All',
  brand: 'All',
  minPrice: 0,
  maxPrice: 2000,
  minRating: 0,
  inStock: false,
  onSale: false,
};

// ========================
// MAIN APP
// ========================
function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [compareList, setCompareList] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  // ── Fetch all products (limit 200 for richer data) ──
  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        setLoading(true);
        // Fetch first batch
        const res1 = await fetch('https://dummyjson.com/products?limit=100&skip=0&select=id,title,price,thumbnail,brand,category,rating,stock,discountPercentage,description,tags,reviews,returnPolicy,warrantyInformation,minimumOrderQuantity');
        const data1 = await res1.json();

        // Fetch second batch
        const res2 = await fetch('https://dummyjson.com/products?limit=100&skip=100&select=id,title,price,thumbnail,brand,category,rating,stock,discountPercentage,description,tags,reviews,returnPolicy,warrantyInformation,minimumOrderQuantity');
        const data2 = await res2.json();

        const all = [...(data1.products || []), ...(data2.products || [])];
        setProducts(all);
      } catch (err) {
        console.error('Failed to fetch products:', err);
        setError('Failed to load products. Please check your internet connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllProducts();
  }, []);

  // ── Apply search + filters ──
  const filteredProducts = useMemo(() => {
    let result = searchProducts(products, searchQuery);

    if (filters.category !== 'All') {
      result = result.filter((p) => p.category === filters.category);
    }
    if (filters.brand !== 'All') {
      result = result.filter((p) => p.brand === filters.brand);
    }
    if (filters.minPrice > 0) {
      result = result.filter((p) => p.price >= filters.minPrice);
    }
    if (filters.maxPrice < 2000) {
      result = result.filter((p) => p.price <= filters.maxPrice);
    }
    if (filters.minRating > 0) {
      result = result.filter((p) => (p.rating || 0) >= filters.minRating);
    }
    if (filters.inStock) {
      result = result.filter((p) => p.stock > 0);
    }
    if (filters.onSale) {
      result = result.filter((p) => (p.discountPercentage || 0) > 0.5);
    }

    return result;
  }, [products, searchQuery, filters]);

  // ── Compare handlers ──
  const handleToggleCompare = useCallback((product) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 4) return prev; // Max 4
      return [...prev, product];
    });
  }, []);

  const handleRemoveFromCompare = useCallback((product) => {
    setCompareList((prev) => prev.filter((p) => p.id !== product.id));
    if (compareList.length <= 1) setShowComparison(false);
  }, [compareList.length]);

  // ── Header search → filter ──
  const handleHeaderSearch = useCallback((q) => {
    setSearchQuery(q);
    // Smooth scroll to product section
    document.getElementById('product-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // ── Error state ──
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AmbientBackground />
        <div className="text-center z-10 relative glass-card p-10 max-w-md mx-4">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-[22px] font-bold text-white mb-2">Connection Error</h2>
          <p className="text-[14px] mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary mx-auto">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen font-inter">
      <AmbientBackground />

      {/* ── STICKY HEADER ── */}
      <Header products={products} onSearch={handleHeaderSearch} />

      {/* ── MAIN CONTENT ── */}
      {loading ? (
        <LoadingScreen />
      ) : (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 py-8"
        >
          {/* ── HERO ── */}
          <HeroSection products={products} />

          <SectionDivider />

          {/* ── KPI GRID ── */}
          <KpiGrid products={products} />

          <SectionDivider />

          {/* ── ANALYTICS DASHBOARD ── */}
          <AnalyticsDashboard products={products} />

          <SectionDivider />

          {/* ── INVENTORY INTELLIGENCE ── */}
          <InventoryInsights products={products} />

          <SectionDivider />

          {/* ── REPORTS CENTER ── */}
          <ReportsCenter products={products} />

          <SectionDivider />

          {/* ── BUSINESS INSIGHTS ── */}
          <BusinessInsights products={products} />

          <SectionDivider />

          {/* ── RECENT ACTIVITY ── */}
          <RecentActivity products={products} />

          <SectionDivider />

          {/* ── SEARCH + FILTERS ── */}
          <section id="product-section" className="mb-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <SearchBar
                query={searchQuery}
                setQuery={setSearchQuery}
                products={products}
              />
              <FilterPanel
                products={products}
                filters={filters}
                setFilters={setFilters}
              />
            </div>
          </section>

          {/* ── PRODUCT GRID ── */}
          <ProductGrid
            products={filteredProducts}
            allProductsCount={products.length}
            selectedForCompare={compareList}
            onToggleCompare={handleToggleCompare}
            onOpenComparison={() => setShowComparison(true)}
          />

          {/* ── FOOTER ── */}
          <footer className="text-center py-10 mt-4"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-[13px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
              Commerce Intelligence Platform · Enterprise Product Analytics &amp; Inventory Intelligence System
            </p>
            <p className="text-[11px] mt-1" style={{ color: 'rgba(255,255,255,0.15)' }}>
              Built with React + Vite + Tailwind CSS + Framer Motion + Recharts · Powered by DummyJSON API
            </p>
          </footer>
        </motion.main>
      )}

      {/* ── FLOATING COMPARE BADGE (when items selected but panel closed) ── */}
      <AnimatePresence>
        {compareList.length > 0 && !showComparison && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <button
              onClick={() => setShowComparison(true)}
              id="floating-compare-btn"
              className="flex items-center gap-3 px-6 py-3.5 rounded-2xl font-semibold text-[14px] text-white"
              style={{
                background: 'rgba(10,10,16,0.95)',
                border: '1px solid rgba(59,130,246,0.4)',
                backdropFilter: 'blur(40px)',
                boxShadow: '0 8px 40px rgba(59,130,246,0.3), 0 20px 60px rgba(0,0,0,0.5)',
              }}
            >
              <div className="flex -space-x-2">
                {compareList.map((p) => (
                  <img key={p.id} src={p.thumbnail} alt={p.title}
                    className="w-7 h-7 rounded-full object-cover"
                    style={{ border: '2px solid rgba(59,130,246,0.5)' }} />
                ))}
              </div>
              <span>{compareList.length} product{compareList.length > 1 ? 's' : ''} selected — Compare Now</span>
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold"
                style={{ background: '#3B82F6' }}>
                →
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── COMPARISON MODAL ── */}
      <AnimatePresence>
        {showComparison && compareList.length > 0 && (
          <ComparisonPanel
            products={compareList}
            onRemove={handleRemoveFromCompare}
            onClose={() => setShowComparison(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

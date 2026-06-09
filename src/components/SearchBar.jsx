import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import { getUniqueCategories, getUniqueBrands, titleCase } from '../utils';

/**
 * SearchBar — Enterprise-grade animated search with live results preview.
 * Props:
 *   - query: string
 *   - setQuery: fn
 *   - products: array (for instant suggestions)
 */
const SearchBar = ({ query, setQuery, products = [] }) => {
  const [focused, setFocused] = useState(false);
  const [localVal, setLocalVal] = useState(query);
  const inputRef = useRef(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setQuery(localVal), 250);
    return () => clearTimeout(timer);
  }, [localVal, setQuery]);

  useEffect(() => { setLocalVal(query); }, [query]);

  const suggestions = localVal.trim().length > 1
    ? products
        .filter((p) =>
          p.title?.toLowerCase().includes(localVal.toLowerCase()) ||
          p.brand?.toLowerCase().includes(localVal.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const handleClear = () => {
    setLocalVal('');
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <div className="relative flex-1">
      <div
        className="relative flex items-center"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: `1px solid ${focused ? 'rgba(59,130,246,0.5)' : 'rgba(255,255,255,0.08)'}`,
          borderRadius: 14,
          boxShadow: focused ? '0 0 0 3px rgba(59,130,246,0.1)' : 'none',
          transition: 'all 0.2s ease',
        }}
      >
        <Search size={16} className="absolute left-4"
          style={{ color: focused ? '#3B82F6' : 'rgba(255,255,255,0.3)', transition: 'color 0.2s' }} />
        <input
          ref={inputRef}
          id="main-search"
          type="text"
          className="w-full bg-transparent py-3 pl-11 pr-12 text-[14px] text-white outline-none"
          style={{ fontFamily: 'Inter, sans-serif' }}
          placeholder="Search by name, brand, category, tags…"
          value={localVal}
          onChange={(e) => setLocalVal(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
        />
        <AnimatePresence>
          {localVal && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={handleClear}
              className="absolute right-4 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.1)' }}
            >
              <X size={11} style={{ color: 'rgba(255,255,255,0.6)' }} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {focused && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-50 overflow-hidden rounded-2xl"
            style={{
              background: 'rgba(8,8,14,0.97)',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(40px)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
            }}
          >
            <div className="px-4 py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="text-[11px] font-semibold uppercase tracking-widest"
                style={{ color: 'rgba(255,255,255,0.3)' }}>
                Quick Results
              </span>
            </div>
            {suggestions.map((p) => {
              // Highlight match
              const idx = p.title.toLowerCase().indexOf(localVal.toLowerCase());
              let title = p.title;
              let highlighted = null;
              if (idx !== -1) {
                highlighted = (
                  <>
                    {p.title.slice(0, idx)}
                    <mark style={{ background: 'rgba(59,130,246,0.3)', color: '#93c5fd', borderRadius: 3 }}>
                      {p.title.slice(idx, idx + localVal.length)}
                    </mark>
                    {p.title.slice(idx + localVal.length)}
                  </>
                );
              }
              return (
                <button
                  key={p.id}
                  onMouseDown={() => { setLocalVal(p.title); setQuery(p.title); }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
                >
                  <img src={p.thumbnail} alt={p.title}
                    className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
                    style={{ border: '1px solid rgba(255,255,255,0.08)' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-white truncate">
                      {highlighted || title}
                    </p>
                    <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      {p.brand} · {titleCase(p.category)} · ${p.price}
                    </p>
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * FilterPanel — Advanced filters: category, brand, price, rating, stock, discount.
 */
const FilterPanel = ({
  products = [],
  filters,
  setFilters,
}) => {
  const [open, setOpen] = useState(false);
  const categories = getUniqueCategories(products);
  const brands = getUniqueBrands(products);

  const activeCount = [
    filters.category !== 'All',
    filters.brand !== 'All',
    filters.minPrice > 0,
    filters.maxPrice < 2000,
    filters.minRating > 0,
    filters.inStock,
    filters.onSale,
  ].filter(Boolean).length;

  const resetFilters = () =>
    setFilters({
      category: 'All',
      brand: 'All',
      minPrice: 0,
      maxPrice: 2000,
      minRating: 0,
      inStock: false,
      onSale: false,
    });

  // Dropdown for category/brand
  const SelectFilter = ({ label, value, options, onChange, allLabel = 'All' }) => {
    const [dropOpen, setDropOpen] = useState(false);
    return (
      <div className="relative">
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-2"
          style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</p>
        <button
          onClick={() => setDropOpen(!dropOpen)}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium"
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: value !== 'All' ? '#fff' : 'rgba(255,255,255,0.4)',
          }}
        >
          <span className="truncate">{value === 'All' ? allLabel : titleCase(value)}</span>
          <ChevronDown size={14} style={{ color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
        </button>
        <AnimatePresence>
          {dropOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 2, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 top-full z-50 mt-1 rounded-xl overflow-hidden"
              style={{
                background: 'rgba(8,8,14,0.97)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(40px)',
                boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
                maxHeight: 240,
                overflowY: 'auto',
              }}
            >
              {['All', ...options].map((opt) => (
                <button
                  key={opt}
                  onClick={() => { onChange(opt); setDropOpen(false); }}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                >
                  <span className="text-[13px]" style={{ color: opt === value ? '#3B82F6' : 'rgba(255,255,255,0.7)' }}>
                    {opt === 'All' ? allLabel : titleCase(opt)}
                  </span>
                  {opt === value && <Check size={13} className="text-blue-400 flex-shrink-0" />}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div>
      {/* Toggle button */}
      <motion.button
        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
        onClick={() => setOpen(!open)}
        id="filter-toggle-btn"
        className="btn-ghost gap-2 relative"
      >
        <SlidersHorizontal size={15} />
        <span>Filters</span>
        {activeCount > 0 && (
          <span className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center text-white"
            style={{ background: '#3B82F6' }}>
            {activeCount}
          </span>
        )}
      </motion.button>

      {/* Filter Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div
              className="mt-4 p-5 rounded-2xl"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 20 }}>

                {/* Category */}
                <SelectFilter
                  label="Category"
                  value={filters.category}
                  options={categories}
                  onChange={(v) => setFilters((f) => ({ ...f, category: v }))}
                  allLabel="All Categories"
                />

                {/* Brand */}
                <SelectFilter
                  label="Brand"
                  value={filters.brand}
                  options={brands}
                  onChange={(v) => setFilters((f) => ({ ...f, brand: v }))}
                  allLabel="All Brands"
                />

                {/* Price Range */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest mb-2"
                    style={{ color: 'rgba(255,255,255,0.35)' }}>Price Range</p>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[13px] text-white font-medium">${filters.minPrice}</span>
                    <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.3)' }}>—</span>
                    <span className="text-[13px] text-white font-medium">${filters.maxPrice === 2000 ? '2000+' : filters.maxPrice}</span>
                  </div>
                  <input type="range" min={0} max={2000} step={10}
                    value={filters.maxPrice}
                    onChange={(e) => setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
                  />
                </div>

                {/* Min Rating */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest mb-2"
                    style={{ color: 'rgba(255,255,255,0.35)' }}>Min Rating</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {[0, 3, 3.5, 4, 4.5].map((r) => (
                      <button key={r}
                        onClick={() => setFilters((f) => ({ ...f, minRating: r }))}
                        className="chip"
                        style={{
                          background: filters.minRating === r ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)',
                          color: filters.minRating === r ? '#FBB24F' : 'rgba(255,255,255,0.5)',
                          borderColor: filters.minRating === r ? 'rgba(245,158,11,0.35)' : 'rgba(255,255,255,0.08)',
                        }}
                      >
                        {r === 0 ? 'Any' : `${r}★+`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggle Filters */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest mb-2"
                    style={{ color: 'rgba(255,255,255,0.35)' }}>Quick Filters</p>
                  <div className="flex flex-col gap-2">
                    {[
                      { key: 'inStock', label: '📦 In Stock Only' },
                      { key: 'onSale', label: '🏷️ On Sale' },
                    ].map(({ key, label }) => (
                      <button key={key}
                        onClick={() => setFilters((f) => ({ ...f, [key]: !f[key] }))}
                        className="flex items-center gap-2 text-[12px] font-medium text-left"
                        style={{ color: filters[key] ? '#3B82F6' : 'rgba(255,255,255,0.45)' }}
                      >
                        <div className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                          style={{
                            background: filters[key] ? '#3B82F6' : 'rgba(255,255,255,0.08)',
                            border: `1px solid ${filters[key] ? '#3B82F6' : 'rgba(255,255,255,0.12)'}`,
                          }}>
                          {filters[key] && <Check size={10} className="text-white" />}
                        </div>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reset */}
                <div className="flex items-end">
                  {activeCount > 0 && (
                    <button onClick={resetFilters}
                      className="text-[12px] font-medium px-4 py-2 rounded-xl transition-all"
                      style={{
                        background: 'rgba(239,68,68,0.1)',
                        color: '#f87171',
                        border: '1px solid rgba(239,68,68,0.2)',
                      }}>
                      Clear All Filters
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { SearchBar, FilterPanel };

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, User, ChevronDown, Zap, X, TrendingUp } from 'lucide-react';

/**
 * Header — Sticky enterprise dashboard header with glassmorphism.
 * Props:
 *  - products: array (for global search)
 *  - onSearch: fn(query) — triggers search in parent
 */
const Header = ({ products = [], onSearch }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Track scroll for header shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length > 1) {
        const q = searchQuery.toLowerCase();
        const results = products.filter(
          (p) =>
            p.title?.toLowerCase().includes(q) ||
            p.brand?.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q)
        ).slice(0, 6);
        setSearchResults(results);
      } else {
        setSearchResults([]);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery, products]);

  const handleSearchSelect = (product) => {
    onSearch?.(product.title);
    setSearchQuery('');
    setSearchResults([]);
    setSearchOpen(false);
  };

  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });

  const notifications = [
    { id: 1, icon: '⚠️', text: 'Critical: 3 products out of stock', time: '2m ago', urgent: true },
    { id: 2, icon: '📈', text: 'Inventory value increased 8% this week', time: '1h ago', urgent: false },
    { id: 3, icon: '⭐', text: 'Electronics avg rating hit 4.5/5', time: '3h ago', urgent: false },
    { id: 4, icon: '🏷️', text: 'New category "Fragrances" trending', time: '5h ago', urgent: false },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="sticky top-0 z-50"
      style={{
        background: scrolled
          ? 'rgba(0,0,0,0.85)'
          : 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(40px)',
        WebkitBackdropFilter: 'blur(40px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        boxShadow: scrolled ? '0 8px 40px rgba(0,0,0,0.5)' : 'none',
        transition: 'all 0.3s ease',
      }}
    >
      <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center gap-6">

        {/* ── Brand ── */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', boxShadow: '0 4px 15px rgba(59,130,246,0.4)' }}>
            <Zap size={18} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <div className="text-[15px] font-bold tracking-tight text-white leading-none">
              Commerce Intelligence
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
              Product Analytics &amp; Inventory Intelligence
            </div>
          </div>
        </div>

        {/* ── Center spacer ── */}
        <div className="flex-1" />

        {/* ── Global Search ── */}
        <div className="relative hidden md:block">
          <motion.div
            animate={{ width: searchOpen ? 320 : 200 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="relative"
          >
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'rgba(255,255,255,0.35)' }} />
            <input
              className="premium-input pl-9 pr-4 h-9 text-[13px]"
              style={{ borderRadius: '10px', width: '100%' }}
              placeholder="Search products, brands…"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => { setSearchOpen(false); setSearchResults([]); }, 150)}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="global-search-input"
            />
            {searchQuery && (
              <button className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={() => { setSearchQuery(''); setSearchResults([]); }}>
                <X size={12} style={{ color: 'rgba(255,255,255,0.4)' }} />
              </button>
            )}
          </motion.div>

          {/* Search Dropdown */}
          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 4, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-1 w-80 rounded-2xl overflow-hidden"
                style={{
                  background: 'rgba(10,10,15,0.97)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(40px)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                }}
              >
                <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                  <span className="text-[11px] font-semibold uppercase tracking-widest"
                    style={{ color: 'rgba(255,255,255,0.3)' }}>
                    Results for &quot;{searchQuery}&quot;
                  </span>
                </div>
                {searchResults.map((p) => (
                  <button key={p.id}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors"
                    onMouseDown={() => handleSearchSelect(p)}
                  >
                    <img src={p.thumbnail} alt={p.title}
                      className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
                      style={{ border: '1px solid rgba(255,255,255,0.08)' }} />
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-white truncate">{p.title}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                        {p.brand} · ${p.price}
                      </div>
                    </div>
                    <TrendingUp size={13} className="ml-auto flex-shrink-0"
                      style={{ color: 'rgba(255,255,255,0.2)' }} />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Date/Time ── */}
        <div className="hidden lg:flex flex-col items-end flex-shrink-0">
          <span className="text-[13px] font-semibold text-white tabular-nums">{formattedTime}</span>
          <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>{formattedDate}</span>
        </div>

        {/* ── Notifications ── */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setNotifOpen(!notifOpen)}
            id="notifications-btn"
            className="relative w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <Bell size={16} className="text-white/70" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
              style={{ background: '#EF4444' }}>
              {notifications.filter(n => n.urgent).length}
            </span>
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 4, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 top-full mt-1 w-80 rounded-2xl overflow-hidden"
                style={{
                  background: 'rgba(10,10,15,0.97)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(40px)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                }}
              >
                <div className="flex items-center justify-between px-5 py-4 border-b"
                  style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                  <span className="text-[14px] font-semibold text-white">Notifications</span>
                  <span className="badge badge-low text-[10px]">
                    {notifications.filter(n => n.urgent).length} urgent
                  </span>
                </div>
                {notifications.map((n) => (
                  <div key={n.id}
                    className="flex items-start gap-3 px-5 py-4 border-b hover:bg-white/5 transition-colors cursor-pointer"
                    style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                    <span className="text-lg flex-shrink-0 mt-0.5">{n.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] leading-relaxed"
                        style={{ color: n.urgent ? '#fff' : 'rgba(255,255,255,0.65)' }}>
                        {n.text}
                      </p>
                      <p className="text-[11px] mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>{n.time}</p>
                    </div>
                  </div>
                ))}
                <div className="px-5 py-3">
                  <button className="text-[13px] font-medium" style={{ color: '#3b82f6' }}>
                    View all notifications →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Profile ── */}
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          id="profile-btn"
          className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' }}>
            <User size={14} className="text-white" />
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-[12px] font-semibold text-white leading-none">Executive</div>
            <div className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Admin</div>
          </div>
          <ChevronDown size={13} className="hidden lg:block" style={{ color: 'rgba(255,255,255,0.3)' }} />
        </motion.button>

      </div>
    </motion.header>
  );
};

export default Header;

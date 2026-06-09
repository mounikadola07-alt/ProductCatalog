import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Package, Tag, DollarSign, Star, AlertTriangle,
  TrendingUp, Activity, Zap, ShoppingBag, BarChart2,
} from 'lucide-react';
import {
  getTotalInventoryValue,
  getInventoryHealthScore,
  formatCurrency,
  getCategoryStats,
} from '../utils';

/**
 * useCountUp — animate a number from 0 → target
 */
const useCountUp = (target, duration = 1600, decimals = 0) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || typeof target !== 'number') return;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      if (ref.current) ref.current.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration, decimals]);
  return ref;
};

/**
 * StatCard — individual animated KPI card
 */
const StatCard = ({ card, index }) => {
  const numRef = useCountUp(card.rawValue, 1800, card.decimals || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.07,
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{
        y: -4,
        scale: 1.02,
        transition: { duration: 0.2 },
      }}
      id={`kpi-${card.id}`}
      className="relative overflow-hidden rounded-2xl cursor-default"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px)',
        padding: '20px',
      }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none rounded-2xl"
        style={{
          background: `radial-gradient(ellipse 70% 60% at 80% 0%, ${card.color}12, transparent)`,
        }}
      />

      {/* Hover shimmer line */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${card.color}60, transparent)` }}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
      />

      <div className="relative z-10">
        {/* Icon row */}
        <div className="flex items-center justify-between mb-4">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{
              background: `${card.color}18`,
              border: `1px solid ${card.color}30`,
            }}
          >
            <span style={{ color: card.color }}>{card.icon}</span>
          </div>
          <div
            className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
            style={{
              background: card.changePositive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
              color: card.changePositive ? '#34d399' : '#f87171',
              border: `1px solid ${card.changePositive ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
            }}
          >
            {card.change}
          </div>
        </div>

        {/* Number */}
        <div className="mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: 'rgba(255,255,255,0.35)' }}>
            {card.label}
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          {card.prefix && (
            <span className="text-[18px] font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {card.prefix}
            </span>
          )}
          <span
            ref={numRef}
            className="text-[28px] font-black text-white leading-none tabular-nums"
            style={{ letterSpacing: '-0.03em' }}
          >
            0
          </span>
          {card.suffix && (
            <span className="text-[15px] font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>
              {card.suffix}
            </span>
          )}
        </div>

        {/* Sub label */}
        {card.sub && (
          <div className="text-[12px] mt-2 font-medium" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {card.sub}
          </div>
        )}

        {/* Mini progress bar */}
        {card.progress !== undefined && (
          <div className="mt-3">
            <div className="progress-bar">
              <motion.div
                className="progress-fill"
                style={{ background: card.color }}
                initial={{ width: 0 }}
                animate={{ width: `${card.progress}%` }}
                transition={{ delay: 0.3 + index * 0.07, duration: 1.2, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

/**
 * KpiGrid — 8 animated KPI cards
 */
const KpiGrid = ({ products = [] }) => {
  const totalValue = getTotalInventoryValue(products);
  const healthScore = getInventoryHealthScore(products);
  const avgRating = products.length
    ? products.reduce((s, p) => s + (p.rating || 0), 0) / products.length
    : 0;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 20).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const catStats = getCategoryStats(products);
  const bestProduct = [...products].sort((a, b) => b.rating - a.rating)[0];
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const totalDiscount = products.length
    ? products.reduce((s, p) => s + (p.discountPercentage || 0), 0) / products.length
    : 0;

  // Value in K for display
  const valueK = totalValue / 1000;

  const cards = [
    {
      id: 'total-products',
      label: 'Total Products',
      rawValue: products.length,
      decimals: 0,
      prefix: '',
      suffix: ' SKUs',
      icon: <Package size={20} />,
      color: '#3B82F6',
      change: '+3 this week',
      changePositive: true,
      sub: `Across ${categories.length} categories`,
      progress: Math.min(100, (products.length / 200) * 100),
    },
    {
      id: 'categories',
      label: 'Categories',
      rawValue: categories.length,
      decimals: 0,
      prefix: '',
      suffix: '',
      icon: <Tag size={20} />,
      color: '#8B5CF6',
      change: '+2 new',
      changePositive: true,
      sub: 'Active product categories',
      progress: Math.min(100, (categories.length / 30) * 100),
    },
    {
      id: 'inventory-value',
      label: 'Inventory Value',
      rawValue: Math.round(valueK),
      decimals: 0,
      prefix: '$',
      suffix: 'K',
      icon: <DollarSign size={20} />,
      color: '#10B981',
      change: '+12.4%',
      changePositive: true,
      sub: formatCurrency(totalValue) + ' total',
      progress: 78,
    },
    {
      id: 'avg-rating',
      label: 'Average Rating',
      rawValue: avgRating,
      decimals: 2,
      prefix: '',
      suffix: ' ★',
      icon: <Star size={20} />,
      color: '#F59E0B',
      change: '+0.2 vs last',
      changePositive: true,
      sub: 'Platform-wide avg rating',
      progress: (avgRating / 5) * 100,
    },
    {
      id: 'low-stock',
      label: 'Low Stock Items',
      rawValue: lowStock,
      decimals: 0,
      prefix: '',
      suffix: '',
      icon: <AlertTriangle size={20} />,
      color: '#F59E0B',
      change: outOfStock > 0 ? `-${outOfStock} OOS` : 'Monitor',
      changePositive: false,
      sub: `${outOfStock} out of stock`,
      progress: Math.min(100, (lowStock / products.length) * 100),
    },
    {
      id: 'best-product',
      label: 'Top Rated Product',
      rawValue: bestProduct?.rating || 0,
      decimals: 1,
      prefix: '',
      suffix: '/5',
      icon: <TrendingUp size={20} />,
      color: '#EC4899',
      change: 'Best performer',
      changePositive: true,
      sub: bestProduct?.title?.slice(0, 22) + '…' || '',
      progress: ((bestProduct?.rating || 0) / 5) * 100,
    },
    {
      id: 'avg-discount',
      label: 'Avg Discount',
      rawValue: totalDiscount,
      decimals: 1,
      prefix: '',
      suffix: '%',
      icon: <ShoppingBag size={20} />,
      color: '#06B6D4',
      change: 'Platform avg',
      changePositive: true,
      sub: `Top: ${catStats[0]?.category || '—'}`,
      progress: Math.min(100, totalDiscount * 4),
    },
    {
      id: 'health-score',
      label: 'Business Health',
      rawValue: healthScore,
      decimals: 0,
      prefix: '',
      suffix: '/100',
      icon: <Activity size={20} />,
      color: healthScore >= 75 ? '#10B981' : '#F59E0B',
      change: healthScore >= 80 ? 'Excellent' : 'Good',
      changePositive: healthScore >= 75,
      sub: 'Inventory health score',
      progress: healthScore,
    },
  ];

  return (
    <section className="mb-8">
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-3 mb-5"
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)' }}>
          <BarChart2 size={16} className="text-blue-400" />
        </div>
        <div>
          <h2 className="section-heading">Key Performance Indicators</h2>
          <p className="section-sub">Real-time business metrics at a glance</p>
        </div>
      </motion.div>

      <div className="kpi-grid">
        {cards.map((card, i) => (
          <StatCard key={card.id} card={card} index={i} />
        ))}
      </div>
    </section>
  );
};

export default KpiGrid;

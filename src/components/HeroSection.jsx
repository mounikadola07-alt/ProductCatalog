import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Activity, Shield, Package } from 'lucide-react';
import {
  getTotalInventoryValue,
  getInventoryHealthScore,
  getHealthLabel,
  formatCurrency,
} from '../utils';

/**
 * AnimatedNumber — Counts up from 0 to target value.
 */
const AnimatedNumber = ({ value, prefix = '', suffix = '', decimals = 0 }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || typeof value !== 'number') return;
    const duration = 1800;
    const start = performance.now();
    const from = 0;

    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (value - from) * eased;
      if (ref.current) {
        ref.current.textContent = `${prefix}${current.toFixed(decimals)}${suffix}`;
      }
      if (progress < 1) requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }, [value, prefix, suffix, decimals]);

  return <span ref={ref}>{prefix}0{suffix}</span>;
};

/**
 * HeroSection — Large premium hero with key platform metrics.
 */
const HeroSection = ({ products = [] }) => {
  const totalValue = getTotalInventoryValue(products);
  const healthScore = getInventoryHealthScore(products);
  const healthLabel = getHealthLabel(healthScore);
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  // Health score arc percentage
  const arcPercent = healthScore / 100;

  const metrics = [
    {
      id: 'total-value',
      label: 'Total Inventory Value',
      value: totalValue,
      display: formatCurrency(totalValue),
      icon: '💰',
      color: '#3B82F6',
      glow: 'rgba(59,130,246,0.2)',
      change: '+12.4%',
      positive: true,
    },
    {
      id: 'total-products',
      label: 'Total Products',
      value: products.length,
      display: products.length.toString(),
      icon: '📦',
      color: '#8B5CF6',
      glow: 'rgba(139,92,246,0.2)',
      change: '+8.1%',
      positive: true,
    },
    {
      id: 'total-categories',
      label: 'Active Categories',
      value: categories.length,
      display: categories.length.toString(),
      icon: '🏷️',
      color: '#10B981',
      glow: 'rgba(16,185,129,0.2)',
      change: '+3 new',
      positive: true,
    },
  ];

  const healthColor = healthScore >= 80 ? '#10B981' : healthScore >= 60 ? '#F59E0B' : '#EF4444';
  const healthGlow = healthScore >= 80
    ? 'rgba(16,185,129,0.3)'
    : healthScore >= 60
    ? 'rgba(245,158,11,0.3)'
    : 'rgba(239,68,68,0.3)';

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="relative mb-8"
    >
      {/* Hero Card */}
      <div
        className="rounded-3xl p-8 md:p-10 relative overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(40px)',
        }}
      >
        {/* Background gradient mesh */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 60% 50% at 10% 50%, rgba(59,130,246,0.07), transparent),
              radial-gradient(ellipse 40% 60% at 90% 20%, rgba(139,92,246,0.06), transparent),
              radial-gradient(ellipse 50% 40% at 50% 100%, rgba(16,185,129,0.04), transparent)
            `,
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center gap-8">

          {/* ── Left: Platform Status ── */}
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex items-center gap-2 mb-4"
            >
              <span className="flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full opacity-75"
                  style={{ background: '#10B981' }} />
                <span className="relative inline-flex rounded-full h-2 w-2"
                  style={{ background: '#10B981' }} />
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-widest"
                style={{ color: 'rgba(16,185,129,0.9)' }}>
                Live Intelligence Platform
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-4xl md:text-5xl font-black tracking-tight leading-none mb-3"
              style={{ letterSpacing: '-0.03em' }}
            >
              <span className="text-white">Commerce</span>
              <br />
              <span style={{
                background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #34d399 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Intelligence
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.6 }}
              className="text-[15px] leading-relaxed max-w-md mb-6"
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              Enterprise Product Analytics &amp; Inventory Intelligence System.
              Real-time insights for smarter business decisions.
            </motion.p>

            {/* Quick stats row */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.6 }}
              className="flex flex-wrap gap-3"
            >
              {[
                { icon: <TrendingUp size={13} />, label: 'Revenue Up 12%', color: '#10B981' },
                { icon: <Activity size={13} />, label: 'All Systems Active', color: '#3B82F6' },
                { icon: <Shield size={13} />, label: 'Data Verified', color: '#8B5CF6' },
                { icon: <Package size={13} />, label: `${products.length} SKUs Tracked`, color: '#F59E0B' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.08 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span style={{ color: item.color }}>{item.icon}</span>
                  <span className="text-[12px] font-medium"
                    style={{ color: 'rgba(255,255,255,0.6)' }}>
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* ── Right: KPI Metrics ── */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-auto">

            {/* Health Score Ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.7, type: 'spring' }}
              className="flex items-center gap-5 p-5 rounded-2xl"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${healthColor}30`,
                boxShadow: `0 0 30px ${healthGlow}`,
                minWidth: 240,
              }}
            >
              {/* SVG Ring */}
              <div className="relative flex-shrink-0">
                <svg width="72" height="72" viewBox="0 0 72 72">
                  <circle cx="36" cy="36" r="30"
                    fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                  <motion.circle
                    cx="36" cy="36" r="30"
                    fill="none"
                    stroke={healthColor}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 30}`}
                    strokeDashoffset={`${2 * Math.PI * 30 * (1 - arcPercent)}`}
                    transform="rotate(-90 36 36)"
                    initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 30 * (1 - arcPercent) }}
                    transition={{ duration: 1.5, delay: 0.6, ease: 'easeOut' }}
                    style={{ filter: `drop-shadow(0 0 6px ${healthColor})` }}
                  />
                  <text x="36" y="40" textAnchor="middle"
                    fill={healthColor} fontSize="16" fontWeight="800" fontFamily="Inter">
                    {healthScore}
                  </text>
                </svg>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-widest mb-1"
                  style={{ color: 'rgba(255,255,255,0.35)' }}>
                  Inventory Health
                </div>
                <div className="text-[22px] font-black text-white leading-none mb-1">
                  {healthLabel}
                </div>
                <div className="text-[12px] font-medium" style={{ color: healthColor }}>
                  {healthScore}/100 Score
                </div>
              </div>
            </motion.div>

            {/* Metrics row */}
            <div className="flex sm:flex-col lg:flex-col gap-3 flex-1">
              {metrics.slice(0, 2).map((metric, i) => (
                <motion.div
                  key={metric.id}
                  id={metric.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1, duration: 0.5 }}
                  className="flex items-center gap-3 p-4 rounded-2xl flex-1"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    minWidth: 180,
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: `${metric.glow}`, border: `1px solid ${metric.color}25` }}>
                    {metric.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-wider font-semibold mb-0.5"
                      style={{ color: 'rgba(255,255,255,0.35)' }}>
                      {metric.label}
                    </div>
                    <div className="text-[18px] font-black text-white leading-none">
                      <AnimatedNumber
                        value={typeof metric.value === 'number' ? metric.value : 0}
                        prefix={metric.id === 'total-value' ? '$' : ''}
                        decimals={0}
                      />
                      {metric.id === 'total-value' && totalValue >= 1000 && (
                        <span className="text-[13px] font-bold ml-1"
                          style={{ color: 'rgba(255,255,255,0.5)' }}>
                          {totalValue >= 1_000_000 ? 'M' : 'K'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] mt-1 font-medium" style={{ color: '#10B981' }}>
                      {metric.change}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default HeroSection;

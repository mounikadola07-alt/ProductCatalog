import { motion } from 'framer-motion';
import { FileText, TrendingUp, TrendingDown, Star, DollarSign, Package, Tag } from 'lucide-react';
import { getInventoryValue, formatCurrency, getStockStatus, titleCase } from '../utils';

/**
 * ReportsCenter — Executive reports showing product extremes and highlights.
 */
const ReportsCenter = ({ products = [] }) => {
  if (!products.length) return null;

  const sorted = {
    byPriceDesc: [...products].sort((a, b) => b.price - a.price),
    byPriceAsc: [...products].sort((a, b) => a.price - b.price),
    byRatingDesc: [...products].sort((a, b) => b.rating - a.rating),
    byRatingAsc: [...products].sort((a, b) => a.rating - b.rating),
    byDiscountDesc: [...products].sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0)),
    byInvValueDesc: [...products].sort((a, b) => getInventoryValue(b) - getInventoryValue(a)),
  };

  const reports = [
    {
      id: 'most-expensive',
      label: 'Most Expensive',
      icon: <TrendingUp size={16} />,
      color: '#3B82F6',
      product: sorted.byPriceDesc[0],
      metric: (p) => `$${p.price}`,
      metricLabel: 'Price',
    },
    {
      id: 'least-expensive',
      label: 'Best Value',
      icon: <TrendingDown size={16} />,
      color: '#10B981',
      product: sorted.byPriceAsc[0],
      metric: (p) => `$${p.price}`,
      metricLabel: 'Price',
    },
    {
      id: 'highest-rated',
      label: 'Highest Rated',
      icon: <Star size={16} />,
      color: '#F59E0B',
      product: sorted.byRatingDesc[0],
      metric: (p) => `${p.rating?.toFixed(1)} ★`,
      metricLabel: 'Rating',
    },
    {
      id: 'lowest-rated',
      label: 'Lowest Rated',
      icon: <Star size={16} />,
      color: '#6B7280',
      product: sorted.byRatingAsc[0],
      metric: (p) => `${p.rating?.toFixed(1)} ★`,
      metricLabel: 'Rating',
    },
    {
      id: 'most-discounted',
      label: 'Most Discounted',
      icon: <Tag size={16} />,
      color: '#EC4899',
      product: sorted.byDiscountDesc[0],
      metric: (p) => `${p.discountPercentage?.toFixed(1)}% off`,
      metricLabel: 'Discount',
    },
    {
      id: 'best-inventory-value',
      label: 'Best Inventory Value',
      icon: <Package size={16} />,
      color: '#8B5CF6',
      product: sorted.byInvValueDesc[0],
      metric: (p) => formatCurrency(getInventoryValue(p)),
      metricLabel: 'Inv. Value',
    },
  ];

  return (
    <section className="mb-8">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.25)' }}>
          <FileText size={16} className="text-emerald-400" />
        </div>
        <div>
          <h2 className="section-heading">Reports Center</h2>
          <p className="section-sub">Product performance highlights and extreme values</p>
        </div>
      </div>

      {/* Report cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {reports.map((report, i) => {
          const p = report.product;
          if (!p) return null;
          const status = getStockStatus(p.stock);

          return (
            <motion.div
              key={report.id}
              id={`report-${report.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              className="glass-card p-5 relative overflow-hidden"
            >
              {/* BG glow */}
              <div className="absolute inset-0 pointer-events-none rounded-2xl"
                style={{ background: `radial-gradient(ellipse 60% 50% at 100% 0%, ${report.color}10, transparent)` }} />

              {/* Header */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${report.color}18`, border: `1px solid ${report.color}30` }}>
                  <span style={{ color: report.color }}>{report.icon}</span>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-widest"
                  style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {report.label}
                </span>
              </div>

              {/* Product info */}
              <div className="flex items-start gap-3">
                <img src={p.thumbnail} alt={p.title}
                  className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-white leading-snug line-clamp-2">{p.title}</p>
                  <p className="text-[11px] mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    {p.brand} · {titleCase(p.category)}
                  </p>
                </div>
              </div>

              {/* Metric */}
              <div className="mt-4 pt-4 flex items-center justify-between"
                style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest"
                    style={{ color: 'rgba(255,255,255,0.3)' }}>
                    {report.metricLabel}
                  </p>
                  <p className="text-[20px] font-black mt-0.5" style={{ color: report.color }}>
                    {report.metric(p)}
                  </p>
                </div>
                <span className={`badge ${status.cls}`}>{status.label}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default ReportsCenter;

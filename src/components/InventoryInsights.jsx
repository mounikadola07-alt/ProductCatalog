import { motion } from 'framer-motion';
import { AlertTriangle, Package, TrendingUp, Shield, ChevronRight } from 'lucide-react';
import {
  getInventoryValue,
  getInventoryHealthScore,
  getHealthLabel,
  getStockStatus,
  formatCurrency,
  formatNumber,
  getCategoryStats,
} from '../utils';

/**
 * InventoryInsights — Dedicated section showing critical inventory intelligence.
 */
const InventoryInsights = ({ products = [] }) => {
  if (!products.length) return null;

  const healthScore = getInventoryHealthScore(products);
  const healthLabel = getHealthLabel(healthScore);
  const healthColor = healthScore >= 80 ? '#10B981' : healthScore >= 60 ? '#F59E0B' : '#EF4444';

  // Sort groups
  const lowStockProducts = products
    .filter((p) => p.stock > 0 && p.stock <= 20)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5);

  const criticalProducts = products
    .filter((p) => p.stock <= 5)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 4);

  const highestStockProducts = products
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 4);

  const highestValueProducts = products
    .map((p) => ({ ...p, invValue: getInventoryValue(p) }))
    .sort((a, b) => b.invValue - a.invValue)
    .slice(0, 4);

  const riskLevel = criticalProducts.length > 5
    ? 'High'
    : criticalProducts.length > 2
    ? 'Medium'
    : 'Low';

  const riskColor = riskLevel === 'High' ? '#EF4444' : riskLevel === 'Medium' ? '#F59E0B' : '#10B981';

  // Sub-panel component
  const InsightPanel = ({ title, icon, color, items, renderItem, emptyMsg = 'All clear' }) => (
    <div className="glass-card p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <div>
          <h3 className="text-[13px] font-semibold text-white">{title}</h3>
          <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {items.length} items
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6">
          <div className="text-3xl mb-2">✅</div>
          <p className="text-[13px]" style={{ color: 'rgba(255,255,255,0.35)' }}>{emptyMsg}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => (
            <motion.div
              key={item.id || i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 hover:bg-white/5"
            >
              <img src={item.thumbnail} alt={item.title}
                className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
                style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              {renderItem(item)}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <section className="mb-8">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)' }}>
          <AlertTriangle size={16} className="text-red-400" />
        </div>
        <div>
          <h2 className="section-heading">Inventory Intelligence</h2>
          <p className="section-sub">Stock levels, risk assessment, and inventory value analysis</p>
        </div>

        {/* Health + Risk badges */}
        <div className="ml-auto flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl text-[12px] font-semibold"
            style={{ background: `${healthColor}15`, color: healthColor, border: `1px solid ${healthColor}30` }}>
            Health: {healthScore}/100 · {healthLabel}
          </div>
          <div className="px-3 py-1.5 rounded-xl text-[12px] font-semibold hidden sm:block"
            style={{ background: `${riskColor}15`, color: riskColor, border: `1px solid ${riskColor}30` }}>
            Risk: {riskLevel}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>

        {/* Low Stock */}
        <InsightPanel
          title="Low Stock Products"
          icon={<AlertTriangle size={16} />}
          color="#F59E0B"
          items={lowStockProducts}
          emptyMsg="No low-stock items"
          renderItem={(p) => (
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium text-white truncate">{p.title}</p>
              <p className="text-[11px]" style={{ color: '#F59E0B' }}>{p.stock} units left</p>
            </div>
          )}
        />

        {/* Critical */}
        <InsightPanel
          title="Critical Products"
          icon={<Shield size={16} />}
          color="#EF4444"
          items={criticalProducts}
          emptyMsg="No critical items ✓"
          renderItem={(p) => (
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium text-white truncate">{p.title}</p>
              <p className="text-[11px]" style={{ color: '#EF4444' }}>{p.stock} unit{p.stock !== 1 ? 's' : ''} — CRITICAL</p>
            </div>
          )}
        />

        {/* Highest Stock */}
        <InsightPanel
          title="Highest Stock Products"
          icon={<Package size={16} />}
          color="#3B82F6"
          items={highestStockProducts}
          renderItem={(p) => (
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium text-white truncate">{p.title}</p>
              <p className="text-[11px]" style={{ color: '#3B82F6' }}>{formatNumber(p.stock)} units in stock</p>
            </div>
          )}
        />

        {/* Highest Value */}
        <InsightPanel
          title="Highest Value Products"
          icon={<TrendingUp size={16} />}
          color="#10B981"
          items={highestValueProducts}
          renderItem={(p) => (
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium text-white truncate">{p.title}</p>
              <p className="text-[11px]" style={{ color: '#10B981' }}>
                {formatCurrency(p.invValue)} value
              </p>
            </div>
          )}
        />
      </div>
    </section>
  );
};

export default InventoryInsights;

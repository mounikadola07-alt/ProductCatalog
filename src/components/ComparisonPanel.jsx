import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitCompare, X, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { COMPARISON_DIMS, formatCurrency, getInventoryValue, titleCase } from '../utils';

/**
 * ComparisonPanel — Side-by-side product comparison modal.
 * Props:
 *   - products: array (selected products to compare)
 *   - onRemove: fn(product)
 *   - onClose: fn
 */
const ComparisonPanel = ({ products = [], onRemove, onClose }) => {
  if (!products.length) return null;

  const getBetter = (dim, values) => {
    if (values.every((v) => v === values[0])) return null;
    const sorted = [...values].sort((a, b) => dim.better === 'higher' ? b - a : a - b);
    return sorted[0];
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <motion.div
        initial={{ scale: 0.93, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.93, y: 30, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="modal-content"
        style={{ maxWidth: 900, width: '100%' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }}>
              <GitCompare size={18} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-white">Product Comparison</h2>
              <p className="text-[12px]" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Comparing {products.length} product{products.length > 1 ? 's' : ''} side by side
              </p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors">
            <X size={18} style={{ color: 'rgba(255,255,255,0.5)' }} />
          </button>
        </div>

        {/* Product headers */}
        <div style={{ display: 'grid', gridTemplateColumns: `180px repeat(${products.length}, 1fr)`, gap: 12 }}
          className="mb-6">
          <div /> {/* label column */}
          {products.map((p) => (
            <div key={p.id} className="text-center">
              <div className="relative inline-block mb-2">
                <img src={p.thumbnail} alt={p.title}
                  className="w-20 h-20 rounded-2xl object-cover mx-auto"
                  style={{ border: '1px solid rgba(255,255,255,0.1)' }} />
                <button
                  onClick={() => onRemove?.(p)}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(239,68,68,0.8)' }}>
                  <X size={10} className="text-white" />
                </button>
              </div>
              <p className="text-[13px] font-semibold text-white leading-snug px-2 line-clamp-2">{p.title}</p>
              <p className="text-[11px] mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>{p.brand}</p>
              <span className="chip text-[10px] mt-1.5">{titleCase(p.category)}</span>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="divider" style={{ margin: '0 0 20px 0' }} />

        {/* Dimensions */}
        <div className="space-y-3">
          {COMPARISON_DIMS.map((dim) => {
            const values = products.map((p) => Number(p[dim.key]) || 0);
            const betterValue = getBetter(dim, values);

            return (
              <div key={dim.key}
                style={{
                  display: 'grid',
                  gridTemplateColumns: `180px repeat(${products.length}, 1fr)`,
                  gap: 12,
                  alignItems: 'center',
                }}
                className="py-3 rounded-xl px-3 hover:bg-white/3 transition-colors"
              >
                {/* Label */}
                <div className="text-[12px] font-semibold uppercase tracking-widest"
                  style={{ color: 'rgba(255,255,255,0.35)' }}>
                  {dim.label}
                </div>

                {/* Values */}
                {products.map((p, i) => {
                  const val = Number(p[dim.key]) || 0;
                  const isBest = betterValue !== null && val === betterValue;
                  const isWorst = betterValue !== null && !isBest;

                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="text-center py-2 rounded-xl"
                      style={{
                        background: isBest ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.03)',
                        border: isBest ? '1px solid rgba(16,185,129,0.25)' : '1px solid rgba(255,255,255,0.05)',
                      }}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-[15px] font-bold"
                          style={{ color: isBest ? '#34d399' : '#fff' }}>
                          {dim.format(val)}
                        </span>
                        {isBest && <TrendingUp size={12} className="text-emerald-400" />}
                        {isWorst && products.length > 1 && <TrendingDown size={12} style={{ color: 'rgba(255,255,255,0.25)' }} />}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            );
          })}

          {/* Inventory Value row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `180px repeat(${products.length}, 1fr)`,
              gap: 12,
              alignItems: 'center',
            }}
            className="py-3 rounded-xl px-3 hover:bg-white/3 transition-colors"
          >
            <div className="text-[12px] font-semibold uppercase tracking-widest"
              style={{ color: 'rgba(255,255,255,0.35)' }}>
              Inventory Value
            </div>
            {products.map((p) => (
              <div key={p.id} className="text-center py-2 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="text-[15px] font-bold text-white">
                  {formatCurrency(getInventoryValue(p))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer note */}
        {products.length < 4 && (
          <div className="mt-6 p-4 rounded-xl text-center"
            style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)' }}>
            <p className="text-[13px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
              💡 Hover over products in the grid and click <strong className="text-white">Compare</strong> to add more (up to 4)
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ComparisonPanel;

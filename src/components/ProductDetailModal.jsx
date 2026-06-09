import { motion } from 'framer-motion';
import { X, Star, Package, Tag, GitCompare, Check, ExternalLink } from 'lucide-react';
import { getStockStatus, getInventoryValue, formatCurrency, getDiscountedPrice, titleCase } from '../utils';

/**
 * ProductDetailModal — Full product detail glassmorphism modal.
 */
const ProductDetailModal = ({ product, onClose, onCompare, isCompared }) => {
  if (!product) return null;

  const status = getStockStatus(product.stock);
  const discountedPrice = getDiscountedPrice(product);
  const hasDiscount = product.discountPercentage > 0.5;
  const invValue = getInventoryValue(product);

  const stars = Array.from({ length: 5 }, (_, i) => ({
    filled: i < Math.floor(product.rating),
    half: !( i < Math.floor(product.rating)) && i < product.rating,
  }));

  const specs = [
    { label: 'Brand', value: product.brand || 'N/A' },
    { label: 'Category', value: titleCase(product.category || '') },
    { label: 'SKU', value: `#${product.id?.toString().padStart(4, '0')}` },
    { label: 'Stock', value: `${product.stock} units` },
    { label: 'Inventory Value', value: formatCurrency(invValue) },
    { label: 'Return Policy', value: product.returnPolicy || '30 day returns' },
    { label: 'Warranty', value: product.warrantyInformation || '1 Year Warranty' },
    { label: 'Min Order', value: product.minimumOrderQuantity ? `${product.minimumOrderQuantity} units` : '1 unit' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <motion.div
        initial={{ scale: 0.92, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 30, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="modal-content"
        style={{ maxWidth: 760 }}
      >
        {/* Close */}
        <div className="flex items-center justify-between mb-6">
          <span className="chip">{titleCase(product.category)}</span>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors">
            <X size={18} style={{ color: 'rgba(255,255,255,0.5)' }} />
          </button>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Image */}
          <div className="relative rounded-2xl overflow-hidden"
            style={{ aspectRatio: '1', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <img src={product.thumbnail} alt={product.title}
              className="w-full h-full object-contain p-4"
              onError={(e) => { e.target.src = ''; e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-6xl">📦</div>'; }}
            />
            {hasDiscount && (
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-[12px] font-bold text-white"
                style={{ background: 'rgba(239,68,68,0.85)' }}>
                -{product.discountPercentage?.toFixed(0)}% OFF
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-widest mb-1"
                style={{ color: 'rgba(255,255,255,0.35)' }}>{product.brand}</p>
              <h2 className="text-[20px] font-black text-white leading-snug"
                style={{ letterSpacing: '-0.02em' }}>
                {product.title}
              </h2>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {stars.map((s, i) => (
                  <span key={i} style={{ fontSize: 16, color: s.filled || s.half ? '#F59E0B' : 'rgba(255,255,255,0.15)' }}>
                    {s.half ? '⭐' : '★'}
                  </span>
                ))}
              </div>
              <span className="text-[14px] font-semibold text-white">{product.rating?.toFixed(1)}</span>
              <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.35)' }}>
                ({product.reviews?.length || 0} reviews)
              </span>
            </div>

            {/* Price */}
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-[32px] font-black text-white" style={{ letterSpacing: '-0.03em' }}>
                  ${discountedPrice.toFixed(2)}
                </span>
                {hasDiscount && (
                  <span className="text-[18px] line-through" style={{ color: 'rgba(255,255,255,0.3)' }}>
                    ${product.price}
                  </span>
                )}
              </div>
              <p className="text-[12px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Inventory Value: <span className="font-semibold text-white">{formatCurrency(invValue)}</span>
              </p>
            </div>

            {/* Status */}
            <div className="flex items-center gap-3">
              <span className={`badge ${status.cls}`}>{status.label}</span>
              <span className="text-[13px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
                {product.stock} units available
              </span>
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
                {product.description}
              </p>
            )}

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <span key={tag} className="chip" style={{ fontSize: 11 }}>{tag}</span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 mt-auto">
              <button onClick={onCompare}
                className="btn-ghost flex-1 justify-center gap-2">
                {isCompared ? <Check size={15} className="text-blue-400" /> : <GitCompare size={15} />}
                {isCompared ? 'In Comparison' : 'Add to Compare'}
              </button>
            </div>
          </div>
        </div>

        {/* Specs table */}
        <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <p className="text-[11px] font-semibold uppercase tracking-widest mb-4"
            style={{ color: 'rgba(255,255,255,0.3)' }}>Product Specifications</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
            {specs.map(({ label, value }) => (
              <div key={label} className="p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5"
                  style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</p>
                <p className="text-[13px] font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews preview */}
        {product.reviews?.length > 0 && (
          <div className="mt-5 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <p className="text-[11px] font-semibold uppercase tracking-widest mb-3"
              style={{ color: 'rgba(255,255,255,0.3)' }}>Customer Reviews</p>
            <div className="space-y-3">
              {product.reviews.slice(0, 2).map((review, i) => (
                <div key={i} className="p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex gap-0.5">
                      {Array.from({ length: review.rating }, (_, j) => (
                        <span key={j} style={{ fontSize: 11, color: '#F59E0B' }}>★</span>
                      ))}
                    </div>
                    <span className="text-[12px] font-semibold text-white">{review.reviewerName}</span>
                  </div>
                  <p className="text-[12px]" style={{ color: 'rgba(255,255,255,0.5)' }}>{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ProductDetailModal;

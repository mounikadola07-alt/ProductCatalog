import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Package, Plus, Check, Eye, ChevronDown } from 'lucide-react';
import { getStockStatus, getInventoryValue, formatCurrency, getDiscountedPrice } from '../utils';

/**
 * StarRating — Renders star icons for a given rating.
 */
const StarRating = ({ rating, size = 12 }) => {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.floor(rating);
    const half = !filled && i < rating;
    return { filled, half };
  });
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((s, i) => (
        <span key={i} style={{ fontSize: size, color: s.filled || s.half ? '#F59E0B' : 'rgba(255,255,255,0.15)' }}>
          {s.half ? '½' : '★'}
        </span>
      ))}
    </div>
  );
};

/**
 * ProductCard — Premium Apple-style product card.
 * Props:
 *   - product: object
 *   - isSelected: bool (for comparison)
 *   - onToggleSelect: fn
 *   - onViewDetail: fn
 */
const ProductCard = ({ product, isSelected, onToggleSelect, onViewDetail }) => {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);

  const status = getStockStatus(product.stock);
  const invValue = getInventoryValue(product);
  const discountedPrice = getDiscountedPrice(product);
  const hasDiscount = product.discountPercentage > 0.5;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10, scale: 0.97 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative overflow-hidden flex flex-col"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: isSelected
          ? '1px solid rgba(59,130,246,0.5)'
          : '1px solid rgba(255,255,255,0.08)',
        borderRadius: 20,
        backdropFilter: 'blur(20px)',
        boxShadow: hovered
          ? '0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)'
          : '0 4px 20px rgba(0,0,0,0.2)',
        transition: 'box-shadow 0.3s ease, border-color 0.2s ease',
        cursor: 'pointer',
      }}
      id={`product-${product.id}`}
    >
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute top-3 left-3 z-20 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: '#3B82F6', boxShadow: '0 0 12px rgba(59,130,246,0.6)' }}>
          <Check size={12} className="text-white" />
        </div>
      )}

      {/* Discount badge */}
      {hasDiscount && (
        <div className="absolute top-3 right-3 z-20 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
          style={{ background: 'rgba(239,68,68,0.85)', backdropFilter: 'blur(8px)' }}>
          -{product.discountPercentage?.toFixed(0)}%
        </div>
      )}

      {/* Image */}
      <div
        className="relative overflow-hidden"
        style={{ aspectRatio: '16/10', background: 'rgba(255,255,255,0.03)' }}
        onClick={() => onViewDetail?.(product)}
      >
        {!imgError ? (
          <img
            src={product.thumbnail}
            alt={product.title}
            className="w-full h-full object-cover"
            style={{
              transform: hovered ? 'scale(1.06)' : 'scale(1)',
              transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            }}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package size={40} style={{ color: 'rgba(255,255,255,0.15)' }} />
          </div>
        )}
        {/* Gradient overlay at bottom */}
        <div className="absolute inset-x-0 bottom-0 h-16"
          style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.5))' }} />

        {/* Hover overlay */}
        <motion.div
          animate={{ opacity: hovered ? 1 : 0 }}
          className="absolute inset-0 flex items-center justify-center gap-2"
          style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); onViewDetail?.(product); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold text-white"
            style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            <Eye size={14} /> View
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onToggleSelect?.(product); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold"
            style={{
              background: isSelected ? 'rgba(59,130,246,0.5)' : 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff',
            }}
          >
            {isSelected ? <Check size={14} /> : <Plus size={14} />}
            {isSelected ? 'Selected' : 'Compare'}
          </button>
        </motion.div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2.5 flex-1">
        {/* Category + Brand */}
        <div className="flex items-center gap-2">
          <span className="chip text-[10px]" style={{ padding: '2px 8px' }}>
            {product.category}
          </span>
          {product.brand && (
            <span className="text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.35)' }}>
              {product.brand}
            </span>
          )}
        </div>

        {/* Title */}
        <h3
          className="text-[14px] font-semibold text-white leading-snug line-clamp-2"
          style={{ letterSpacing: '-0.01em' }}
          onClick={() => onViewDetail?.(product)}
        >
          {product.title}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.4)' }}>
            {product.rating?.toFixed(1)}
          </span>
        </div>

        {/* Price + Status */}
        <div className="flex items-center justify-between mt-auto pt-1">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[18px] font-black text-white">
                ${discountedPrice.toFixed(0)}
              </span>
              {hasDiscount && (
                <span className="text-[12px] line-through" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  ${product.price}
                </span>
              )}
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Inv: {formatCurrency(invValue)}
            </div>
          </div>

          <div>
            <span className={`badge ${status.cls}`}>
              {status.label}
            </span>
            <div className="text-[10px] text-center mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
              {product.stock} units
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;

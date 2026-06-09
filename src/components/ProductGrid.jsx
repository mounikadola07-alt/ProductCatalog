import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, GitCompare, ChevronDown } from 'lucide-react';
import ProductCard from './ProductCard';
import ProductDetailModal from './ProductDetailModal';

/**
 * ProductGrid — Apple-style animated product grid with empty state.
 * Props:
 *   - products: array (filtered)
 *   - allProductsCount: number (total before filter)
 *   - selectedForCompare: array
 *   - onToggleCompare: fn(product)
 *   - onOpenComparison: fn
 */
const ProductGrid = ({
  products = [],
  allProductsCount = 0,
  selectedForCompare = [],
  onToggleCompare,
  onOpenComparison,
}) => {
  const [viewProduct, setViewProduct] = useState(null);
  const [visibleCount, setVisibleCount] = useState(12);

  const visible = products.slice(0, visibleCount);
  const hasMore = visibleCount < products.length;

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.04 } },
  };

  return (
    <section className="mb-12">
      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)' }}>
            <Package size={16} className="text-blue-400" />
          </div>
          <div>
            <h2 className="section-heading">Product Intelligence</h2>
            <p className="section-sub">
              Showing {products.length} of {allProductsCount} products
            </p>
          </div>
        </div>

        {/* Compare button */}
        {selectedForCompare.length > 0 && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={onOpenComparison}
            id="open-comparison-btn"
            className="btn-primary"
          >
            <GitCompare size={15} />
            Compare ({selectedForCompare.length})
          </motion.button>
        )}
      </div>

      {/* Empty state */}
      <AnimatePresence mode="wait">
        {products.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-24 glass-card"
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-[20px] font-bold text-white mb-2">No Products Found</h3>
            <p className="text-[14px] max-w-xs text-center" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Try adjusting your search query or clearing some filters to see results.
            </p>
            <div className="mt-6 px-6 py-2.5 rounded-xl text-[13px] font-semibold"
              style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.25)' }}>
              {allProductsCount} products available in total
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            className="product-grid"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {visible.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSelected={selectedForCompare.some((p) => p.id === product.id)}
                onToggleSelect={onToggleCompare}
                onViewDetail={setViewProduct}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Load more */}
      {hasMore && (
        <div className="flex justify-center mt-8">
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={() => setVisibleCount((c) => c + 12)}
            id="load-more-btn"
            className="btn-ghost gap-2"
            style={{ padding: '12px 32px' }}
          >
            <ChevronDown size={16} />
            Load More · {products.length - visibleCount} remaining
          </motion.button>
        </div>
      )}

      {/* Product Detail Modal */}
      <AnimatePresence>
        {viewProduct && (
          <ProductDetailModal
            product={viewProduct}
            onClose={() => setViewProduct(null)}
            onCompare={() => { onToggleCompare?.(viewProduct); setViewProduct(null); }}
            isCompared={selectedForCompare.some((p) => p.id === viewProduct.id)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default ProductGrid;

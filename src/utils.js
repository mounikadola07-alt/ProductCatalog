/**
 * utils.js — Utility functions for Commerce Intelligence Platform
 * Pure helper functions for data calculations, formatting, and analysis.
 */

// ========================
// FORMATTING UTILITIES
// ========================

/**
 * Format a number as a currency string (USD)
 * @param {number} value
 * @returns {string}
 */
export const formatCurrency = (value) => {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${Number(value).toFixed(2)}`;
};

/**
 * Format a large number with commas
 * @param {number} n
 * @returns {string}
 */
export const formatNumber = (n) =>
  new Intl.NumberFormat('en-US').format(Math.round(n));

/**
 * Format a percentage
 * @param {number} n
 * @param {number} decimals
 * @returns {string}
 */
export const formatPercent = (n, decimals = 1) => `${Number(n).toFixed(decimals)}%`;

/**
 * Format a relative timestamp
 * @param {Date|string} date
 * @returns {string}
 */
export const formatRelativeTime = (date) => {
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

/**
 * Capitalize first letter of each word
 * @param {string} str
 * @returns {string}
 */
export const titleCase = (str) =>
  str.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

// ========================
// INVENTORY CALCULATIONS
// ========================

/**
 * Calculate the total inventory value of a product
 * inventoryValue = price * stock
 * @param {object} product
 * @returns {number}
 */
export const getInventoryValue = (product) =>
  (product.price || 0) * (product.stock || 0);

/**
 * Get the effective discounted price
 * @param {object} product
 * @returns {number}
 */
export const getDiscountedPrice = (product) =>
  product.price * (1 - (product.discountPercentage || 0) / 100);

/**
 * Compute total inventory value across all products
 * @param {Array} products
 * @returns {number}
 */
export const getTotalInventoryValue = (products) =>
  products.reduce((sum, p) => sum + getInventoryValue(p), 0);

/**
 * Get stock status label and class
 * @param {number} stock
 * @returns {{ label: string, cls: string, color: string }}
 */
export const getStockStatus = (stock) => {
  if (stock === 0)   return { label: 'Out of Stock', cls: 'badge-outofstock', color: '#9ca3af' };
  if (stock <= 5)    return { label: 'Critical',     cls: 'badge-critical',   color: '#ef4444' };
  if (stock <= 20)   return { label: 'Low Stock',    cls: 'badge-low',        color: '#f59e0b' };
  return               { label: 'Healthy',          cls: 'badge-healthy',    color: '#10b981' };
};

/**
 * Compute an inventory health score (0–100)
 * Based on ratio of healthy/low-stock products.
 * @param {Array} products
 * @returns {number}
 */
export const getInventoryHealthScore = (products) => {
  if (!products.length) return 0;
  const scored = products.map((p) => {
    if (p.stock === 0)  return 0;
    if (p.stock <= 5)   return 30;
    if (p.stock <= 20)  return 60;
    return 100;
  });
  return Math.round(scored.reduce((a, b) => a + b, 0) / scored.length);
};

/**
 * Classify health score label
 * @param {number} score
 * @returns {string}
 */
export const getHealthLabel = (score) => {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Good';
  if (score >= 55) return 'Fair';
  if (score >= 35) return 'At Risk';
  return 'Critical';
};

// ========================
// ANALYTICS CALCULATIONS
// ========================

/**
 * Group products by category and aggregate stats
 * @param {Array} products
 * @returns {Array<{ category, count, totalValue, avgRating, avgDiscount }>}
 */
export const getCategoryStats = (products) => {
  const map = {};
  products.forEach((p) => {
    const cat = p.category || 'Unknown';
    if (!map[cat]) {
      map[cat] = { category: cat, count: 0, totalValue: 0, totalRating: 0, totalDiscount: 0 };
    }
    map[cat].count += 1;
    map[cat].totalValue += getInventoryValue(p);
    map[cat].totalRating += p.rating || 0;
    map[cat].totalDiscount += p.discountPercentage || 0;
  });
  return Object.values(map).map((c) => ({
    ...c,
    avgRating: c.count ? +(c.totalRating / c.count).toFixed(2) : 0,
    avgDiscount: c.count ? +(c.totalDiscount / c.count).toFixed(2) : 0,
  })).sort((a, b) => b.totalValue - a.totalValue);
};

/**
 * Build simulated monthly inventory value data (last 12 months)
 * Uses the current total value as anchor, then simulates trend.
 * @param {number} totalValue
 * @returns {Array<{ month, value }>}
 */
export const getMonthlyData = (totalValue) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const mIdx = (now.getMonth() - 11 + i + 12) % 12;
    // Simulate gradual growth with slight noise
    const factor = 0.72 + (i / 11) * 0.28 + (Math.sin(i * 0.9) * 0.04);
    return { month: months[mIdx], value: Math.round(totalValue * factor) };
  });
};

/**
 * Build health trend data (last 12 months)
 * @param {number} baseScore
 * @returns {Array<{ month, score }>}
 */
export const getHealthTrendData = (baseScore) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const mIdx = (now.getMonth() - 11 + i + 12) % 12;
    const noise = Math.sin(i * 1.2) * 5;
    return { month: months[mIdx], score: Math.min(100, Math.max(50, Math.round(baseScore - 12 + i * 1.2 + noise))) };
  });
};

// ========================
// INSIGHTS GENERATION
// ========================

/**
 * Generate intelligent business insights from product data
 * @param {Array} products
 * @param {Array} categoryStats
 * @returns {Array<{ icon, text, type }>}
 */
export const generateInsights = (products, categoryStats) => {
  if (!products.length || !categoryStats.length) return [];

  const insights = [];
  const totalValue = getTotalInventoryValue(products);
  const top = categoryStats[0];

  // Top category insight
  if (top && totalValue > 0) {
    const pct = ((top.totalValue / totalValue) * 100).toFixed(1);
    insights.push({
      icon: '📊',
      text: `${titleCase(top.category)} contributes ${pct}% of total inventory value — your highest-value category.`,
      type: 'info',
    });
  }

  // Highest rated category
  const byRating = [...categoryStats].sort((a, b) => b.avgRating - a.avgRating)[0];
  if (byRating) {
    insights.push({
      icon: '⭐',
      text: `${titleCase(byRating.category)} has the highest average rating of ${byRating.avgRating}/5 across all categories.`,
      type: 'positive',
    });
  }

  // Low stock warning
  const lowStockCount = products.filter((p) => p.stock <= 20 && p.stock > 0).length;
  const criticalCount = products.filter((p) => p.stock <= 5).length;
  if (lowStockCount > 0) {
    insights.push({
      icon: '⚠️',
      text: `${lowStockCount} products require inventory attention, including ${criticalCount} critical items with ≤5 units.`,
      type: 'warning',
    });
  }

  // Best discount category
  const byDiscount = [...categoryStats].sort((a, b) => b.avgDiscount - a.avgDiscount)[0];
  if (byDiscount) {
    insights.push({
      icon: '🏷️',
      text: `${titleCase(byDiscount.category)} offers the highest average discount of ${byDiscount.avgDiscount.toFixed(1)}%, maximizing buyer value.`,
      type: 'info',
    });
  }

  // Portfolio diversity
  insights.push({
    icon: '🌐',
    text: `Portfolio spans ${categoryStats.length} distinct categories with ${products.length} total SKUs in active inventory.`,
    type: 'info',
  });

  // Health score insight
  const score = getInventoryHealthScore(products);
  if (score >= 80) {
    insights.push({
      icon: '✅',
      text: `Inventory health score of ${score}/100 — operations are running at optimal performance levels.`,
      type: 'positive',
    });
  } else {
    insights.push({
      icon: '📉',
      text: `Inventory health at ${score}/100 — strategic restocking is recommended to improve overall supply chain resilience.`,
      type: 'warning',
    });
  }

  return insights;
};

// ========================
// ACTIVITY GENERATION
// ========================

const ACTIVITY_TYPES = [
  { action: 'Stock Updated', icon: '📦', color: '#3B82F6' },
  { action: 'Price Adjusted', icon: '💰', color: '#10B981' },
  { action: 'Low Stock Alert', icon: '⚠️', color: '#F59E0B' },
  { action: 'New Listing', icon: '🆕', color: '#8B5CF6' },
  { action: 'Discount Applied', icon: '🏷️', color: '#EF4444' },
  { action: 'Rating Received', icon: '⭐', color: '#F59E0B' },
];

/**
 * Generate simulated recent activity feed from products
 * @param {Array} products
 * @param {number} count
 * @returns {Array}
 */
export const generateActivityFeed = (products, count = 10) => {
  if (!products.length) return [];
  const shuffled = [...products].sort(() => Math.random() - 0.5).slice(0, count);
  return shuffled.map((p, i) => {
    const type = ACTIVITY_TYPES[i % ACTIVITY_TYPES.length];
    const minsAgo = i * 8 + Math.floor(Math.random() * 15);
    return {
      id: `${p.id}-${i}`,
      product: p.title,
      image: p.thumbnail,
      ...type,
      timestamp: new Date(Date.now() - minsAgo * 60 * 1000),
    };
  });
};

// ========================
// SEARCH UTILITIES
// ========================

/**
 * Search products across multiple fields
 * @param {Array} products
 * @param {string} query
 * @returns {Array}
 */
export const searchProducts = (products, query) => {
  if (!query.trim()) return products;
  const q = query.toLowerCase();
  return products.filter(
    (p) =>
      p.title?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.tags?.some?.((t) => t.toLowerCase().includes(q))
  );
};

/**
 * Get unique brands from products array
 * @param {Array} products
 * @returns {string[]}
 */
export const getUniqueBrands = (products) =>
  [...new Set(products.map((p) => p.brand).filter(Boolean))].sort();

/**
 * Get unique categories from products array
 * @param {Array} products
 * @returns {string[]}
 */
export const getUniqueCategories = (products) =>
  [...new Set(products.map((p) => p.category).filter(Boolean))].sort();

// ========================
// COMPARISON HELPERS
// ========================

/**
 * Get comparison dimension config for product comparison panel
 */
export const COMPARISON_DIMS = [
  { key: 'price',              label: 'Price',       format: (v) => `$${Number(v).toFixed(2)}`, better: 'lower' },
  { key: 'rating',             label: 'Rating',      format: (v) => `${Number(v).toFixed(1)} ★`,  better: 'higher' },
  { key: 'stock',              label: 'Stock',       format: (v) => formatNumber(v),              better: 'higher' },
  { key: 'discountPercentage', label: 'Discount',    format: (v) => `${Number(v).toFixed(1)}%`,   better: 'higher' },
];

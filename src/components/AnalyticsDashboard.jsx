import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { BarChart2, TrendingUp, PieChart as PieIcon, Activity } from 'lucide-react';
import {
  getCategoryStats,
  getMonthlyData,
  getHealthTrendData,
  getTotalInventoryValue,
  getInventoryHealthScore,
  formatCurrency,
  titleCase,
} from '../utils';

// ========================
// CUSTOM TOOLTIP
// ========================
const CustomTooltip = ({ active, payload, label, prefix = '', suffix = '', formatter }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: 'rgba(8,8,12,0.97)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 12,
      padding: '10px 14px',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
    }}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
        {label}
      </p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color || '#fff', fontSize: 14, fontWeight: 700, marginBottom: 2 }}>
          {entry.name}: {formatter ? formatter(entry.value) : `${prefix}${entry.value}${suffix}`}
        </p>
      ))}
    </div>
  );
};

// ========================
// CHART CARD WRAPPER
// ========================
const ChartCard = ({ title, subtitle, icon, children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className={`glass-card p-6 ${className}`}
  >
    <div className="flex items-center gap-3 mb-5">
      <div className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
        {icon}
      </div>
      <div>
        <h3 className="text-[14px] font-700 text-white font-semibold">{title}</h3>
        {subtitle && <p className="text-[12px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{subtitle}</p>}
      </div>
    </div>
    {children}
  </motion.div>
);

// PIE CHART COLORS
const PIE_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#EF4444', '#6366F1', '#14B8A6', '#F97316'];

// ========================
// CHART 1 — MONTHLY INVENTORY VALUE (AREA)
// ========================
const InventoryValueChart = ({ data }) => (
  <ChartCard
    title="Monthly Inventory Value"
    subtitle="12-month trend with growth trajectory"
    icon={<TrendingUp size={16} className="text-blue-400" />}
    className="col-span-2"
  >
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
        <Tooltip content={<CustomTooltip formatter={(v) => formatCurrency(v)} />} />
        <Area type="monotone" dataKey="value" name="Inventory Value"
          stroke="#3B82F6" strokeWidth={2.5}
          fill="url(#areaGradient)"
          dot={false}
          activeDot={{ r: 5, fill: '#3B82F6', stroke: '#fff', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  </ChartCard>
);

// ========================
// CHART 2 — CATEGORY DISTRIBUTION (PIE)
// ========================
const CategoryPieChart = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
    if (percent < 0.06) return null;
    const RADIAN = Math.PI / 180;
    const r = outerRadius + 22;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="rgba(255,255,255,0.55)" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central"
        style={{ fontSize: 10, fontWeight: 600 }}>
        {titleCase(name)} ({(percent * 100).toFixed(0)}%)
      </text>
    );
  };

  return (
    <ChartCard
      title="Category Distribution"
      subtitle="Inventory value by category"
      icon={<PieIcon size={16} className="text-purple-400" />}
    >
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%" cy="50%"
            innerRadius={55} outerRadius={90}
            dataKey="totalValue"
            nameKey="category"
            paddingAngle={2}
            labelLine={false}
            label={renderCustomLabel}
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={PIE_COLORS[i % PIE_COLORS.length]}
                opacity={activeIndex === null || activeIndex === i ? 1 : 0.5}
                style={{ transition: 'opacity 0.2s', cursor: 'pointer', filter: activeIndex === i ? 'brightness(1.3)' : 'none' }}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip formatter={(v) => formatCurrency(v)} />} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

// ========================
// CHART 3 — PRODUCTS PER CATEGORY (BAR)
// ========================
const ProductsBarChart = ({ data }) => (
  <ChartCard
    title="Products Per Category"
    subtitle="SKU count by category"
    icon={<BarChart2 size={16} className="text-green-400" />}
    className="col-span-2"
  >
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#10B981" stopOpacity={0.4} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis dataKey="category" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }}
          axisLine={false} tickLine={false}
          tickFormatter={(v) => titleCase(v).slice(0, 10)}
          angle={-35} textAnchor="end" interval={0} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip suffix=" products" />} />
        <Bar dataKey="count" name="Products" fill="url(#barGrad)" radius={[6, 6, 0, 0]}
          maxBarSize={45}
        />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

// ========================
// CHART 4 — HEALTH TREND (LINE)
// ========================
const HealthTrendChart = ({ data }) => (
  <ChartCard
    title="Inventory Health Trend"
    subtitle="12-month health score progression"
    icon={<Activity size={16} className="text-emerald-400" />}
  >
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="lineGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[40, 100]} tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip suffix="/100" />} />
        <Line type="monotone" dataKey="score" name="Health Score" stroke="#10B981" strokeWidth={2.5}
          dot={{ fill: '#10B981', r: 3, stroke: 'none' }}
          activeDot={{ r: 5, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </ChartCard>
);

// ========================
// CHART 5 — RATINGS BY CATEGORY (BAR)
// ========================
const RatingsChart = ({ data }) => (
  <ChartCard
    title="Ratings Analytics"
    subtitle="Average product rating by category"
    icon={<TrendingUp size={16} className="text-yellow-400" />}
  >
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
        <defs>
          <linearGradient id="ratingGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity={0.3} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
        <XAxis type="number" domain={[0, 5]} tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }}
          axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="category" tick={{ fill: 'rgba(255,255,255,0.45)', fontSize: 10 }}
          axisLine={false} tickLine={false}
          tickFormatter={(v) => titleCase(v).slice(0, 12)}
          width={58} />
        <Tooltip content={<CustomTooltip suffix=" ★" />} />
        <Bar dataKey="avgRating" name="Avg Rating" fill="url(#ratingGrad)" radius={[0, 4, 4, 0]} maxBarSize={20} />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

// ========================
// CHART 6 — DISCOUNT INTELLIGENCE (LINE)
// ========================
const DiscountChart = ({ data }) => (
  <ChartCard
    title="Discount Intelligence"
    subtitle="Average discount percentage by category"
    icon={<Activity size={16} className="text-pink-400" />}
  >
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 50 }}>
        <defs>
          <linearGradient id="discountGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EC4899" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#EC4899" stopOpacity={0.3} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis dataKey="category" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }}
          axisLine={false} tickLine={false}
          tickFormatter={(v) => titleCase(v).slice(0, 8)}
          angle={-40} textAnchor="end" interval={0} />
        <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }}
          axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip suffix="%" />} />
        <Bar dataKey="avgDiscount" name="Avg Discount" fill="url(#discountGrad)" radius={[5, 5, 0, 0]} maxBarSize={35} />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

// ========================
// ANALYTICS DASHBOARD (MAIN)
// ========================
const AnalyticsDashboard = ({ products = [] }) => {
  const categoryStats = getCategoryStats(products);
  const totalValue = getTotalInventoryValue(products);
  const healthScore = getInventoryHealthScore(products);
  const monthlyData = getMonthlyData(totalValue);
  const healthData = getHealthTrendData(healthScore);

  const [activeTab, setActiveTab] = useState('overview');
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'categories', label: 'Categories' },
    { id: 'performance', label: 'Performance' },
  ];

  if (!products.length) return null;

  return (
    <section className="mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.25)' }}>
            <BarChart2 size={16} className="text-purple-400" />
          </div>
          <div>
            <h2 className="section-heading">Analytics Dashboard</h2>
            <p className="section-sub">Enterprise-grade business intelligence charts</p>
          </div>
        </div>

        {/* Tab pills */}
        <div className="hidden sm:flex items-center gap-1 p-1 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          {tabs.map((tab) => (
            <button key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-1.5 rounded-lg text-[12px] font-semibold transition-all duration-200"
              style={{
                background: activeTab === tab.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.4)',
                border: activeTab === tab.id ? '1px solid rgba(255,255,255,0.12)' : '1px solid transparent',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: 20 }}>
        <div style={{ gridColumn: 'span 2', minWidth: 0 }}>
          <InventoryValueChart data={monthlyData} />
        </div>
        <CategoryPieChart data={categoryStats} />
        <div style={{ gridColumn: 'span 2', minWidth: 0 }}>
          <ProductsBarChart data={categoryStats} />
        </div>
        <HealthTrendChart data={healthData} />
        <RatingsChart data={categoryStats} />
        <DiscountChart data={categoryStats} />
      </div>
    </section>
  );
};

export default AnalyticsDashboard;

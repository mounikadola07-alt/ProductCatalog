import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { generateActivityFeed, formatRelativeTime } from '../utils';

/**
 * RecentActivity — Animated timeline of simulated product activity.
 */
const RecentActivity = ({ products = [] }) => {
  // Stable memoized feed (seeded from products, won't re-randomize on filter changes)
  const feed = useMemo(() => generateActivityFeed(products, 8), [products.length]);

  if (!feed.length) return null;

  return (
    <section className="mb-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)' }}>
          <Activity size={16} className="text-blue-400" />
        </div>
        <div>
          <h2 className="section-heading">Recent Activity</h2>
          <p className="section-sub">Latest product and inventory events</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#10B981' }} />
          <span className="text-[12px] font-medium" style={{ color: '#10B981' }}>Live Feed</span>
        </div>
      </div>

      {/* Timeline card */}
      <div className="glass-card p-6">
        <div className="relative">
          {/* Timeline vertical line */}
          <div className="absolute left-[19px] top-10 bottom-0 w-px"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 100%)' }} />

          <div className="space-y-1">
            {feed.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07, duration: 0.4 }}
                className="relative flex items-start gap-4 p-3 rounded-xl transition-colors duration-200 hover:bg-white/4 group"
              >
                {/* Timeline dot */}
                <div
                  className="relative z-10 w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
                  style={{
                    background: `${item.color}15`,
                    border: `1px solid ${item.color}30`,
                    boxShadow: `0 0 12px ${item.color}20`,
                  }}
                >
                  {item.icon}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold" style={{ color: item.color }}>
                          {item.action}
                        </span>
                        <span className="text-[12px] text-white font-medium truncate">
                          {item.product}
                        </span>
                      </div>
                      <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
                        {formatRelativeTime(item.timestamp)}
                      </p>
                    </div>

                    {/* Product thumbnail */}
                    <img
                      src={item.image}
                      alt={item.product}
                      className="w-10 h-10 rounded-xl object-cover flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                      style={{ border: '1px solid rgba(255,255,255,0.07)' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RecentActivity;

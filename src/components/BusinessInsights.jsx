import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { generateInsights, getCategoryStats } from '../utils';

/**
 * BusinessInsights — AI-generated intelligent business insight cards.
 */
const BusinessInsights = ({ products = [] }) => {
  const categoryStats = useMemo(() => getCategoryStats(products), [products]);
  const insights = useMemo(
    () => generateInsights(products, categoryStats),
    [products, categoryStats]
  );

  if (!insights.length) return null;

  const typeConfig = {
    positive: { border: 'rgba(16,185,129,0.2)', bg: 'rgba(16,185,129,0.06)', dot: '#10B981' },
    warning:  { border: 'rgba(245,158,11,0.2)',  bg: 'rgba(245,158,11,0.06)',  dot: '#F59E0B' },
    info:     { border: 'rgba(59,130,246,0.2)',  bg: 'rgba(59,130,246,0.06)',  dot: '#3B82F6' },
  };

  return (
    <section className="mb-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.25)' }}>
          <Lightbulb size={16} className="text-yellow-400" />
        </div>
        <div>
          <h2 className="section-heading">Business Insights</h2>
          <p className="section-sub">AI-generated intelligence from your product data</p>
        </div>
        <div className="ml-auto px-3 py-1 rounded-full text-[11px] font-semibold"
          style={{ background: 'rgba(245,158,11,0.1)', color: '#FBB24F', border: '1px solid rgba(245,158,11,0.2)' }}>
          {insights.length} insights
        </div>
      </div>

      {/* Insight grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
        {insights.map((insight, i) => {
          const cfg = typeConfig[insight.type] || typeConfig.info;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.45 }}
              whileHover={{ scale: 1.01, transition: { duration: 0.15 } }}
              className="flex items-start gap-4 p-4 rounded-2xl"
              style={{
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                backdropFilter: 'blur(12px)',
              }}
            >
              {/* Icon bubble */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                {insight.icon}
              </div>

              {/* Text */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
                  <span className="text-[10px] font-semibold uppercase tracking-widest"
                    style={{ color: cfg.dot }}>
                    {insight.type === 'positive' ? 'Positive Signal' : insight.type === 'warning' ? 'Attention Needed' : 'Intelligence'}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>
                  {insight.text}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default BusinessInsights;

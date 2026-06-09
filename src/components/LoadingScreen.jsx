/**
 * LoadingScreen — Premium skeleton loader for the initial data fetch.
 */
const SkeletonCard = () => (
  <div className="rounded-2xl overflow-hidden"
    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
    {/* Image skeleton */}
    <div className="skeleton" style={{ height: 160 }} />
    <div className="p-4 space-y-2.5">
      <div className="skeleton h-3 w-20 rounded" />
      <div className="skeleton h-4 w-full rounded" />
      <div className="skeleton h-4 w-4/5 rounded" />
      <div className="skeleton h-3 w-24 rounded" />
      <div className="flex justify-between items-center pt-2">
        <div className="skeleton h-6 w-16 rounded" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
    </div>
  </div>
);

const SkeletonKPI = () => (
  <div className="rounded-2xl p-5"
    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
    <div className="flex items-center justify-between mb-4">
      <div className="skeleton w-11 h-11 rounded-xl" />
      <div className="skeleton h-5 w-14 rounded-full" />
    </div>
    <div className="skeleton h-3 w-24 rounded mb-2" />
    <div className="skeleton h-7 w-28 rounded" />
    <div className="skeleton h-3 w-20 rounded mt-2" />
    <div className="skeleton h-1 w-full rounded mt-3" />
  </div>
);

const SkeletonChart = ({ height = 220, wide = false }) => (
  <div className="rounded-2xl p-6"
    style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.07)',
      gridColumn: wide ? 'span 2' : 'span 1',
    }}>
    <div className="flex items-center gap-3 mb-5">
      <div className="skeleton w-8 h-8 rounded-lg" />
      <div>
        <div className="skeleton h-4 w-40 rounded mb-1" />
        <div className="skeleton h-3 w-28 rounded" />
      </div>
    </div>
    <div className="skeleton rounded-xl" style={{ height }} />
  </div>
);

const LoadingScreen = () => (
  <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
    {/* Hero skeleton */}
    <div className="rounded-3xl p-8"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <div className="skeleton h-3 w-48 rounded" />
          <div className="skeleton h-12 w-80 rounded-xl" />
          <div className="skeleton h-12 w-64 rounded-xl" />
          <div className="skeleton h-4 w-96 rounded" />
          <div className="skeleton h-4 w-72 rounded" />
          <div className="flex gap-2 mt-2">
            {[80, 100, 90, 110].map((w, i) => (
              <div key={i} className="skeleton h-7 rounded-full" style={{ width: w }} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 w-72">
          <div className="skeleton rounded-2xl" style={{ height: 100 }} />
          <div className="skeleton rounded-2xl" style={{ height: 75 }} />
          <div className="skeleton rounded-2xl" style={{ height: 75 }} />
        </div>
      </div>
    </div>

    {/* KPI Grid skeleton */}
    <div>
      <div className="skeleton h-5 w-52 rounded mb-5" />
      <div className="kpi-grid">
        {Array.from({ length: 8 }).map((_, i) => <SkeletonKPI key={i} />)}
      </div>
    </div>

    {/* Charts skeleton */}
    <div>
      <div className="skeleton h-5 w-64 rounded mb-5" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: 20 }}>
        <SkeletonChart height={240} wide />
        <SkeletonChart height={240} />
        <SkeletonChart height={220} wide />
        <SkeletonChart height={220} />
        <SkeletonChart height={220} />
      </div>
    </div>

    {/* Product grid skeleton */}
    <div>
      <div className="skeleton h-5 w-48 rounded mb-5" />
      <div className="product-grid">
        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  </div>
);

export default LoadingScreen;

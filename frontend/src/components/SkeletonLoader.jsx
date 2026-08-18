/**
 * SkeletonLoader — animated dark skeleton placeholders
 */
export function SkeletonCard() {
  return (
    <div className="stat-card">
      <div className="skeleton w-11 h-11 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-6 w-16 rounded" />
        <div className="skeleton h-3 w-24 rounded" />
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-white/5">
      <div className="skeleton w-1.5 h-10 rounded shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="skeleton h-3.5 w-48 rounded" />
        <div className="skeleton h-2.5 w-32 rounded" />
      </div>
      <div className="skeleton h-5 w-16 rounded-full" />
      <div className="skeleton h-5 w-20 rounded-full" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="p-5 space-y-3">
      <div className="skeleton h-4 w-40 rounded" />
      <div className="skeleton w-full h-52 rounded-lg" />
    </div>
  );
}

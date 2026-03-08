export function BlogCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton h-48 w-full rounded-none" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
        <div className="skeleton h-4 w-2/3" />
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="skeleton w-7 h-7 rounded-full" />
          <div className="space-y-1 flex-1">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-3 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PostSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="space-y-4 mb-8">
        <div className="skeleton h-6 w-24" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-10 w-3/4" />
        <div className="flex gap-3">
          <div className="skeleton w-10 h-10 rounded-full" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-3 w-20" />
          </div>
        </div>
      </div>
      <div className="skeleton h-72 w-full rounded-2xl mb-8" />
      <div className="space-y-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className={`skeleton h-4 ${i % 3 === 2 ? 'w-2/3' : 'w-full'}`} />
        ))}
      </div>
    </div>
  );
}

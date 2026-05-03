export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-fade-in">
      <div className="mb-8">
        <div className="skeleton h-9 w-48 mb-2 rounded-2xl" />
        <div className="skeleton h-4 w-64 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-ink-900 rounded-3xl border border-ink-100 dark:border-ink-800 p-5 space-y-3">
            <div className="flex justify-between">
              <div className="skeleton h-6 w-20 rounded-full" />
              <div className="skeleton h-6 w-12 rounded-full" />
            </div>
            <div className="skeleton h-4 w-3/4 rounded-xl" />
            <div className="skeleton h-3 w-full rounded-lg" />
            <div className="skeleton h-3 w-5/6 rounded-lg" />
            <div className="skeleton h-3 w-4/6 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

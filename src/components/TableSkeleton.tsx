
export default function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="bg-gray-50 px-4 py-3">
        <div className="flex gap-4">
          {[120, 80, 90, 100, 70, 60].map((w, i) => (
            <div
              key={i}
              className="h-3 animate-pulse rounded bg-gray-200"
              style={{ width: w }}
            />
          ))}
        </div>
      </div>
      {Array.from({ length: 5 }).map((_, row) => (
        <div
          key={row}
          className="flex items-center gap-4 border-t border-gray-100 px-4 py-4"
        >
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-40 animate-pulse rounded bg-gray-200" />
            <div className="h-2.5 w-56 animate-pulse rounded bg-gray-100" />
          </div>
          <div className="h-5 w-16 animate-pulse rounded-full bg-gray-200" />
          <div className="h-3.5 w-24 animate-pulse rounded bg-gray-200" />
          <div className="h-3.5 w-20 animate-pulse rounded bg-gray-200" />
          <div className="h-3.5 w-16 animate-pulse rounded bg-gray-200" />
          <div className="h-3.5 w-20 animate-pulse rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

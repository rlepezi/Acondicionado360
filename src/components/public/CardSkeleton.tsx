export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-44 w-full shrink-0 animate-pulse rounded-t-2xl bg-slate-200 sm:h-48" />
      <div className="flex flex-1 flex-col min-w-0" style={{ padding: '1.5rem' }}>
        <div className="h-5 max-w-[75%] animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-4 max-w-[50%] animate-pulse rounded bg-slate-100" />
        <div className="mt-auto pt-4">
          <div className="h-7 max-w-[40%] animate-pulse rounded bg-slate-200 sm:h-8" />
          <div className="mt-3 h-10 w-full animate-pulse rounded-xl bg-slate-200 sm:h-11" />
        </div>
      </div>
    </div>
  )
}

export function OfferCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-44 w-full shrink-0 animate-pulse rounded-t-2xl bg-slate-200 sm:h-48" />
      <div className="flex flex-1 flex-col min-w-0" style={{ padding: '1.5rem' }}>
        <div className="h-5 w-full animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-4 max-w-[66%] animate-pulse rounded bg-slate-100" />
        <div className="mt-auto pt-4">
          <div className="flex gap-2">
            <div className="h-4 w-16 animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-12 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="mt-2 h-7 max-w-[40%] animate-pulse rounded bg-slate-200 sm:h-8" />
          <div className="mt-3 h-10 w-full animate-pulse rounded-xl bg-slate-200 sm:h-11" />
        </div>
      </div>
    </div>
  )
}

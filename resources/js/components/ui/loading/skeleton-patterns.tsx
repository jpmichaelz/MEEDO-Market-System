import { Skeleton } from '@/components/ui/skeleton';

/**
 * Card skeleton loader for displaying placeholder card content
 */
export const CardSkeleton = () => (
  <div className="rounded-lg border bg-card p-6 space-y-4">
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-4/5" />
    <div className="flex justify-between items-center pt-2">
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-8 w-16" />
    </div>
  </div>
);

export function PageNavigateSkeleton() {
  return (
    <div className="animate-in fade-in duration-150 p-4 md:p-6 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}

/**
 * Table skeleton loader for displaying placeholder table rows
 */
export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-2">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center space-x-4 p-2 border-b">
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-8 w-20" />
      </div>
    ))}
  </div>
);

/**
 * Form skeleton loader for displaying placeholder form fields
 */
export const FormSkeleton = () => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-10 w-full" />
    </div>
    <div className="space-y-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-10 w-full" />
    </div>
    <div className="space-y-2">
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-24 w-full" />
    </div>
    <div className="flex justify-end space-x-2">
      <Skeleton className="h-10 w-20" />
      <Skeleton className="h-10 w-24" />
    </div>
  </div>
);

/**
 * List skeleton loader for displaying placeholder list items
 */
export const ListSkeleton = ({ items = 3 }: { items?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className="flex items-center space-x-3 p-3 border rounded-lg">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-2/3" />
        </div>
        <Skeleton className="h-8 w-16" />
      </div>
    ))}
  </div>
);

// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Skeleton Content Loader////////////////////////////////////////////////////////////////////////////////////////////////////////////
// //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
export const DashboardSkeleton = () => (
  <div className="animate-in fade-in duration-150 p-2 py-4 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
    <div className="mx-auto max-w-7xl">
      <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-48 md:h-9" />
              <Skeleton className="h-10 w-10 md:h-12 md:w-12 rounded-full" />
            </div>
            <Skeleton className="mt-2 h-4 w-80 max-w-full" />
          </div>

          {/* Metrics - 3 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-200/50 dark:border-gray-700/50 p-3 space-y-2"
              >
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Pending Applications */}
            <div className="lg:col-span-2 rounded-lg border border-slate-200/50 dark:border-gray-700/50 bg-slate-50/80 dark:bg-gray-800/80 p-3 space-y-3">
              <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-40" />
                <div className="flex gap-1">
                  <Skeleton className="h-7 w-10 rounded-md" />
                  <Skeleton className="h-7 w-10 rounded-md" />
                  <Skeleton className="h-7 w-14 rounded-md" />
                </div>
              </div>
              <ListSkeleton items={4} />
            </div>

            {/* Stall Utilization */}
            <div className="rounded-lg border border-slate-200/50 dark:border-gray-700/50 bg-slate-50/80 dark:bg-gray-800/80 p-3 space-y-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mx-auto h-64 w-64 rounded-full" />
            </div>
          </div>

          {/* Recent Activities */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80 p-4 space-y-3">
            <Skeleton className="h-5 w-36" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-1">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const TableSkeletonPage = () => (
  <div className="animate-in fade-in duration-150 min-h-screen bg-slate-50 dark:bg-[#0F111A] p-4 md:p-5 transition-colors duration-300">
    <div className="mx-auto max-w-7xl space-y-2">
      <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300">
        {/* Header section */}
        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3 backdrop-blur-xl transition-colors duration-300">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-3">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
              <Skeleton className="mt-1 h-4 w-72" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-40 rounded-lg" />
              <Skeleton className="h-9 w-9 rounded-lg" />
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-2 sm:px-3 py-1 sm:py-1.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 flex-1">
              <Skeleton className="h-8 w-full sm:w-56 md:w-64 rounded-md" />
              <Skeleton className="h-8 w-8 rounded-md" />
              <Skeleton className="h-8 w-8 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          </div>
        </div>

        {/* Table header */}
        <div className="border-b border-slate-200 dark:border-slate-700 px-4 py-2.5">
          <div className="flex items-center space-x-4">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-10 rounded-full" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>

        {/* Table rows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center space-x-4 border-b border-slate-100 dark:border-slate-800 px-4 py-3"
          >
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-md" />
            <div className="flex gap-1">
              <Skeleton className="h-8 w-8 rounded-md" />
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const StallMappingSkeleton = () => (
  <div className="animate-in fade-in duration-150 p-4 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-44" />
            <Skeleton className="mt-2 h-4 w-72 max-w-full" />
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <Skeleton className="h-9 w-32 rounded-lg" />
            <Skeleton className="h-9 w-48 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Map area */}
      <div className="p-3 relative min-h-[350px]">
        <div className="relative h-[350px] rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 overflow-hidden">
          <Skeleton className="absolute inset-0 h-full w-full rounded-lg" />

          {/* Fake markers */}
          <Skeleton className="absolute left-[20%] top-[30%] h-4 w-4 rounded-full" />
          <Skeleton className="absolute left-[45%] top-[45%] h-4 w-4 rounded-full" />
          <Skeleton className="absolute left-[65%] top-[25%] h-4 w-4 rounded-full" />
          <Skeleton className="absolute left-[35%] top-[65%] h-4 w-4 rounded-full" />
          <Skeleton className="absolute left-[75%] top-[55%] h-4 w-4 rounded-full" />

          {/* Zoom controls */}
          <div className="absolute right-3 bottom-3 flex flex-col gap-2">
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="h-8 w-8 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

/** Form / upload pages (e.g. Letter of Intent) */
export const FormPageSkeleton = () => (
  <div className="animate-in fade-in duration-150 min-h-screen bg-slate-50 dark:bg-[#0F111A] p-4 md:p-6">
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 dark:border-white/10 px-5 py-4">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="mt-2 h-4 w-72" />
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-2">
          <div className="space-y-4 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
          <div className="space-y-4 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
            <FormSkeleton />
          </div>
        </div>
      </div>
    </div>
  </div>
);

/** Dual-panel pages (My Stall, QR scanner) */
export const DualPanelSkeleton = () => (
  <div className="animate-in fade-in duration-150 min-h-screen bg-slate-50 dark:bg-[#0F172A] p-4 md:p-6">
    <div className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 xl:grid-cols-10 gap-5 items-start">
        <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 overflow-hidden">
          <div className="border-b border-slate-200 dark:border-white/10 bg-blue-600 px-5 py-5">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-lg bg-white/30" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-32 bg-white/30" />
                <Skeleton className="h-3 w-56 bg-white/20" />
              </div>
            </div>
          </div>
          <div className="space-y-4 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3"
              >
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 space-y-4">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="mx-auto h-48 w-48 rounded-lg" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  </div>
);


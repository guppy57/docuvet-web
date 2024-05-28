import { Skeleton } from "@/components/ui/skeleton";

export function TypesListSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="flex items-center justify-start gap-2">
            <Skeleton className="w-5 h-5" />
            <Skeleton className="w-1/3 h-3" />
          </div>
          <div className="flex items-center justify-start gap-2">
            <Skeleton className="w-5 h-5" />
            <Skeleton className="w-2/3 h-3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SingleApptSkeleton() {
  return (
    <div className="rounded-lg bg-white/75 border border-neutrals-4 w-full py-8 px-12">
      <div className="flex items-center justify-end space-x-3 pb-6">
        <Skeleton className="w-5 h-5" />
        <Skeleton className="w-5 h-5" />
        <Skeleton className="w-5 h-5" />
        <Skeleton className="w-5 h-5" />
      </div>
      <div className="flex items-center justify-center pb-10">
        <Skeleton className="h-10 w-[65%]" />
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-4 py-2">
          <div className="space-y-2">
            <Skeleton className="w-1/3 h-4" />
            <Skeleton className="w-7/8 h-2" />
            <Skeleton className="w-3/4 h-2" />
          </div>
          <div className="space-y-2">
            <Skeleton className="w-1/4 h-4" />
            <Skeleton className="w-2/3 h-2" />
            <Skeleton className="w-2/3 h-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

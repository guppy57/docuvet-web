import { Skeleton } from "@/components/ui/skeleton";

export default function EmailSkeleton() {
  return (
    <div className="rounded-lg bg-white/75 border border-neutrals-4 w-full py-8 px-12">
      <div className="flex items-center justify-end space-x-3 pb-6">
        <Skeleton className="w-5 h-5" />
        <Skeleton className="w-5 h-5" />
      </div>
      <Skeleton className="w-3/4 h-2 mb-8" />
      <Skeleton className="w-1/5 h-2 mb-8" />
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="space-y-4 py-2">
          <div className="space-y-2">
            <Skeleton className="w-1/3 h-2" />
            <Skeleton className="w-4/5 h-2" />
            <Skeleton className="w-3/4 h-2" />
          </div>
          <div className="space-y-2">
            <Skeleton className="w-1/4 h-2" />
            <Skeleton className="w-2/3 h-2" />
            <Skeleton className="w-2/3 h-2" />
          </div>
        </div>
      ))}
      <div className="mt-8 space-y-2">
        <Skeleton className="w-1/6 h-2 mt-6" />
        <Skeleton className="w-1/4 h-2" />
        <Skeleton className="w-1/5 h-2" />
      </div>
    </div>
  );
}

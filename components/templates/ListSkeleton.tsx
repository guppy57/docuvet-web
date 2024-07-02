import { Skeleton } from "@/components/ui/skeleton";

export default function ListSkeleton() {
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

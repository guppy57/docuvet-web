import { Skeleton } from "@/components/ui/skeleton";

export function ChangeTitleSkeleton() {
  return (
    <div>
      <Skeleton className="h-8 w-full mb-3" />
      <Skeleton className="h-2 w-[95%] mb-2" />
      <Skeleton className="h-2 w-[50%]" />
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div>
      <Skeleton className="h-8 w-full mb-3" />
    </div>
  );
}
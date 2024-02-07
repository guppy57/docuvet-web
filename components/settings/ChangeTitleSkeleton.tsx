import { Skeleton } from "@/components/ui/skeleton";

export default function ChangeTitleSkeleton() {
  return (
    <div>
      <Skeleton className="h-8 w-full mb-3" />
      <Skeleton className="h-4 w-[95%] mb-2" />
      <Skeleton className="h-4 w-[50%]" />
    </div>
  );
}

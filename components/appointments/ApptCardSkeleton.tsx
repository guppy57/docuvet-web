import { Skeleton } from "@/components/ui/skeleton";

export default function ApptCardSkeleton(): JSX.Element {
  return (
    <div className="grid grid-cols-12">
      <div className="col-span-2">
        <Skeleton className="w-[75%] h-[10px]" />
      </div>
      <div className="col-span-6 space-y-4">
        <Skeleton className="h-6 w-[150px]" />
        <Skeleton className="h-4 w-[350px]" />
      </div>
      <div className="col-span-4 flex justify-end">
        <Skeleton className="w-[65%] h-[22px]" />
      </div>
    </div>
  );
}

import { Skeleton } from "@/components/ui/skeleton";
import { DotsThree } from "@phosphor-icons/react/dist/ssr";

function TableSkeleton({ count }: { count: number }) {
  return (
    <div className="border-2 border-neutrals-5 rounded-xl divide-y">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="flex justify-between items-center py-2 px-4 space-x-3"
        >
          <div className="flex items-center space-x-2">
            <Skeleton className="h-10 w-7 rounded-md mr-1" />
            <div className="flex flex-col space-y-0.5">
              <Skeleton className="h-3 w-36 mb-1" />
              <Skeleton className="h-2 w-40" />
            </div>
          </div>
          <div className="flex items-center">
            <div className="flex flex-col items-end space-y-0.5">
              <Skeleton className="h-3 w-36 mb-1" />
              <div className="flex items-center space-x-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>

            <DotsThree weight="bold" className="w-6 h-auto mx-8" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DSTableSkeleton() {
  return (
    <div>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="mb-12">
          <div className="flex items-center space-x-2 mb-6">
            <Skeleton className="w-6 h-6" />
            <Skeleton className="w-32 h-6" />
          </div>
          <TableSkeleton count={3} />
        </div>
      ))}
    </div>
  );
}

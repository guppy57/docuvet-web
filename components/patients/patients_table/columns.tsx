import { ColumnDef } from "@tanstack/react-table";
import IPatient from "@/types/IPatient";
import PatientAvatar from "../PatientAvatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { ArrowsDownUp } from "@phosphor-icons/react/dist/ssr";

export const columns: ColumnDef<IPatient>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <div className="flex items-center justify-start">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className=""
          >
            Name and owner
            <ArrowsDownUp className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const patient = row.original;
      return (
        <div className="flex justify-start items-center space-x-2">
          <PatientAvatar
            className="w-7 h-7"
            iconInt={patient.icon_int!}
            speciesName={patient.species.name!}
          />
          <div className="flex items-center space-x-2 flex-wrap">
            <h3 className="text-neutrals-13 font-medium text-[16px] tracking-tight">
              {patient.name}
            </h3>
            {patient.customer_id && (
              <p className="text-neutrals-8 text-md">
                {`owned by ${patient.customer.first_name} ${patient.customer.last_name}`}
              </p>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    sortingFn: (a, b) => {
      // compare dates
      return (
        new Date(a.original.created_at).getTime() -
        new Date(b.original.created_at).getTime()
      );
    },
    header: ({ column }) => {
      return (
        <div className="flex items-center justify-end">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className=""
          >
            Dated added
            <ArrowsDownUp className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const patient = row.original;
      const date = new Date(row.getValue("created_at"));
      const formatted = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      return (
        <div className="flex items-center justify-end">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <div className="text-right font-medium text-neutrals-7">
                  {formatted}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-neutrals-8 text-sm">
                  {`${
                    patient.name
                  } was created on ${date.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}`}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];

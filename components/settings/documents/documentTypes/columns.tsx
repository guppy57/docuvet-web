import { cn } from "@/lib/utils";
import he from "he";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowsDownUp } from "@phosphor-icons/react/dist/ssr";
import { DSAudioFile } from "@/components/svgs/ds-audiofile";
import IDocumentType from "@/types/IDocumentType";

const getCategoryStyles = (category: string): string => {
  switch (category) {
    case "MEDICAL_RECORD":
      return "bg-medicalblue-50 text-medicalblue-700";
    case "EMAIL":
      return "bg-seafoam-50 text-seafoam-700";
    default:
      return "bg-yellow-100 text-yellow-800";
  }
}

export const columns: ColumnDef<IDocumentType>[] = [
  {
    accessorKey: "name",
    sortingFn: (a, b) => {
      return b.original.name!.toLowerCase().localeCompare(a.original.name!.toLowerCase());
    },
    header: ({ column }) => {
      return (
        <div className="flex items-center justify-start">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className=""
          >
            Name
            <ArrowsDownUp className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const documentType = row.original;

      return (
        <h3 className="text-neutrals-13 font-bold text-[17px] tracking-tight pb-0.5">
          <span role="img" aria-label="Document Type Emoji Icon" className="mr-2">
          {he.decode(documentType.emoji_icon!)}
          </span>
          {documentType.name}
        </h3>
      );
    },
  },
  {
    accessorKey: "type",
    header: ({ column }) => {
      return (
        <div className="flex items-center justify-end">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className=""
          >
            Category
            <ArrowsDownUp className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex flex-col items-end space-y-1">
          <p
            className={cn(
              "text-neutrals-13 text-md capitalize font-medium py-0.5 px-2 rounded-md",
              getCategoryStyles(row.original.category!)
            )}
          >
            {row.original.category!.replace("_", " ").toLowerCase()}
          </p>
        </div>
      );
    },
  },
];

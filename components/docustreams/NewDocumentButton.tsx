import he from "he";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, getCategoryStyles } from "@/lib/utils";

import IDocumentType from "@/types/IDocumentType";

interface NewDocumentButtonProps {
  docustreamId: string;
  documentTypes: IDocumentType[];
  onNewDocument: () => void;
  children: React.ReactNode;
}

export default function NewDocumentButton(props: NewDocumentButtonProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-none">
        {props.children}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="rounded-lg border-none shadow-xl">
        <DropdownMenuLabel className="tracking-tight">
          What would you like to generate?
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {props.documentTypes.map((documentType: IDocumentType) => (
          <DropdownMenuItem
            key={documentType.id}
            onClick={() => {
              props.onNewDocument();
            }}
          >
            <span
              role="img"
              aria-label={`${documentType.name} emoji`}
              className="mr-2"
            >
              {he.decode(documentType.emoji_icon || "")}
            </span>
            <span className="mr-2 font-medium tracking-tight">
              {documentType.name}
            </span>
            <span
              className={cn(
                "text-xs rounded-lg px-2",
                getCategoryStyles(documentType?.category || "")
              )}
            >
              {documentType?.category?.toLowerCase().replace("_", " ")}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

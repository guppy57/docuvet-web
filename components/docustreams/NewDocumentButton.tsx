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
import { createDocument } from "@/lib/documents";
import IDocumentType from "@/types/IDocumentType";
import { useCookies } from "react-cookie";
import { useQueryClient } from "@tanstack/react-query";

interface NewDocumentButtonProps {
  docustreamId: number;
  documentTypes: IDocumentType[];
  children: React.ReactNode;
  onNewDocument?: () => void;
}

export default function NewDocumentButton(props: NewDocumentButtonProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const queryClient = useQueryClient();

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
            className="hover:cursor-pointer"
            onClick={async () => {
              await createDocument(cookies.kreative_id_key, props.docustreamId, [documentType.id!]);
              queryClient.invalidateQueries({ queryKey: ["docustreams", props.docustreamId.toString(), "documents"] });
              if (props.onNewDocument) props.onNewDocument();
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

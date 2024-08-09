import _ from "lodash";
import { getHTML, convertTiptapJSONtoText } from "@/lib/utils";
import { useState, useRef } from "react";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog2";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { X, Trash } from "@phosphor-icons/react/dist/ssr";
import Tiptap from "@/components/Tiptap";
import { useCookies } from "react-cookie";
import { ScrollArea } from "@/components/ui/scroll-area";
import IDocumentType from "@/types/IDocumentType";
import { Input } from "@/components/ui/input";
import { isMobile } from "react-device-detect";
import { updateDocumentType } from "@/lib/document_types";

export default function DocuStreamsTable({
  data,
  isPending,
}: {
  data: any;
  isPending: boolean;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [documentType, setDocumentType] = useState<IDocumentType | null>(null);
  const [original, setOriginal] = useState<IDocumentType | null>(null);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  function handleRowClick(documentType: IDocumentType) {
    setDocumentType(documentType);
    setOriginal(documentType);
    setOpen(true);
  }

  async function handleEdit() {
    setIsLoading(true);

    await updateDocumentType(
      cookies.kreative_id_key,
      documentType!.id,
      documentType
    );

    await queryClient.invalidateQueries({
      queryKey: ["documentTypes"],
    });

    setIsLoading(false);
    setOpen(false);
  }

  function handleDelete() {
    queryClient.invalidateQueries({ queryKey: ["documentTypes"] });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DataTable
        hideSearch={true}
        hidePagination={true}
        pageSizeForPagination={7}
        onRowClick={handleRowClick}
        columns={columns}
        isLoading={isPending}
        data={_.sortBy(data?.document_types, "name")}
      />
      <DialogContent
        className="max-w-3xl"
        showDefaultClose={false}
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
        }}
      >
        <ScrollArea>
          <TooltipProvider>
            <div className="flex items-center justify-end mb-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={"ghost"}
                    size={"icon"}
                    className="text-neutrals-8"
                    onClick={handleDelete}
                  >
                    <Trash weight="bold" onClick={handleDelete} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="w-[200px] p-2 flex items-center justify-center">
                  <p className="text-[14px] text-red-600 font-medium">
                    Delete this Document Type
                  </p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogClose asChild>
                    <Button
                      variant={"ghost"}
                      size={"icon"}
                      className="text-neutrals-8"
                    >
                      <X weight="bold" />
                    </Button>
                  </DialogClose>
                </TooltipTrigger>
                <TooltipContent className="w-[150px] p-2 flex items-center justify-center">
                  <p className="text-[14px] text-neutrals-10 font-medium">
                    Go back to Settings
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
          <div className="border-b-2 border-b-black mb-4mb-4 ">
            <p className="text-sm font-light text-neutrals-8">Name</p>
            <Input
              className="p-0 rounded-0 border-transparent bg-transparent focus-visible:border-transparent focus-visible:ring-0 text-2xl font-bold"
              value={documentType?.name}
              onChange={(e) => {
                setDocumentType({
                  ...documentType,
                  name: e.target.value,
                });
              }}
            />
          </div>
          <Select
            onValueChange={(value: string) => {
              setDocumentType({
                ...documentType,
                category: value,
              });
            }}
            defaultValue={documentType?.category}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MEDICAL_RECORD">Medical Record</SelectItem>
              <SelectItem value="EMAIL">Email</SelectItem>
            </SelectContent>
          </Select>
          <Tiptap
            additionalStyles={{
              border: "1px solid #E5E7EB",
              borderRadius: "0.25rem",
              backgroundColor: "rgba(255,255,255,0.5)",
              marginTop: 12,
              maxHeight: isMobile ? "35rem" : "50rem",
            }}
            hideSkeleton={true}
            content={getHTML(documentType?.instructions || "")}
            onChange={(tiptapJSON: string) => {
              const content = convertTiptapJSONtoText(tiptapJSON);
              setDocumentType({
                ...documentType,
                instructions: content,
              });
            }}
          />
          <Button
            onClick={handleEdit}
            disabled={_.isEqual(documentType, original)}
            className="w-full mt-4"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Spinner className="text-white mr-2" size={"small"} />
                Saving...
              </div>
            ) : (
              "Save changes"
            )}
          </Button>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

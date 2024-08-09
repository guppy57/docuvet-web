import _ from "lodash";

import { useState } from "react";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import {
  MicrophoneStage,
  FlagCheckered,
  SealCheck,
  Brain,
  PencilSimpleLine,
  TrashSimple,
  Note,
  ArrowLineLeft,
  ArrowBendUpLeft,
  Sparkle,
} from "@phosphor-icons/react/dist/ssr";
import IDocuStream from "@/types/IDocuStream";
import { getDay, getMonth } from "@/lib/utils";
import DSProvider from "@/components/docustreams/docustreams_table/DSProvider";
import { motion } from "framer-motion";
import { updateDocuStream } from "@/lib/docustreams";
import { useCookies } from "react-cookie";
import { ScrollArea } from "@/components/ui/scroll-area";
import IDocumentType from "@/types/IDocumentType";

export default function DocuStreamsTable({
  data,
  isPending,
}: {
  data: any;
  isPending: boolean;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [documentType, setDocumentType] = useState<IDocumentType | null>(null);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  function handleRowClick(documentType: IDocumentType) {
    setDocumentType(documentType);
    setOpen(true);
  }

  function handleEdit(documentType: IDocumentType) {
    setDocumentType(documentType);
    setOpen(true);
  }

  function handleDelete() {
    queryClient.invalidateQueries({ queryKey: ["documentTypes"] });
    setOpen(false);
  }

  return (
    <DataTable
      hideSearch={true}
      hidePagination={true}
      pageSizeForPagination={7}
      onRowClick={handleRowClick}
      columns={columns}
      isLoading={isPending}
      data={_.sortBy(data?.document_types, "name")}
    />
  );
}

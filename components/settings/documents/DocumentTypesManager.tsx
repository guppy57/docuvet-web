import DocumentTypesTable from "./documentTypes/DocumentTypesTable";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { getDocumentTypes, getPrebuiltDocumentTypes } from "@/lib/document_types";
import { useCookies } from "react-cookie";
import { useQuery } from "@tanstack/react-query";
import CreateNewDocTypeButton from "./documentTypes/CreateNewDocTypeButton";

export default function DocumentTypesManager() {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isPending } = useQuery({
    queryKey: ["documentTypes"],
    queryFn: async () => {
      return getDocumentTypes(cookies.kreative_id_key, true);
    },
  });

  const PrebuiltDocumentTypesQuery = useQuery({
    queryKey: ["prebuiltDocumentTypes"],
    queryFn: async () => {
      return await getPrebuiltDocumentTypes(cookies.kreative_id_key);
    }
  });

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 pb-6">
        <div className="col-span-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Your Document Types
          </h2>
        </div>
        <div className="col-span-1 flex items-center justify-end">
          <CreateNewDocTypeButton
            prebuiltDocumentTypes={PrebuiltDocumentTypesQuery?.data?.document_types || []}
            prebuiltIsPending={PrebuiltDocumentTypesQuery?.isPending}
          >
            <Button
              className="flex items-center justify-center"
              size="sm"
              animated
            >
              <Plus weight="bold" className="mr-2" color="white" />
              New Document Type
            </Button>
          </CreateNewDocTypeButton>
        </div>
      </div>
      <DocumentTypesTable data={data} isPending={isPending} />
    </div>
  );
}

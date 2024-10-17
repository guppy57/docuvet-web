import { useState, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "../../ui/skeleton";
import { userStore } from "@/stores/user";
import { useAtom } from "jotai";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useDocumentTypes from "@/hooks/useDocumentTypes";
import useUsers from "@/hooks/useUsers";

export default function DefaultDocTypePicker() {
  const [user] = useAtom(userStore);
  const { getDocumentTypes } = useDocumentTypes();
  const [selectedDocType, setSelectedDocType] = useState(
    user?.default_doc_type || 0
  );
  const queryClient = useQueryClient();
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const { updateUser } = useUsers();

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["documentTypes", "withoutInstructions"],
    queryFn: async () => {
      return await getDocumentTypes(false);
    },
  });

  const handleUpdate = async (data: any) => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    timeoutIdRef.current = setTimeout(async () => {
      await updateUser(user.ksn, data);

      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    }, 1000);
  };

  return (
    <div>
      <h3 className="pb-2 text-xl font-bold tracking-tight">
        Default Document Type
      </h3>
      <p className="text-neutrals-8 pb-4 text-md">
        Our AI will create this document for each Docustream you record
        automatically.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2">
        {isLoading && <Skeleton className="h-8 w-full" />}
        {isSuccess && data && (
          <Select
            onValueChange={(value: string) => {
              setSelectedDocType(parseInt(value));
              handleUpdate({ default_doc_type: parseInt(value) });
            }}
            value={selectedDocType.toString()}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select default document type..." />
            </SelectTrigger>
            <SelectContent>
              {data.document_types.map((docType: any) => (
                <SelectItem key={docType.id} value={docType.id.toString()}>
                  {docType.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}

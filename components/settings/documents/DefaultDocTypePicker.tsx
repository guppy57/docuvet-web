import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "../../ui/skeleton";
import { Switch } from "@/components/ui/switch";
import useDocumentTypes from "@/hooks/useDocumentTypes";
import he from "he";

export default function DefaultDocTypePicker() {
  const { getDocumentTypes, updateDocumentType } = useDocumentTypes();
  const queryClient = useQueryClient();
  const queryKey = ["documentTypes", "withoutInstructions"];

  const { data, isLoading, isSuccess } = useQuery({
    queryKey,
    queryFn: async () => {
      return await getDocumentTypes(false);
    },
  });

  const DocTypeSwitch = ({ docType }: { docType: any }) => {
    const [isDefault, setIsDefault] = useState(docType?.is_default || false);

    return (
      <div className="flex items-center justify-start space-x-2">
        <Switch
          checked={isDefault}
          onCheckedChange={(checked: boolean) => {
            setIsDefault(checked);

            try {
              updateDocumentType(docType.id, { is_default: checked });
            } catch (error) {
              console.error(error);
            }
          }}
        />
        <p className="flex items-center justify-start">
          <span className="-mt-0.5">
            {he.decode(docType?.emoji_icon || "")}
          </span>
          <span className="ml-2 font-medium">{docType.name}</span>
        </p>
      </div>
    );
  };

  return (
    <div>
      <h3 className="pb-2 text-xl font-bold tracking-tight">
        Default Templates
      </h3>
      <p className="text-neutrals-8 pb-6 text-md">
        Our AI will create documents with the templates you select below for each Docustream
        you record automatically.
      </p>
      <div className="w-full sm:w-[75%]">
        {isLoading && <Skeleton className="h-8 w-full" />}
        {isSuccess && data && (
          <div className="space-y-3">
            {data.document_types.map((docType: any) => (
              <DocTypeSwitch key={docType.id} docType={docType} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

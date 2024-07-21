import _ from "lodash";
import { useState, useRef } from "react";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { upsertDocustreamField } from "@/lib/docustreams";
import { useCookies } from "react-cookie";
import { useQueryClient } from "@tanstack/react-query";
import StatusIndicator from "./StatusIndicator";

interface EditNotesProps {
  fields: any[];
  docustreamId: number;
}

interface EditableFieldProps {
  fieldId: number;
  title: string;
  initialValue: string;
  docustreamId: number;
}

function EditableField(props: EditableFieldProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [value, setValue] = useState(props.initialValue || "");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();

  const handleAutoSave = async (newValue: string) => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    timeoutIdRef.current = setTimeout(async () => {
      await upsertDocustreamField({
        key: cookies.kreative_id_key,
        docustreamId: props.docustreamId,
        fieldId: props.fieldId,
        value: newValue,
      });

      await queryClient.invalidateQueries({
        queryKey: ["docustream_fields", props.docustreamId],
      });

      setStatus("success");

      setTimeout(() => {
        setStatus("idle");
      }, 1200);
    }, 1000);
  };

  return (
    <div>
      <div className="flex items-end justify-between">
        <label
          htmlFor={props.title.replace(/\s/g, "_").toLowerCase()}
          className={"text-brand-deepocean font-bold mt-2"}
        >
          @{props.title}
        </label>
        <StatusIndicator status={status} />
      </div>
      <AutosizeTextarea
        id={props.title.replace(/\s/g, "_").toLowerCase()}
        className="mt-2"
        placeholder="Enter field notes here..."
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setStatus("loading");
          handleAutoSave(e.target.value);
        }}
      />
    </div>
  );
}

export default function EditNotes(props: EditNotesProps) {
  return (
    <div className="space-y-3">
      {_.sortBy(props.fields, [
        function (o) {
          return o.title;
        },
      ]).map((field: any, i) => {
        return (
          <EditableField
            key={i}
            fieldId={field.field_id}
            title={field.title}
            initialValue={field.value}
            docustreamId={props.docustreamId}
          />
        );
      })}
    </div>
  );
}

import { useState, useRef } from "react";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { upsertDocustreamFields } from "@/lib/docustreams";
import { useCookies } from "react-cookie";
import { useQueryClient } from "@tanstack/react-query";
import StatusIndicator from "./StatusIndicator";

interface EditNotesProps {
  sortedSections: any[];
  groupedFields: any;
  docustreamId: number;
}

interface EditableFieldProps {
  fieldId: number;
  title: string;
  initialValue: string;
  fieldsLength: number;
  docustreamId: number;
  changeStatus: (status: "idle" | "loading" | "success" | "error") => void;
}

interface SectionProps {
  title: string;
  fields: any[];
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

  const handleAutoSave = async () => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    timeoutIdRef.current = setTimeout(async () => {
      // TODO: upsert this field into the database
      // await upsertDocustreamFields({
      //   key: cookies.kreative_id_key,
      //   id: props.docustreamId,
      //   fields: [
      //     {
      //       id: props.fieldId,
      //       value: value,
      //     },
      //   ],
      // });

      // TODO: invalidate notes query using docustreamId
      await queryClient.invalidateQueries({
        queryKey: ["docustreamNotes", props.docustreamId],
      });

      setStatus("success");
      if (props.fieldsLength === 1) props.changeStatus("success");

      setTimeout(() => {
        setStatus("idle");
        if (props.fieldsLength === 1) props.changeStatus("idle");
      }, 1200);
    }, 1000);
  };

  return (
    <div>
      {props.fieldsLength > 1 && (
        <div className="flex items-end justify-between">
          <label
            htmlFor={props.title.replace(/\s/g, "_").toLowerCase()}
            className={"text-brand-deepocean font-bold mt-2"}
          >
            {props.title}
          </label>
          <StatusIndicator status={status} />
        </div>
      )}
      <AutosizeTextarea
        id={props.title.replace(/\s/g, "_").toLowerCase()}
        className="mt-2"
        placeholder="Enter field notes here..."
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setStatus("loading");
          if (props.fieldsLength === 1) props.changeStatus("loading");
          handleAutoSave();
        }}
      />
    </div>
  );
}

function Section(props: SectionProps) {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-brand-forrest font-bold text-xl tracking-tight mb-1 rounded-sm">
          {props.title}
        </h3>
        <StatusIndicator status={status} />
      </div>
      <div className="border-b-2 border-b-neutrals-5" />
      <div className="space-y-2">
        {props.fields.map((field: any, j) => {
          return (
            <EditableField
              key={j}
              fieldId={field.field.id}
              title={field.field.title}
              initialValue={field.value}
              fieldsLength={props.fields.length}
              docustreamId={props.docustreamId}
              changeStatus={setStatus}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function EditNotes(props: EditNotesProps) {
  return (
    <div className="space-y-6">
      {props.sortedSections.map((section: any, i) => {
        return (
          <Section
            key={i}
            title={section.title}
            fields={props.groupedFields[section.id]}
            docustreamId={props.docustreamId}
          />
        );
      })}
    </div>
  );
}

import { useState, useRef } from "react";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { useQueryClient } from "@tanstack/react-query";

interface EditEmailProps {
  docustreamId: number;
  email: string;
  changeStatus: (status: "idle" | "loading" | "success" | "error") => void;
}

export default function EditEmail(props: EditEmailProps) {
  const [email, setEmail] = useState(props.email || "");
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();

  const handleAutoSave = async () => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    timeoutIdRef.current = setTimeout(async () => {
      // TODO upsert this email into the database

      await queryClient.invalidateQueries({
        queryKey: ["docustream_emmail", props.docustreamId],
      });

      props.changeStatus("success");

      setTimeout(() => props.changeStatus("idle"), 1200);
    }, 1000);
  };

  return (
    <div>
      <AutosizeTextarea
        value={email}
        placeholder="Client-facing email"
        className="text-md"
        onChange={(e) => {
          setEmail(e.target.value);
          props.changeStatus("loading");
          handleAutoSave();
        }}
      />
    </div>
  );
}

import { useState, useRef } from "react";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { useQueryClient } from "@tanstack/react-query";
import { reviseDocustreamEmail } from "@/lib/docustreams";
import { useCookies } from "react-cookie";

interface EditEmailProps {
  docustreamId: number;
  email: string;
  changeStatus: (status: "idle" | "loading" | "success" | "error") => void;
}

export default function EditEmail(props: EditEmailProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [email, setEmail] = useState(props.email || "");
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();

  const handleAutoSave = async (newEmail: string) => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    timeoutIdRef.current = setTimeout(async () => {
      await reviseDocustreamEmail({
        key: cookies.kreative_id_key,
        id: props.docustreamId,
        email: newEmail,
      });

      await queryClient.invalidateQueries({
        queryKey: ["docustream_email", props.docustreamId],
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
        className="text-md p-4 rounded-xl bg-white/50"
        onChange={(e) => {
          setEmail(e.target.value);
          props.changeStatus("loading");
          handleAutoSave(e.target.value);
        }}
      />
    </div>
  );
}

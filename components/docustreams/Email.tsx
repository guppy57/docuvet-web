import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  ClipboardText,
  PencilSimpleLine,
  X,
  PaperPlaneTilt,
} from "@phosphor-icons/react/dist/ssr";
import { useToast } from "@/components/ui/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getDocuStreamEmail } from "@/lib/docustreams";
import EmailSkeleton from "@/components/docustreams/EmailSkeleton";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import EditEmail from "@/components/docustreams/EditEmail";
import StatusIndicator from "./StatusIndicator";
import PatientAvatar from "../patients/PatientAvatar";
import Summary from "@/components/docustreams/Summary";

interface EmailProps {
  patientName: string;
  patientSpecies: string;
  patientIcon: number;
  docustream_id: number;
  summary?: string;
}

export default function Email(props: EmailProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const [account] = useAtom(accountStore);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const { isPending, isSuccess, data } = useQuery({
    queryKey: ["docustream_email", props.docustream_id],
    queryFn: async () => {
      return await getDocuStreamEmail({
        id: props.docustream_id,
        key: cookies.kreative_id_key,
      });
    },
  });

  function handleCopy() {
    const text = document.getElementById("docustream_email")?.innerText;
    navigator.clipboard.writeText(text!);

    // @ts-ignore
    global?.analytics?.track("ds_email_copied_to_clipboard", {
      docustreamId: props.docustream_id,
    });

    toast({
      title: "Copied to clipboard",
      description: "The email has been copied to your clipboard.",
    });
  }

  function FormattedText(props: { text: string }) {
    const text = props.text;
    const newText = text.split("\n").map((str: string, index: number) => {
      return (
        <p key={index} className="mb-4">
          {str}
        </p>
      );
    });

    return newText;
  }

  function PatientTag() {
    return (
      <div className="flex items-center font-bold">
        <PatientAvatar
          speciesName={props.patientSpecies}
          iconInt={props.patientIcon}
          className="w-5 h-5 mr-1.5"
        />
        {props.patientName}
      </div>
    );
  }

  return (
    <div>
      <Summary summary={props.summary} />
      {isSuccess && data && !editing && (
        <div className="rounded-xl bg-white/70 border border-neutrals-4 w-full pt-6 pb-12 px-10">
          <div className="flex items-center justify-between">
            <PatientTag />
            <div className="flex items-center justify-end space-x-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      variant={"ghost"}
                      size={"icon"}
                      className="text-neutrals-8"
                      onClick={() => {
                        const body = data.email
                          .split("\n")
                          .map((parts: string) => encodeURIComponent(parts))
                          .join("%0D%0A");

                        window.open(
                          `mailto:customer@example.com?body=${body}`,
                          "_blank"
                        );
                      }}
                    >
                      <PaperPlaneTilt
                        weight="bold"
                        className="w-4 h-4 text-neutrals-8"
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="w-[200px] p-2 flex items-center justify-center">
                    <p className="text-[14px] text-neutrals-10 font-medium">
                      Open this email in your mail client to send
                    </p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      variant={"ghost"}
                      size={"icon"}
                      className="text-neutrals-8"
                      onClick={() => setEditing(!editing)}
                    >
                      <PencilSimpleLine
                        weight="bold"
                        className="w-4 h-4 text-neutrals-8"
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="w-[120px] p-2 flex items-center justify-center">
                    <p className="text-[14px] text-neutrals-10 font-medium">
                      Edit this note
                    </p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={"ghost"}
                      size={"icon"}
                      className="text-neutrals-8"
                      onClick={handleCopy}
                    >
                      <ClipboardText
                        weight="bold"
                        className="w-4 h-4 text-neutrals-8"
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="w-[140px] p-2 flex items-center justify-center">
                    <p className="text-[14px] text-neutrals-10 font-medium">
                      Copy to clipboard
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <h2 className="text-2xl text-center font-bold tracking-tight mb-6">
            Client-facing email
          </h2>
          <div id="docustream_email" className="text-md">
            <FormattedText text={data.email} />
            {account?.prefix === "Dr." ? "Dr." : ""} {account?.firstName}{" "}
            {account?.lastName}
          </div>
        </div>
      )}
      {isSuccess && data && editing && (
        <div>
          <div className="rounded-xl bg-white/70 border border-neutrals-4 w-full pt-6 pb-12 mb-24 px-10">
            <div className="flex items-center justify-between space-x-1">
              <div className="flex items-center justify-start space-x-4">
                <PatientTag />
                <StatusIndicator status={status} />
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      variant={"ghost"}
                      size={"icon"}
                      className="text-neutrals-8"
                      onClick={() => setEditing(!editing)}
                    >
                      <X weight="bold" className="w-4 h-4 text-neutrals-8" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="w-[190px] p-2 flex items-center justify-center">
                    <p className="text-[14px] text-neutrals-10 font-medium">
                      Go back to viewing email
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <h2 className="text-2xl text-center font-bold tracking-tight mb-6">
              Client-facing email
            </h2>
            <div className="text-md">
              <EditEmail
                docustreamId={props.docustream_id}
                email={data.email}
                changeStatus={setStatus}
              />
            </div>
          </div>
        </div>
      )}
      {isPending && <EmailSkeleton />}
    </div>
  );
}

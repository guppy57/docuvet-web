import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { ClipboardText } from "@phosphor-icons/react/dist/ssr";
import { useToast } from "@/components/ui/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getDocuStreamEmail } from "@/lib/docustreams";
import EmailSkeleton from "@/components/appointments/EmailSkeleton";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";

interface EmailProps {
  docustream_id: number;
}

export default function Email(props: EmailProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const [account] = useAtom(accountStore);

  const { isLoading, isSuccess, data } = useQuery({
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
      appointmentId: props.docustream_id,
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

  if (isLoading) {
    return <EmailSkeleton />;
  }

  if (isSuccess && data) {
    return (
      <div className="rounded-xl bg-white border border-neutrals-4 w-full pt-6 pb-12 mb-24 px-10">
        <div className="flex items-center justify-end space-x-1">
          <TooltipProvider>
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
              <TooltipContent className="w-[120px] p-2 flex items-center justify-center">
                <p className="text-[12px] text-neutrals-10">
                  Copy to clipboard
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div id="docustream_email" className="text-md">
          <FormattedText text={data.email} />
          {account?.prefix === "Dr." ? "Dr." : ""} {account?.firstName}{" "}
          {account?.lastName}
        </div>
      </div>
    );
  }
}

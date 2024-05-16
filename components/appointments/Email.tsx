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
import { getAppointmentEmail } from "@/lib/appointment_emails";
import EmailSkeleton from "@/components/appointments/EmailSkeleton";

interface EmailProps {
  appointment_id: number;
}

export default function Email(props: EmailProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const { isPending, isSuccess, data } = useQuery({
    queryKey: ["appointment_email", props.appointment_id],
    queryFn: async () => {
      return await getAppointmentEmail({
        appointment_id: props.appointment_id,
        key: cookies.kreative_id_key,
      });
    },
  });

  function handleCopy() {
    const text = document.getElementById("appointment_email")?.innerText;
    navigator.clipboard.writeText(text!);

    // @ts-ignore
    global?.analytics?.track("email_copied_to_clipboard", {
      appointmentId: props.appointment_id,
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

  if (isPending) {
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
        <div id="appointment_email" className="text-sm">
          <FormattedText text={data} />
        </div>
      </div>
    );
  }
}

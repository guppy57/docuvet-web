import { useToast } from "@/components/ui/use-toast";
import useDocustreams from "@/hooks/useDocustreams";

interface StatusChangeButtonProps {
  docustreamId: number;
  status: string;
  toastMessage: string;
  parentCallback?: (arg: boolean) => void;
  children: React.ReactNode;
}

export default function StatusChangeButton(
  props: StatusChangeButtonProps
): JSX.Element {
  const { toast } = useToast();
  const { updateDocustream } = useDocustreams();

  async function handleStatusChange() {
    await updateDocustream(props.docustreamId, { status: props.status });
    toast({
      title: "DocuStream status updated 🔥",
      description: props.toastMessage,
    });
    if (props.parentCallback) props.parentCallback(true);
  }

  return <div onClick={handleStatusChange}>{props.children}</div>;
}

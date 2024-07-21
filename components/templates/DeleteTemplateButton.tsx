import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { deleteTemplate } from "@/lib/templates";
import { useCookies } from "react-cookie";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useToast } from "../ui/use-toast";

interface DeleteTemplateButtonProps {
  docustreamId: number;
  templateName: string;
  templatesLength: number;
  children: React.ReactNode;
}

export default function DeleteTemplateButton(props: DeleteTemplateButtonProps) {
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await deleteTemplate(cookies.kreative_id_key, props.docustreamId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] }).then(() => {
        toast({
          title: `"${props.templateName}" deleted successfully!`,
          description: `This template has been deleted successfully.`,
        });
      });
      setOpen(false);
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen: boolean) => {
        console.log(props.templatesLength);
        if (props.templatesLength === 1) {
          toast({
            title: "You must have at least one Template",
            description: "You cannot delete the only template in the list.",
          });
          return;
        }
        setOpen(true);
      }}
    >
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-bold tracking-tight text-2xl">
            Delete Template
          </DialogTitle>
          <DialogDescription className="text-lg">
            Are you sure you want to delete the template{" "}
            <span className="font-bold">{props.templateName}</span>?{" "}
            <span className="text-red-600 font-medium">
              This action is irreversible.
            </span>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="grid grid-cols-2 gap-2">
          <Button
            variant="destructive"
            type="button"
            className="w-full text-md"
            onClick={() => deleteMutation.mutate()}
          >
            {deleteMutation.isPending ? (
              <div className="flex items-center justify-center">
                <Spinner size="small" className="mr-2 text-white" />
                Deleting
              </div>
            ) : (
              "Delete"
            )}
          </Button>
          <DialogClose>
            <Button
              variant="secondary"
              type="button"
              className="w-full text-md"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

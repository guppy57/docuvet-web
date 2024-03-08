import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCookies } from "react-cookie";
import { deleteCustomer } from "@/lib/customers";
import { useToast } from "@/components/ui/use-toast";

interface DeleteCustomerDialogProps {
  customerId: number;
  parentCallback: (arg: boolean) => void;
  children: React.ReactNode;
}

export default function DeleteCustomerDialog(
  props: DeleteCustomerDialogProps
): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  async function handleDelete() {
    await deleteCustomer({
      key: cookies.kreative_id_key,
      id: props.customerId,
    });
    setIsOpen(false);
    toast({
      title: "Customer deleted 🔥",
      description: "The Customer has been successfully deleted.",
    });
    props.parentCallback(true);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <p className="font-bold tracking-tight text-2xl">Are you sure?</p>
        </DialogHeader>
        <p className="text-md">
          Deleting this customer will remove them for all users across your
          clinic and delete all of their patients.{" "}
          <span className="text-red-600 font-medium">
            This action is irreversible.
          </span>
        </p>
        <DialogFooter className="flex items-center gap-2">
          <DialogClose asChild>
            <Button className="w-1/2 text-md" type="button" variant="secondary">
              Nevermind
            </Button>
          </DialogClose>
          <Button
            variant={"destructive"}
            className="w-1/2 text-md"
            onClick={handleDelete}
          >
            Yes, delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

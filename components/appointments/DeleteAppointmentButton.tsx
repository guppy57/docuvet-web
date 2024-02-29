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
import { deleteAppointment } from "@/lib/appointments";
import { useCookies } from "react-cookie";

interface DeleteAppointmentButtonProps {
  appointment_id: number;
  parentCallback: (arg: boolean) => void;
  children: React.ReactNode;
}

export default function DeleteAppointmentButton(
  props: DeleteAppointmentButtonProps
): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);

  async function handleDelete() {
    await deleteAppointment({
      key: cookies.kreative_id_key,
      appointment_id: props.appointment_id,
    });
    setIsOpen(false);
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
          Deleting this appointment will remove any data for all users across
          your clinic.{" "}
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

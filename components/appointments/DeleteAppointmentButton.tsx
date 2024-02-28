import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogOverlay,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TrashSimple } from "@phosphor-icons/react/dist/ssr";

interface DeleteAppointmentButtonProps {
  appointment_id: number;
}

export default function DeleteAppointmentButton(
  props: DeleteAppointmentButtonProps
): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);

  function handleDelete() {
    // delete the appointment
    // close the dialog
    setIsOpen(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white hover:cursor-pointer">
          <div className="flex justify-start items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-seafoam-50">
              <TrashSimple
                weight="bold"
                className="w-6 h-6 text-brand-forrest"
              />
            </div>
            <p className="font-medium text-neutrals-13">
              Delete this appointment
            </p>
          </div>
        </div>
      </DialogTrigger>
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

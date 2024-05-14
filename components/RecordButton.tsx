import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog2";

export default function RecordButton({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<"recording" | "creating" | "done">(
    "recording"
  );

  return (
    <Dialog>
      <DialogTrigger>{children}</DialogTrigger>
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        {stage === "recording" && (
          <div>
            <DialogHeader>
              <DialogTitle>Record Audio</DialogTitle>
              <DialogClose />
            </DialogHeader>
            <DialogDescription>
              <p>Record audio using your device&apos;s microphone.</p>
            </DialogDescription>
            <DialogFooter>
              <button>Record</button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
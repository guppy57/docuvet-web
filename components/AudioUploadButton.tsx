import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { useCookies } from "react-cookie";
import { FileUploader } from "@/components/file-uploader";
import { createDocuStream, deleteDocuStream } from "@/lib/docustreams";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import SubmitDocustream from "@/components/docustreams/SubmitDocustream";
import PatientAvatar from "@/components/patients/PatientAvatar";

export default function AudioUploadButton({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const [files, setFiles] = React.useState<File[]>([]);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [docustream, setDocustream] = React.useState<any>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [stage, setStage] = React.useState<"uploading" | "creating" | "done">(
    "uploading"
  );

  const createDocustreamMutation = useMutation({
    mutationFn: async (key: string) => await createDocuStream({ 
      key,
      startTime: new Date().toUTCString(),
    }),
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ["docustreams"] });
      setDocustream(data.docustream);
      setStage("creating");
    },
  });

  const createDocustream = async () => {
    // check if all files have the same format
    const formats = new Set();

    for (const file of files) {
      formats.add(file.type);
    }

    if (formats.size > 1) {
      setErrorMessage("All files must have the same format. Please try again.");
      return;
    }

    setErrorMessage(null);
    const key = cookies.kreative_id_key;
    await createDocustreamMutation.mutateAsync(key);
  };

  const clear = async () => {
    setFiles([]);
    setStage("uploading");
    setErrorMessage(null);
    if (stage === "creating" && docustream) {
      await deleteDocuStream({
        key: cookies.kreative_id_key,
        id: docustream?.id,
      });
      queryClient.invalidateQueries({ queryKey: ["docustreams"] });
    }
  };

  return (
    <Dialog
      onOpenChange={async (isOpen) => {
        if (!isOpen) {
          await clear();
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="bg-neutrals-3"
      >
        {stage === "uploading" && (
          <div>
            <DialogHeader className="pb-3">
              <DialogTitle>Add audio files</DialogTitle>
              <DialogDescription className="font-medium">
                You can only upload files that have the same audio file format.{" "}
                {errorMessage && (
                  <span className="text-red-500 font-bold mt-2">
                    {errorMessage}
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            <FileUploader
              value={files}
              maxFiles={24}
              maxSize={10 * 1024 * 1024 * 1024}
              onValueChange={setFiles}
              multiple={true}
            />
            {files.length > 0 && (
              <Button
                animated
                fullWidth
                animatedSize="grow"
                className="w-full mt-5"
                disabled={createDocustreamMutation.isPending}
                onClick={async () => {
                  await createDocustream();
                }}
              >
                {createDocustreamMutation.isPending ? (
                  <div className="flex items-center justify-center">
                    <Spinner size="small" className="text-white" />
                    <span className="ml-2">Creating Docustream...</span>
                  </div>
                ) : (
                  "Upload and create Docustream"
                )}
              </Button>
            )}
          </div>
        )}
        {stage === "creating" && (
          <div>
            <DialogHeader>
              <DialogTitle>Submit new Docustream</DialogTitle>
              <DialogDescription>
                Choose the note type for the notes you want to create and
                submit.
              </DialogDescription>
            </DialogHeader>
            <SubmitDocustream
              docustream={docustream}
              files={files}
              fallbackDuration={0}
              onSuccess={(newDocustream: any) => {
                setDocustream(newDocustream);
                setStage("done");
              }}
           />
          </div>
        )}
        {stage === "done" && (
          <div>
            <DialogHeader>
              <DialogTitle>Your notes are generating 🔥</DialogTitle>
              <DialogDescription className="pb-4">
                You will have your transcript, notes, and client facing email in
                3-5 minutes.
              </DialogDescription>
              <div className="px-6 py-4 rounded-lg bg-white border border-neutrals-5 divide-y-2 space-y-1">
                <div className="flex items-baseline justify-between">
                  <p className="text-brand-forrest font-medium">Title</p>
                  <p>{docustream?.title}</p>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <p className="text-brand-forrest font-medium">Note Type</p>
                  <p>{docustream?.appointment_type.title}</p>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <p className="text-brand-forrest font-medium">
                    Attached Patient
                  </p>
                  <p>
                    {docustream?.patient ? (
                      <span className="flex items-center">
                        <PatientAvatar
                          speciesName={docustream?.patient.species.name}
                          iconInt={docustream?.patient.icon_int}
                          className="mr-2 w-5 h-5"
                        />
                        {docustream?.patient.name}
                      </span>
                    ) : (
                      <span className="italic text-neutrals-7">
                        No patient attached
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <DialogFooter className="grid grid-cols-2 gap-2 pt-4">
                <DialogClose>
                  <Button
                    variant="ghost"
                    className="w-full hover:bg-neutrals-5/70"
                  >
                    Close this dialog
                  </Button>
                </DialogClose>
                <Button onClick={async () => await clear()}>
                  Upload more audio
                </Button>
              </DialogFooter>
            </DialogHeader>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

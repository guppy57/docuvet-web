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
} from "@/components/ui/dialog2";
import { useCookies } from "react-cookie";
import { FileUploader } from "@/components/file-uploader";
import { createDocuStream, deleteDocuStream } from "@/lib/docustreams";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import SubmitDocustream from "@/components/docustreams/SubmitDocustream";

export default function AudioUploadButton() {
  const queryClient = useQueryClient();
  const [files, setFiles] = React.useState<File[]>([]);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [docustream, setDocustream] = React.useState<any>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [stage, setStage] = React.useState<"uploading" | "creating" | "done">(
    "uploading"
  );

  const createDocustreamMutation = useMutation({
    mutationFn: async (key: string) => await createDocuStream(key),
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

  return (
    <Dialog
      onOpenChange={async (isOpen) => {
        if (!isOpen) {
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
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          size={"sm"}
          variant="default"
          className="text-xs h-6 rounded-full"
          animated
        >
          Upload audio
        </Button>
      </DialogTrigger>
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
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
                Choose the appointment type for the notes you want to create and
                submit.
              </DialogDescription>
            </DialogHeader>
            <SubmitDocustream
              docustream={docustream}
              files={files}
              onSuccess={() => setStage("done")}
            />
          </div>
        )}
        {stage === "done" && <div>Done</div>}
      </DialogContent>
    </Dialog>
  );
}

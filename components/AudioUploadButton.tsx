import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog2";
import { useCookies } from "react-cookie";
import { FileUploader } from "@/components/file-uploader";
import { uploadAudioForDocustream } from "@/lib/audio";
import { createDocuStream } from "@/lib/docustreams";
import { useMutation } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import SubmitDocustream from "@/components/docustreams/SubmitDocustream";

export default function AudioUploadButton() {
  const [files, setFiles] = React.useState<File[]>([]);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [docustream, setDocustream] = React.useState<any>(null);
  const [stage, setStage] = React.useState<"uploading" | "creating" | "done">(
    "uploading"
  );

  const createDocustreamMutation = useMutation({
    mutationFn: async (key: string) => await createDocuStream(key),
    onSuccess: async (data) => {
      console.log(data);
      setDocustream(data.docustream);
      setStage("creating");
    },
  });

  const createDocustream = async () => {
    const key = cookies.kreative_id_key;
    await createDocustreamMutation.mutateAsync(key);
  };

  const uploadAudio = async () => {};

  return (
    <Dialog>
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
      <DialogContent
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        {stage === "uploading" && (
          <div>
            <DialogHeader className="pb-6">
              <DialogTitle>Add audio files</DialogTitle>
              <DialogDescription>
                Drag and drop your files here or click to browse.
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

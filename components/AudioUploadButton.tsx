import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FileUploader } from "@/components/file-uploader";

export default function AudioUploadButton() {
  const [files, setFiles] = React.useState<File[]>([]);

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
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload files</DialogTitle>
          <DialogDescription>
            Drag and drop your files here or click to browse.
          </DialogDescription>
        </DialogHeader>
        <FileUploader
          value={files}
          maxFiles={10}
          maxSize={8 * 1024 * 1024 * 1024}
          onValueChange={setFiles}
          multiple={true}
        />
        {files.length > 0 && (
          <div>
            <Button
              onClick={() => {
                console.log(files);
              }}
            >
              Save
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

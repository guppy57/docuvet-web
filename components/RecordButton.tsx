import { useState, useRef } from "react";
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
import { Button } from "@/components/ui/button";
import { Record } from "@phosphor-icons/react/dist/ssr";

const mimeType = "audio/mp4";

export default function RecordButton() {
  const [permission, setPermission] = useState(false);
  const [stream, setStream] = useState<any>(null);
  const mediaRecorder = useRef(null);
  const [recordingStatus, setRecordingStatus] = useState<string>("inactive");
  const [audioChunks, setAudioChunks] = useState<any>([]);
  const [audio, setAudio] = useState<any>(null);
  const [stage, setStage] = useState<"recording" | "creating" | "done">(
    "recording"
  );

  const clear = () => {
    setAudio(null)
  }

  const getMicrophonePermission = async () => {
    // implement checking with the Permissions API (only works on chrome)
    // const permission = await navigator.permissions.query( { name: "microphone" } );
    // if (permission.state === "granted") {}

    if ("MediaRecorder" in window) {
      try {
        const streamData = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });
        setPermission(true);
        setStream(streamData);
      } catch (err: any) {
        alert(err.message);
      }
    } else {
      alert(
        "The MediaRecorder API is not supported in your browser and you will not be able to record audio in this browser."
      );
    }
  };

  const startRecording = () => {
    if (!permission) {
      getMicrophonePermission();
    }

    setRecordingStatus("recording");
    console.log("Recording started");

    //console.log(stream)

    //create new Media recorder instance using the stream
    const media = new MediaRecorder(stream, { mimeType });
    //set the MediaRecorder instance to the mediaRecorder ref
    // @ts-ignore
    mediaRecorder.current = media;
    //invokes the start method to start the recording process
    // @ts-ignore
    mediaRecorder.current.start();

    // @ts-ignore
    let localAudioChunks = [];
    // @ts-ignore
    mediaRecorder.current.ondataavailable = (event: any) => {
      if (typeof event.data === "undefined") return;
      if (event.data.size === 0) return;
      
      console.log("data", event.data)

      localAudioChunks.push(event.data);
    };
    setAudioChunks(localAudioChunks);
  }

  const stopRecording = () => {
    setRecordingStatus("inactive");
    //stops the recording instance
    mediaRecorder.current.stop();
    mediaRecorder.current.onstop = () => {
      //creates a blob file from the audiochunks data
      const audioBlob = new Blob(audioChunks, { type: mimeType });
      //creates a playable URL from the blob file.
      const audioUrl = URL.createObjectURL(audioBlob);
      setAudio(audioUrl);
      setAudioChunks([]);
    };
  };

  return (
    <Dialog onOpenChange={(value: boolean) => {
      if (!value) {
        clear();
      }
    }}>
      <DialogTrigger>
        <Button
          size={"sm"}
          variant="default"
          className="text-xs h-6 rounded-full flex items-center justify-center bg-brand-deepocean hover:bg-medicalblue-700"
          animated
          onClick={() => startRecording()}
        >
          <Record weight="bold" size={12} className="mr-1.5 text-white" />
          Record
        </Button>
      </DialogTrigger>
      <DialogContent>
        {stage === "recording" && (
          <div>
            <DialogHeader>
              <DialogTitle>Record Audio</DialogTitle>
              <DialogClose />
            </DialogHeader>
            {recordingStatus === "recording" ? (
              <button onClick={stopRecording} type="button">
                Stop Recording
              </button>
            ) : null}
            {audio ? (
              <div className="audio-container">
                <audio src={audio} controls></audio>
                <a download href={audio}>
                  Download Recording
                </a>
              </div>
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

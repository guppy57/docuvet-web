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
  const mediaRecorder = useRef(null);
  const [recordingStatus, setRecordingStatus] = useState<string>("inactive");
  const [audioChunks, setAudioChunks] = useState<any>([]);
  const [audio, setAudio] = useState<any>(null);
  const [duration, setDuration] = useState<number>(0);

  // create a ref for an interval
  const interval = useRef<any>(null);

  const [stage, setStage] = useState<"recording" | "creating" | "done">(
    "recording"
  );

  const clear = () => {
    setAudio(null);
    setAudioChunks([]);
    setDuration(0);
    clearInterval(interval.current);
    setRecordingStatus("inactive");
    setStage("recording");
  };

  const startRecording = async () => {
    // implement checking with the Permissions API (only works on chrome)
    // const permission = await navigator.permissions.query( { name: "microphone" } );
    // if (permission.state === "granted") {}

    console.log("getMicrophonePermission");

    if (!("MediaRecorder" in window)) {
      alert(
        "The MediaRecorder API is not supported in your browser and you will not be able to record audio in this browser."
      );
    }

    navigator.mediaDevices.getUserMedia({ audio: true }).then((streamData) => {
      setPermission(true);

      console.log("Recording started", streamData);
      setRecordingStatus("recording");

      //create new Media recorder instance using the stream
      const media = new MediaRecorder(streamData, { mimeType });
      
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

        console.log("data", event.data);

        localAudioChunks.push(event.data);
      };

      // @ts-ignore
      mediaRecorder.current.onstart = (event: any) => {
        console.log("Recording started");
        console.log("timestamp", event.timeStamp);

        // use the interval to track the duration of the recording
        interval.current = setInterval(() => {
          setDuration((prev) => prev + 1);
        }, 1000);
      };

      // @ts-ignore
      setAudioChunks(localAudioChunks);
    }).catch((err) => {
      // TODO: we should probably handle this error better
      console.log(err);
    });
  };

  const stopRecording = () => {
    setRecordingStatus("inactive");
    //stops the recording instance
    mediaRecorder.current.stop();
    mediaRecorder.current.onstop = () => {
      //creates a blob file from the audiochunks data
      const audioBlob = new Blob(audioChunks, { type: mimeType });
      //creates a playable URL from the blob file.
      const audioUrl = URL.createObjectURL(audioBlob);
      // stop the interval
      clearInterval(interval.current);
      setAudio(audioUrl);
      setAudioChunks([]);
    };
  };

  return (
    <Dialog
      onOpenChange={(value: boolean) => {
        if (!value) {
          clear();
        }
      }}
    >
      <DialogTrigger>
        <Button
          size={"sm"}
          variant="default"
          className="text-xs h-6 rounded-full flex items-center justify-center bg-brand-deepocean hover:bg-medicalblue-700"
          animated
          onClick={async () => await startRecording()}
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
            <p>{duration}</p>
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

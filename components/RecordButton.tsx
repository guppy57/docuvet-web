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
import { createDocuStream } from "@/lib/docustreams";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import { useCookies } from "react-cookie";
import SubmitDocustream from "@/components/docustreams/SubmitDocustream";
import PatientAvatar from "@/components/patients/PatientAvatar";
import { isChrome, isFirefox } from "react-device-detect";

const mimeType = isChrome || isFirefox ? "audio/webm" : "audio/mp4";

export default function RecordButton() {
  const queryClient = useQueryClient();
  const [cookies] = useCookies(["kreative_id_key"]);
  const [docustream, setDocustream] = useState<any>(null);
  const [permission, setPermission] = useState(false);
  const [stream, setStream] = useState<any>(null);
  const mediaRecorder = useRef(null);
  const [recordingStatus, setRecordingStatus] = useState<string>("inactive");
  const [audioChunks, setAudioChunks] = useState<any>([]);
  const [audio, setAudio] = useState<any>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const [startTime, setStartTime] = useState<Date>(0);
  const [remaining, setRemaining] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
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

  const intervalCallback = () => {
    if (mediaRecorder.current.state === "recording") {
      setDuration((prev) => prev + 1);
    }
  };

  const timeoutCallback = () => {
    intervalCallback();

    setStartTime(new Date());

    interval.current = setInterval(intervalCallback, 1000);
  }

  const startRecording = async () => {
    if (!("MediaRecorder" in window)) {
      alert(
        "The MediaRecorder API is not supported in your browser and you will not be able to record audio in this browser."
      );
    }

    navigator.mediaDevices
      .getUserMedia({
        video: false,
        audio: {
          autoGainControl: true,
          echoCancellation: true,
          noiseSuppression: true,
        },
      })
      .then((streamData) => {
        setPermission(true);

        console.log("streamData", streamData);
        setStream(streamData);

        //create new Media recorder instance using the stream
        const media = new MediaRecorder(streamData);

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

          setStartTime(new Date());
          setRecordingStatus("recording");

          // use the interval to track the duration of the recording
          interval.current = setInterval(intervalCallback, 1000);      
        };

        // @ts-ignore
        setAudioChunks(localAudioChunks);
      })
      .catch((err) => {
        // TODO: we should probably handle this error better
        console.log(err);
      });
  };

  const stopRecording = () => {
    //stops the recording instance
    // @ts-ignore
    mediaRecorder.current.stop();

    // @ts-ignore
    mediaRecorder.current.onstop = () => {
      stream.getTracks().forEach((track: any) => {
        track.stop();
        track.enabled = false;
      });
      //creates a blob file from the audiochunks data
      const audioBlob = new Blob(audioChunks, { type: mimeType });
      //creates a playable URL from the blob file.
      const audioUrl = URL.createObjectURL(audioBlob);

      // create a File object from the blob
      const file = new File([audioBlob], "audio.mp4", { type: mimeType });
      setAudioFile(file);
      // stop the interval
      clearInterval(interval.current);
      setAudio(audioUrl);
      setAudioChunks([]);
      setRecordingStatus("inactive");
    };
  };

  function pauseRecording() {
    if (mediaRecorder && mediaRecorder.current.state === "recording") {
      mediaRecorder.current.pause();

      const remaining = (new Date() - startTime) - (1000 * duration);

      console.log("remaining", remaining)

      setRemaining(remaining);
      clearInterval(interval.current);

      setRecordingStatus("paused");
    }
  }

  function resumeRecording() {
    if (mediaRecorder && mediaRecorder.current.state === "paused") {
      mediaRecorder.current.resume();

      setRecordingStatus("recording");
      setTimeout(timeoutCallback, remaining);
    }
  }

  const createDocustreamMutation = useMutation({
    mutationFn: async (key: string) => await createDocuStream(key),
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ["docustreams"] });
      setDocustream(data.docustream);
      setStage("creating");
    },
  });

  const getDurationString = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    const formattedHours = hours < 10 ? `0${hours}` : hours;
    const formattedMins = minutes < 10 ? `0${minutes}` : minutes;
    const formattedSecs =
      remainingSeconds < 10 ? `0${remainingSeconds}` : remainingSeconds;

    return `${formattedHours}:${formattedMins}:${formattedSecs}`;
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
              <DialogTitle className="flex items-center justify-start">
                <Record
                  weight="fill"
                  size={24}
                  className={`mr-2 text-red-500 ${
                    recordingStatus === "recording"
                      ? "animate-pulse"
                      : "opacity-50"
                  }`}
                />
                {`${getDurationString(duration)}`}
              </DialogTitle>
            </DialogHeader>
            {recordingStatus === "recording" || recordingStatus === "paused" ? (
              <div>
                <button onClick={stopRecording} type="button">
                  Stop Recording
                </button>
                <button onClick={pauseRecording}>Pause Recording</button>
                <button onClick={resumeRecording}>Resume Recording</button>
              </div>
            ) : null}
            {audio ? (
              <div className="audio-container">
                <audio src={audio} controls></audio>
                <a download href={audio}>
                  Download Recording
                </a>
                <Button
                  animated
                  fullWidth
                  animatedSize="grow"
                  className="w-full mt-5"
                  disabled={createDocustreamMutation.isPending}
                  onClick={async () => {
                    await createDocustreamMutation.mutateAsync(
                      cookies.kreative_id_key
                    );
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
              </div>
            ) : null}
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
              files={[audioFile!]}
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
                  <p className="text-brand-forrest font-medium">
                    Appointment Type
                  </p>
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
                <Button
                  onClick={async () => {
                    clear();
                    await startRecording();
                  }}
                >
                  Record another Docustream
                </Button>
              </DialogFooter>
            </DialogHeader>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

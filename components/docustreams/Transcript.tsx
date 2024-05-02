import { useMemo } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { ClipboardText, TrashSimple } from "@phosphor-icons/react/dist/ssr";
import { useCookies } from "react-cookie";
import { useQuery } from "@tanstack/react-query";
import { getDocuStreamTranscript } from "@/lib/transcripts";
import { useToast } from "@/components/ui/use-toast";
import TranscriptSkeleton from "@/components/appointments/TranscriptSkeleton";
import PatientAvatar from "../patients/PatientAvatar";
import { DSAudioFile } from "@/components/svgs/ds-audiofile";
import DSProvider from "@/components/docustreams/docustreams_table/DSProvider";

interface TranscriptProps {
  docustream_id: number;
  patientName: string;
  patientSpecies: string;
  patientIcon?: number;
  provider_id: number;
}

export default function Transcript(props: TranscriptProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const audioFileName = useMemo(() => {
    const patientName = props.patientName.replace(" ", "_").toLowerCase();
    const species = props.patientSpecies.toLowerCase();

    return `${patientName}_${species}.m4a`;
  }, []);

  const { isLoading, isSuccess, data } = useQuery({
    queryKey: ["docustream_transcript", props.docustream_id],
    queryFn: async () => {
      const transcript = await getDocuStreamTranscript({
        docustram_id: props.docustream_id,
        key: cookies.kreative_id_key,
      });

      return transcript;
    },
  });

  function handleCopy() {
    const text = document.getElementById("transcript")?.innerText;
    navigator.clipboard.writeText(text!);

    // @ts-ignore
    global?.analytics?.track("ds_transcript_copied_to_clipboard", {
      docustreamId: props.docustream_id,
    });

    toast({
      title: "Copied to clipboard",
      description: "The transcript has been copied to your clipboard.",
    });
  }

  function FormattedText(props: { text: string }) {
    const text = props.text;
    const newText = text.split("\n").map((str: string, index: number) => {
      if (str.length === 12) return null;
      return (
        <p key={index} className="mb-3">
          <span className="font-bold text-brand-forrest">
            {str.slice(0, 13).replace("_", " ")}
          </span>
          {str.slice(13, str.length)}
        </p>
      );
    });

    return newText;
  }

  if (isLoading) {
    return <TranscriptSkeleton />;
  }

  if (isSuccess) {
    return (
      <div className="mb-24">
        <div className="flex items-center mb-3 font-bold">
          <PatientAvatar
            speciesName={props.patientSpecies}
            iconInt={props.patientIcon}
            className="w-5 h-5 mr-1.5"
          />
          {props.patientName}
        </div>
        <div className="rounded-xl bg-white border border-neutrals-4 w-full px-5 py-3 mb-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <DSAudioFile className="h-16" />
            <div>
              <p className="text-lg font-bold">{audioFileName}</p>
              <DSProvider
                provider_id={props.provider_id}
                prefix="recorded by"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2 justify-end">
            <Button
              variant={"outline"}
              className="hover:border-red-100 hover:bg-red-100 hover:text-red-600"
            >
              <TrashSimple
                weight="bold"
                className="w-4 h-4 mr-2"
              />
              <p className="text-md font-medium">Delete file</p>
            </Button>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-neutrals-4 w-full py-8 px-10">
          <div className="flex items-center justify-end space-x-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={"ghost"}
                    size={"icon"}
                    className="text-neutrals-8"
                    onClick={handleCopy}
                  >
                    <ClipboardText
                      weight="bold"
                      className="w-4 h-4 text-neutrals-8"
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="w-[120px] p-2 flex items-center justify-center">
                  <p className="text-[14px] text-neutrals-10 font-medium">
                    Edit this note
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <h2 className="text-2xl text-center font-bold tracking-tight mb-6">
            Transcript
          </h2>
          <p className="text-neutrals-13" id="transcript">
            <FormattedText text={data.transcript} />
          </p>
        </div>
      </div>
    );
  }
}

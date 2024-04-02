import { useCookies } from "react-cookie";
import { useQuery } from "@tanstack/react-query";
import { getDocuStreamTranscript } from "@/lib/transcripts";
import TranscriptSkeleton from "@/components/appointments/TranscriptSkeleton";
import PatientAvatar from "../patients/PatientAvatar";

interface TranscriptProps {
  docustream_id: number;
  patientName: string;
  patientSpecies: string;
  patientIcon?: number;
}

export default function Transcript(props: TranscriptProps) {
  const [cookies] = useCookies(["kreative_id_key"]);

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
        <div className="rounded-xl bg-white border border-neutrals-4 w-full py-8 px-10">
          <p className="text-neutrals-13">
            <FormattedText text={data.transcript} />
          </p>
        </div>
      </div>
    );
  }
}

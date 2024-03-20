import { useCookies } from "react-cookie";
import { useQuery } from "@tanstack/react-query";
import { getTranscript } from "@/lib/transcripts";
import TranscriptSkeleton from "@/components/appointments/TranscriptSkeleton";

interface TranscriptProps {
  appointment_id: number;
  patient_id: number;
  appointment_type: string;
}

export default function Transcript(props: TranscriptProps) {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { isLoading, isSuccess, data } = useQuery({
    queryKey: ["transcript", props.appointment_id, props.patient_id],
    queryFn: async () => {
      const transcript = await getTranscript({
        appointmentId: props.appointment_id,
        patientId: props.patient_id,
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
      <div className="rounded-xl bg-white border border-neutrals-4 w-full pt-8 pb-12 px-10">
        <p className="text-neutrals-13">
          <FormattedText text={data.transcript} />
        </p>
      </div>
    );
  }
}

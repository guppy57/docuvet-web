import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface RenderTranscriptProps {
  docustreamId: number;
  transcript: string;
  doctorSpeakerLabel?: string;
  doctorAvatar: string;
  doctorFullName: string;
}

export default function RenderTranscript(props: RenderTranscriptProps) {
  if (props.transcript === "No audio transcript available") {
    return <p className="text-neutrals-8 italic">{props.transcript}</p>;
  }

  console.log(props.doctorSpeakerLabel);

  const nonDoctorSpeakers: string[] = [];

  const displayTranscript = props.transcript
    .split("\n")
    .map((str: string, index: number) => {
      if (!str.includes(":")) return null;

      const label = str.split(":")[0];
      const isDoctor = label === props.doctorSpeakerLabel;
      const textColor = isDoctor
        ? "text-brand-deepocean"
        : "text-brand-forrest";

      if (!nonDoctorSpeakers.includes(label) && !isDoctor) {
        nonDoctorSpeakers.push(label);
      }

      if (isDoctor) {
        return (
          <p key={index} className="mb-5">
            <Avatar className="w-5 h-5 text-sm mr-2 inline-block -mb-1">
              <AvatarImage src={props.doctorAvatar} alt="Provider Avatar" />
              <AvatarFallback delayMs={300}>
                {props.doctorFullName.slice(0, 1)}
              </AvatarFallback>
            </Avatar>
            <span className={`font-bold ${textColor}`}>
              {props.doctorFullName}:
            </span>
            <span>{str.split(":")[1]}</span>
          </p>
        );
      }

      const speakerIndex = nonDoctorSpeakers.indexOf(label) + 1;
      const displayedLabel = `Speaker ${speakerIndex}`;
      const iconInt =
        parseInt(props.docustreamId.toString().slice(-1)) + speakerIndex;

      return (
        <p key={index} className="mb-5">
            <Avatar className="w-5 h-5 text-sm mr-2 inline-block -mb-1">
              <AvatarImage
                src={`/customers/avatars/${iconInt}.png`}
                alt={`${displayedLabel} avatar photo`}
              />
              <AvatarFallback delayMs={300}>
                {speakerIndex.toString()}
              </AvatarFallback>
            </Avatar>
            <span className={`font-bold ${textColor}`}>{displayedLabel}:</span>
          <span>{str.split(":")[1]}</span>
        </p>
      );
    });

  return displayTranscript;
}

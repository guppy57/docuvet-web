/* eslint-disable jsx-a11y/alt-text */
import { Text, Image } from "@react-pdf/renderer";

interface RenderTranscriptPDFProps {
  docustreamId: number;
  transcript: string;
  doctorSpeakerLabel?: string;
  doctorAvatar: string;
  doctorFullName: string;
}

export default function RenderTranscriptPDF(props: RenderTranscriptPDFProps) {
  if (props.transcript === "No audio transcript available") {
    return (
      <Text style={{ fontStyle: "italic", color: "#6d6c6d" }}>
        {props.transcript}
      </Text>
    );
  }

  const nonDoctorSpeakers: string[] = [];

  const displayTranscriptPDF = props.transcript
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
          <Text key={index} style={{ marginBottom: 12, fontSize: 12 }}>
            <Text style={{ fontWeight: "bold", color: textColor }}>
              {props.doctorFullName}:
            </Text>
            <Text>{str.split(":")[1]}</Text>
          </Text>
        );
      }

      const speakerIndex = nonDoctorSpeakers.indexOf(label) + 1;
      const displayedLabel = `Speaker ${speakerIndex}`;
      const iconInt =
        parseInt(props.docustreamId.toString().slice(-1)) + speakerIndex;

      return (
        <Text key={index} style={{ marginBottom: 12, fontSize: 12 }}>
          <Text style={{ fontWeight: "bold", color: textColor }}>
            {displayedLabel}:
          </Text>
          <Text>{str.split(":")[1]}</Text>
        </Text>
      );
    });

  return displayTranscriptPDF;
}

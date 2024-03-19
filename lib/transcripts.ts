interface GetTranscriptProps {
  appointmentId: number;
  patientId: number;
  key: string;
}

export async function getTranscript(props: GetTranscriptProps) {
  const response = await fetch(
    `${process.env.REACT_APP_API_URL}/appointments/${props.appointmentId}/transcript?patient_id=${props.patientId}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Kreative-Id-Key": props.key,
      },
    }
  );

  const data = await response.json();
  return data;
}
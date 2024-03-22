interface GetEmailProps {
  appointment_id: number;
  key: string;
}

export async function getAppointmentEmail(props: GetEmailProps) {
  let requestUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/api/appointment_email/${props.appointment_id}`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
  });

  const data = await response.json();
  return data.appointment_email;
}
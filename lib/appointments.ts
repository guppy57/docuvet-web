interface GetAppointmentsProps {
  start_time: Date,
  end_time: Date,
  key: string,

}

// eventually we will allow filtering by status
export async function getAppointments({
  start_time,
  end_time,
  key,
}: GetAppointmentsProps): Promise<any> {
  const start = start_time.toISOString();
  const end = end_time.toISOString();

  let requestUrl = 
    `${process.env.NEXT_PUBLIC_API_URL}/api/veterinarians/appointments?start_time=${start}&end_time=${end}`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Kreative-Id-Key": key,
    },
  });

  const data = await response.json();
  return data.appointments;
}
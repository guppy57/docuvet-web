interface GetAppointmentsProps {
  start_time: Date,
  end_time: Date,
  key: string,
}

interface getAppointmentByIdProps {
  id: string | undefined | void,
  key: string,
}

interface getAppointmentRecordForPatientProps {
  appointment_id: number,
  patient_id: number,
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
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
  });

  const data = await response.json();
  return data;
}

export async function getAppointmentById({
  id,
  key,
}: getAppointmentByIdProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments/${id}`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
  });

  const data = await response.json();
  return data.appointment;
}

export async function getAppointmentRecordForPatient({
  appointment_id,
  patient_id,
  key,
}: getAppointmentRecordForPatientProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments/${appointment_id}/patients/${patient_id}/records`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
  });

  const data = await response.json();
  return data;
}
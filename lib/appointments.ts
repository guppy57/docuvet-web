interface GetAppointmentsProps {
  start_time: Date,
  end_time: Date,
  key: string,
}

interface getAppointmentByIdProps {
  id: string | undefined | void,
  key: string,
}

interface GetAppointmentsByUserProps {
  start_time: Date,
  end_time: Date,
  key: string,
  user_id: number,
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
    `${process.env.NEXT_PUBLIC_API_URL}/api/appointments?start_time=${start}&end_time=${end}`;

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

export async function getAppointmentsByUser(props: GetAppointmentsByUserProps): Promise<any> {
  const start = props.start_time.toISOString();
  const end = props.end_time.toISOString();

  let requestUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/api/veterinarians/${props.user_id}/appointments?start_time=${start}&end_time=${end}&user_id=${props.user_id}`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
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

interface ApointmentPatient {
  patient_id: number;
  appointment_type_id: number;
}

interface NewAppointmentProps {
  key: string;
  provider_id: number;
  start_time: string;
  end_time?: string;
  customer_id: number;
  appointment_patients: ApointmentPatient[];
}

export async function createAppointment(props: NewAppointmentProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments`;

  const newAppointment: any = await fetch(requestUrl, {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({
      provider_id: props.provider_id,
      start_time: props.start_time,
      end_time: props.end_time,
      customer_id: props.customer_id,
      status: "Not started",
    }),
  });

  const appointment = await newAppointment.json();
  const appt_id = appointment.appointment.id;

  for (let i = 0; i < props.appointment_patients.length; i++) {
    let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments/${appt_id}/patients`;

    const resp = await fetch(requestUrl, {
      method: 'PUT',
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Kreative-Id-Key": props.key,
      },
      body: JSON.stringify({
        patient_id: props.appointment_patients[i].patient_id,
        appointment_type_id: props.appointment_patients[i].appointment_type_id,
      }),
    });

    console.log(await resp.json());
  }

  return true;
}

interface EditAppointmentProps {
  key: string;
  appointment_id: number,
  provider_id: number;
  start_time: string;
  end_time?: string;
  customer_id: number;
  appointment_patients: ApointmentPatient[];
  old_patients: number[],
  new_patients: number[],
}

export async function editAppointment(props: EditAppointmentProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments/${props.appointment_id}`;

  await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({
      provider_id: props.provider_id,
      start_time: props.start_time,
      end_time: props.end_time,
      customer_id: props.customer_id,
      status: "Not started",
    }),
  });

  // get the difference between old patients and new patients
  let difference = props.new_patients
    .filter(x => !props.old_patients.includes(x))
    .concat(props.old_patients.filter(x => !props.new_patients.includes(x)));

  // delete all the appointment patients in difference
  for (let i = 0; i < difference.length; i++) {
    let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments/${props.appointment_id}/patients/${difference[i]}`;

    await fetch(requestUrl, {
      method: 'DELETE',
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Kreative-Id-Key": props.key,
      },
    });
  }

  for (let i = 0; i < props.appointment_patients.length; i++) {
    let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments/${props.appointment_id}/patients`;

    const resp = await fetch(requestUrl, {
      method: 'PUT',
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Kreative-Id-Key": props.key,
      },
      body: JSON.stringify({
        patient_id: props.appointment_patients[i].patient_id,
        appointment_type_id: props.appointment_patients[i].appointment_type_id,
      }),
    });
  }

  return true;
}

interface DeleteAppointmentProps {
  key: string;
  appointment_id: number;
}

export async function deleteAppointment(props: DeleteAppointmentProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/appointments/${props.appointment_id}`;

  await fetch(requestUrl, {
    method: 'DELETE',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
  });

  return true;
}
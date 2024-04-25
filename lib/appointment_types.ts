interface SectionData {
  id: number;
  order: number;
}
interface ApptTypeData {
  title?: string;
  additional_description?: string;
  sections: SectionData[];
}

export async function getAppointmentTypes(key: string) {
  let requestUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/api/appointment_types`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
  });

  const data = await response.json();

  console.log(data)
  
  return data;
}

export async function deleteAppointmentType(key: string, appointment_type_id: number) {
  let requestUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/api/appointment_types/${appointment_type_id}`;

  const response = await fetch(requestUrl, {
    method: 'DELETE',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
  });

  return response;
}

export async function createAppointmentType(key: string, type: ApptTypeData) {
  let requestUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/api/appointment_types`;

  const response = await fetch(requestUrl, {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify(type),
  });

  const data = await response.json();
  return data;
}

export async function editAppointmentType(key: string, appointment_type_id: number, type: ApptTypeData) {
  let requestUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/api/appointment_types/${appointment_type_id}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify(type),
  });

  const data = await response.json();
  return data;
}
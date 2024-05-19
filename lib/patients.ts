interface GetPatientsProps {
  key: string;
  customerId?: number;
}

export async function getPatients(props: GetPatientsProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/patients`;

  if (props.customerId) {
    requestUrl += `?customer_id=${props.customerId}`;
  }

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

interface CreateNewPatientProps {
      name: string;
  species_id: number;
  customer_id?: number;
  key: string;
}

export async function createPatient(props: CreateNewPatientProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/patients`;

  const response = await fetch(requestUrl, {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({ 
      name: props.name, 
      species_id: props.species_id,
      customer_id: props.customer_id 
    }),
  });

  const data = await response.json();
  return data;
}

interface EditPatientProps {
  id: number;
  name: string;
  speciesId: number;
  key: string;
  customerId?: number;
}

export async function editPatient(props: EditPatientProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/patients/${props.id}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({ 
      name: props.name, 
      species_id: props.speciesId,
      customer_id: props.customerId,
    }),
  });

  const data = await response.json();
  return data;
}

interface DeletePatientProps {
  id: number;
  key: string;
}

export async function deletePatient(props: DeletePatientProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/patients/${props.id}`;

  const response = await fetch(requestUrl, {
    method: 'DELETE',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
  });

  const data = await response.json();
  return data;
}
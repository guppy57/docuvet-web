export async function getDocuStreamsForClinic(props: { key: string }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/clinics/docustreams`;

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

export async function getDocuStreamById(props: { key: string, id: string }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${props.id}`;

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

export async function deleteDocuStream(props: { key: string, id: number }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${props.id}`;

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

export async function updateDocuStream(props: { key: string, id: number, data: any }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${props.id}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify(props.data),
  });

  const data = await response.json();
  return data;
}

export async function getDocuStreamEmail(props: { key: string, id: number }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${props.id}/email`;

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


export async function reviseDocustreamEmail(props: { key: string, id: number, email: string }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${props.id}/email`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({ email: props.email }),
  });

  const data = await response.json();
  return data;
}


export async function getDocuStreamNotes(props: { key: string, id: number }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${props.id}/notes`;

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

interface NewFieldProps {
  id: number;
  value: string;
}

interface UpsertFieldsProps {
  key: string;
  id: number;
  fields: NewFieldProps[];
}


// TODO: update this function when Charles makes the real one
export async function upsertDocustreamFields(props: UpsertFieldsProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${props.id}/fields`;

  const response = await fetch(requestUrl, {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify(props.fields),
  });

  const data = await response.json();
  return data;
}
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
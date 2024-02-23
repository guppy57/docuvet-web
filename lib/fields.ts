export async function getFields(kreative_id_key: string) {
  const requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/fields`

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": kreative_id_key,
    },
  });

  const data = await response.json();
  return data;
}
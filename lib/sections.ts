export async function getSections(key: string) {
  const requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/sections`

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
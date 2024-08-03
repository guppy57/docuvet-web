export async function getDocumentTypes(key: string) {
  const requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/document_types`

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
export async function getDocustreamDocumentsWithContent(key: string, docustreamId: number) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${docustreamId}/documents?include_content=true`;

  const response = await fetch(requestUrl, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Kreative-Id-Key": key,
    },
  });

  const data = await response.json();
  return data;
}
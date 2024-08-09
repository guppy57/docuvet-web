export async function getDocumentTypes(
  key: string,
  withInstructions: boolean = false
) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/document_types`;

  if (withInstructions) {
    requestUrl += "?with_instructions=true";
  }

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

export async function updateDocumentType(key: string, id: number, data: any) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/document_types/${id}`;

  const response = await fetch(requestUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify(data),
  });

  return await response.json();
}

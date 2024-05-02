export async function deleteAudioForDocustream({ key, docustreamId }: { key: string, docustreamId: number }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/docustreams/${docustreamId}/audio`;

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
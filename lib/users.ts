interface GetUserTitleProps {
  key: string;
  ksn: number;
}

interface UpdateTitleProps {
  title: string;
  ksn: number;
  key: string;
}

export async function getUser({ ksn, key }: GetUserTitleProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/veterinarians/${ksn}`;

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

export async function updateTitle({ title, ksn, key }: UpdateTitleProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/veterinarians/${ksn}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify({ title }),
  });

  const data = await response.json();
  return data;
}
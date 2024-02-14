interface SingleUserProps {
  key: string;
  ksn: number;
}

interface UpdateTitleProps {
  title: string;
  ksn: number;
  key: string;
}

interface GetAccountListProps {
  key: string,
}

export async function getAccountList({
  key,
}: GetAccountListProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/clinics/users`;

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

export async function getUser({ ksn, key }: SingleUserProps): Promise<any> {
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

export async function removeUser({ ksn, key }: SingleUserProps): Promise<any> {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/veterinarians/${ksn}`;
  let response;

  try {
    response = await fetch(requestUrl, {
      method: 'DELETE',
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Kreative-Id-Key": key,
      },
    });
  } catch (e: any) {
    throw new Error(e);
  }

  const data = await response.json();
  return data;
}
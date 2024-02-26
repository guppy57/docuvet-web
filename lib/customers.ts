interface GetCustomersProps {
  key: string;
}

export async function getCustomers({ key }: GetCustomersProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/customers`;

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
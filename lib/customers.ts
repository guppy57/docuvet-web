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

interface NewCustomerProps {
  firstName: string;
  lastName: string;
  email: string;
  key: string;
}

export async function createCustomer({ firstName, lastName, email, key }: NewCustomerProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/customers`;

  const response = await fetch(requestUrl, {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify({
      first_name: firstName,
      last_name: lastName,
      email: email,
    }),
  });

  const data = await response.json();
  return data;
}
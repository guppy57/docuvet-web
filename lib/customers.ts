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
  name: string;
  email: string;
  key: string;
}

export async function createCustomer({ name, email, key }: NewCustomerProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/customers`;

  const response = await fetch(requestUrl, {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify({
      name,
      email: email,
    }),
  });

  const data = await response.json();
  return data;
}

interface DeleteCustomerProps {
  id: number;
  key: string;
}

export async function deleteCustomer({ id, key }: DeleteCustomerProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/customers/${id}`;

  const response = await fetch(requestUrl, {
    method: 'DELETE',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
  });

  return true;
}

interface EditCustomerProps {
  id: number;
  name: string;
  email: string;
  key: string;
}

export async function editCustomer({id, key, name, email}: EditCustomerProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/customers/${id}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify({
      name,
      email: email,
    }),
  });

  const data = await response.json();
  return data;
}

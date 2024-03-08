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
  firstName: string;
  lastName: string;
  email: string;
  key: string;
}

export async function editCustomer(props: EditCustomerProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/customers/${props.id}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({
      first_name: props.firstName,
      last_name: props.lastName,
      email: props.email,
    }),
  });

  const data = await response.json();
  return data;
}

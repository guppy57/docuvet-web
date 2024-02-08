interface GetClinicProps {
  key: string;
}

interface UpdateClinicProps {
  key: string;
  clinic_id: number;
  name?: string;
  address?: {
    address1?: string;
    address2?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  }
}

export async function getClinic(props: GetClinicProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/veterinarians/clinics`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
  });

  const data = await response.json();
  return data;
}

export async function updateClinic(props: UpdateClinicProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/veterinarians/clinics/${props.clinic_id}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({
      name: props.name,
      address_1: props.address?.address1,
      address_2: props.address?.address2,
      city: props.address?.city,
      state: props.address?.state,
      zip: props.address?.zip,
      country: props.address?.country,
    }),
  });

  const data = await response.json();
  return data;
}
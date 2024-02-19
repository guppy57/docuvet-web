interface getSubscriptionProps {
  key: string;
}

export async function getSubscription(props: getSubscriptionProps) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/stripe/subscription`;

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
export async function getFieldPreferences({ key }: { key: string }) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/field_preferences`;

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

export async function updateNaDefault(props: { key: string, newValue: string, fieldPreferenceId: number}) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/field_preferences/${props.fieldPreferenceId}`;

  const response = await fetch(requestUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Kreative-Id-Key": props.key,
    },
    body: JSON.stringify({
      na_default: props.newValue,
    }),
  });

  const data = await response.json();
  return data;
}
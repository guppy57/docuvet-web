import _ from "lodash";

interface Template {
  title: string;
  additional_description: string;
  template: string;
  emoji_icon: string;
  promote_to_clinic: boolean;
}

export async function getTemplates(key: string) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/templates?with_content=true`;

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

export async function getTemplatesWithoutContent(key: string) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/templates`;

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

export async function createTemplate(key: string, template: Template) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/templates`;

  const response = await fetch(requestUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify(template),
  });

  const data = await response.json();
  return data;
}

export async function updateTemplate(key: string, id: number, template: Template) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/templates/${id}`;

  const response = await fetch(requestUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Kreative-Id-Key": key,
    },
    body: JSON.stringify(template),
  });

  const data = await response.json();
  return data;
}

export async function deleteTemplate(key: string, id: number) {
  let requestUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/templates/${id}`;

  await fetch(requestUrl, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Kreative-Id-Key": key,
    },
  });
  
  return true;
}
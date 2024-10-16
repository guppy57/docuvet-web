import useRequest from "@/hooks/useRequest";

function useRoles() {
  const { makeRequest } = useRequest();
  const API = process.env.NEXT_PUBLIC_API_URL!;

  const replaceRolesForUser = async (ksn: number, email: string, newRoles: string[], oldRoles: string[]) => {
    const url = `${API}/api/veterinarians/${ksn}/roles`;
    let response;

    try {
      response = await makeRequest("POST", url, {
        email,
        new_roles: newRoles,
        old_roles: oldRoles
      });
    } catch (e: any) {
      throw new Error(e);
    }

    return await response.json();
  }

  return { replaceRolesForUser };
}

export default useRoles;
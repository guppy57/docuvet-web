import useRequest from "@/hooks/useRequest";

function useUsers() {
  const { makeRequest } = useRequest();
  const API = process.env.NEXT_PUBLIC_API_URL;

  const getAccountList = async () => {
    const url = `${API}/api/clinics/users`;
    return await makeRequest("GET", url);
  };

  const getProviders = async () => {
    const url = `${API}/api/clinics/providers`;
    return await makeRequest("GET", url);
  };

  const getUser = async (ksn: number) => {
    const url = `${API}/api/veterinarians/${ksn}`;
    return await makeRequest("GET", url);
  };

  const getCurrentUser = async () => {
    const url = `${API}/api/veterinarians/me`;
    return await makeRequest("GET", url);
  };

  const updateUser = async (ksn: number, data: any) => {
    const url = `${API}/api/veterinarians/${ksn}`;
    return await makeRequest("PUT", url, data);
  };

  const removeUser = async (ksn: number, email: string) => {
    const url = `${API}/api/veterinarians/${ksn}`;
    try {
      return await makeRequest("DELETE", url, { email });
    } catch (e: any) {
      throw new Error(e);
    }
  };

  interface NewUserBody {
    invite_code: string;
    fname: string;
    lname: string;
    email: string;
    title: string;
    species_served: string;
  }

  const createNewUser = async (body: NewUserBody) => {
    const url = `${API}/api/veterinarians/onboarding`;
    try {
      return await makeRequest("POST", url, body);
    } catch (e: any) {
      throw new Error(e);
    }
  };

  const getProviderCount = async () => {
    const url = `${API}/api/veterinarians/providers_count`;
    return await makeRequest("GET", url);
  }

  const updateTtl = async (ksn: number, ttl?: number) => {
    const url = `${API}/api/veterinarians/${ksn}`;
    return await makeRequest("PUT", url, { audio_file_ttl: ttl });
  }

  const updateLogo = (file: any) => {
    const url = `${API}/api/veterinarians/logo`;
    const formData = new FormData();
    formData.append("logo", file);
    return makeRequest("POST", url, formData);
  }

  return {
    getAccountList,
    getProviders,
    getUser,
    getCurrentUser,
    updateUser,
    removeUser,
    createNewUser,
    getProviderCount,
    updateTtl,
    updateLogo,
  };
}

export default useUsers;

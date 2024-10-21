import useRequest from "@/hooks/useRequest";

interface UpdateClinicBody {
  name?: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

interface UpdateClinicTtlBody {
  audio_file_ttl: number;
  is_overriding_audio_file_ttl: boolean | string;
}

interface OnboardingBody {
  clinic_name: string;
  user_email: string;
  user_title: string;
  user_species_served: string;
  frequency: string;
}

function useClinics() {
  const { makeRequest } = useRequest();
  const API = process.env.NEXT_PUBLIC_API_URL;

  const onboardClinicAndUser = async (body: OnboardingBody) => {
    const url = `${API}/api/clinics/onboarding`;
    return await makeRequest("POST", url, body);
  }

  const getClinic = async () => {
    const url = `${API}/api/veterinarians/clinics`;
    return await makeRequest("GET", url);
  }

  const updateClinic = async (body: UpdateClinicBody) => {
    const url = `${API}/api/clinics/update`;
    return await makeRequest("PATCH", url, body);
  }

  const updateAudioFileTtl = async (body: UpdateClinicTtlBody) => {
    const url = `${API}/api/clinics/update`;
    const res = await makeRequest("PATCH", url, body);
    return { res };
  }

  return { onboardClinicAndUser, getClinic, updateClinic, updateAudioFileTtl };
}

export default useClinics;
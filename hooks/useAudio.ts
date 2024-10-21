import useRequest from "@/hooks/useRequest";

function useAudio() {
  const { makeRequest } = useRequest();
  const API = process.env.NEXT_PUBLIC_API_URL!;

  const deleteAudioForDocustream = async (docustreamId: number) => {
    const url = `${API}/api/docustreams/${docustreamId}/audio`;
    return await makeRequest("DELETE", url);
  };

  const uploadAudioForDocustream = async (docustreamId: number, files: File[], length: number) => {
    const url = `${API}/api/docustreams/${docustreamId}/audio?length=${length}`;
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("audio_files", file);
    });

    return await makeRequest("PUT", url, formData);
  };

  return { deleteAudioForDocustream, uploadAudioForDocustream };
}

export default useAudio;
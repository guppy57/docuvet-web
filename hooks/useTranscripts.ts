import useRequest from "@/hooks/useRequest";

function useTranscripts() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;
    
    const getTranscript = async (docustreamId: number) => {
        const url = `${API}/api/transcripts/docustreams/${docustreamId}`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    return { getTranscript }
}

export default useTranscripts;
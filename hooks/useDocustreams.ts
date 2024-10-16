import useRequest from "@/hooks/useRequest";

function useDocustreams() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;

    const createDocustream = async (startTime?: string) => {
        const url = `${API}/api/docustreams`;
        const response = await makeRequest("POST", url, { start_time: startTime });
        return await response.json();
    }

    const getDocustreamsForClinic = async (start?: string, end?: string) => {
        const url = `${API}/api/docustreams/clinic?${start ? `start_time=${start}` : ""}${end ? `&end_time=${end}` : ""}`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    const getDocustreamsForProvider = async (ksn: number, start?: string, end?: string) => {
        const url = `${API}/api/docustreams?ksn=${ksn}${start ? `&start_time=${start}` : ""}${end ? `&end_time=${end}` : ""}`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    const getArchivedDocustreams = async () => {
        const url = `${API}/api/docustreams/archived`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    const getDocustreamById = async (id: string) => {
        const url = `${API}/api/docustreams/${id}`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    const deleteDocustream = async (id: string) => {
        const url = `${API}/api/docustreams/${id}`;
        const response = await makeRequest("DELETE", url);
        return await response.json();
    }

    const archiveDocustream = async (id: string) => {
        const url = `${API}/api/docustreams/${id}/archive`;
        const response = await makeRequest("POST", url);
        return await response.json();
    }

    const updateDocustream = async (id: number, data: any) => {
        const url = `${API}/api/docustreams/${id}`;
        const response = await makeRequest("PUT", url, data);
        return await response.json();
    }

    return { createDocustream, getDocustreamsForClinic, getDocustreamsForProvider, getArchivedDocustreams, getDocustreamById, deleteDocustream, archiveDocustream, updateDocustream };
}

export default useDocustreams;
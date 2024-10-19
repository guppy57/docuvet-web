import useRequest from "@/hooks/useRequest";

function useDocustreams() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;

    const createDocustream = async (startTime?: string) => {
        const url = `${API}/api/docustreams`;
        return await makeRequest("POST", url, { start_time: startTime });
    }

    const getDocustreamsForClinic = async (start?: string, end?: string) => {
        const url = `${API}/api/docustreams/clinic?${start ? `start_time=${start}` : ""}${end ? `&end_time=${end}` : ""}`;
        return await makeRequest("GET", url);
    }

    const getDocustreamsForProvider = async (ksn: number, start?: string, end?: string) => {
        const url = `${API}/api/docustreams?ksn=${ksn}${start ? `&start_time=${start}` : ""}${end ? `&end_time=${end}` : ""}`;
        return await makeRequest("GET", url);
    }

    const getArchivedDocustreams = async () => {
        const url = `${API}/api/docustreams/archive`;
        return await makeRequest("GET", url);
    }

    const getDocustreamById = async (id: string) => {
        const url = `${API}/api/docustreams/${id}`;
        return await makeRequest("GET", url);
    }

    const deleteDocustream = async (id: string) => {
        const url = `${API}/api/docustreams/${id}`;
        return await makeRequest("DELETE", url);
    }

    const archiveDocustream = async (id: string) => {
        const url = `${API}/api/docustreams/${id}/archive`;
        return await makeRequest("DELETE", url);
    }

    const updateDocustream = async (id: number, data: any) => {
        const url = `${API}/api/docustreams/${id}`;
        return await makeRequest("PUT", url, data);
    }

    return { createDocustream, getDocustreamsForClinic, getDocustreamsForProvider, getArchivedDocustreams, getDocustreamById, deleteDocustream, archiveDocustream, updateDocustream };
}

export default useDocustreams;
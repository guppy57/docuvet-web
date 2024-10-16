import useRequest from "@/hooks/useRequest";

function useDocumentTypes() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;

    const getDocumentTypes = async (withInstructions?: boolean) => {
        const url = `${API}/api/document_types${withInstructions ? "?with_instructions=true" : ""}`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    const getPrebuiltDocumentTypes = async () => {
        const url = `${API}/api/document_types/prebuilt`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    const updateDocumentType = async (id: number, data: any) => {
        const url = `${API}/api/document_types/${id}`;
        const response = await makeRequest("PUT", url, data);
        return await response.json();
    }

    const deleteDocumentType = async (id: number) => {
        const url = `${API}/api/document_types/${id}`;
        const response = await makeRequest("DELETE", url);
        return await response.json();
    }

    const createDocumentType = async (name: string, emoji: string, category: string, instructions: string) => {
        const url = `${API}/api/document_types`;
        const response = await makeRequest("POST", url, { name, emoji_icon: emoji, category, instructions });
        return await response.json();
    }

    return { getDocumentTypes, getPrebuiltDocumentTypes, updateDocumentType, deleteDocumentType, createDocumentType };
}

export default useDocumentTypes;
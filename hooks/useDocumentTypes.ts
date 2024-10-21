import useRequest from "@/hooks/useRequest";

function useDocumentTypes() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;

    const getDocumentTypes = async (withInstructions?: boolean) => {
        const url = `${API}/api/document_types${withInstructions ? "?with_instructions=true" : ""}`;
        return await makeRequest("GET", url);
    }

    const getPrebuiltDocumentTypes = async () => {
        const url = `${API}/api/document_types/prebuilt`;
        return await makeRequest("GET", url);
    }

    const updateDocumentType = async (id: number, data: any) => {
        const url = `${API}/api/document_types/${id}`;
        return await makeRequest("PUT", url, data);
    }

    const deleteDocumentType = async (id: number) => {
        const url = `${API}/api/document_types/${id}`;
        return await makeRequest("DELETE", url);
    }

    const createDocumentType = async (name: string, emoji: string, category: string, instructions: string) => {
        const url = `${API}/api/document_types`;
        return await makeRequest("POST", url, { name, emoji_icon: emoji, category, instructions });
    }

    return { getDocumentTypes, getPrebuiltDocumentTypes, updateDocumentType, deleteDocumentType, createDocumentType };
}

export default useDocumentTypes;
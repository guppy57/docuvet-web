import useRequest from "@/hooks/useRequest";

function useDocuments() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;

    const getDocumentsWithContent = async (docustreamId: number) => {
        const url = `${API}/api/docustreams/${docustreamId}/documents?include_content=true`;
        const response = await makeRequest("GET", url);
        return await response.json();
    }

    const updateDocument = async (documentId: number, data: any) => {
        const url = `${API}/api/documents/${documentId}`;
        const response = await makeRequest("PUT", url, data);
        return await response.json();
    }

    const deleteDocument = async (documentId: number) => {
        const url = `${API}/api/documents/${documentId}`;
        const response = await makeRequest("DELETE", url);
        return await response.json();
    }

    const addScoreForDocument = async (documentId: number, score: number, feedback?: string) => {
        const url = `${API}/api/documents/${documentId}/score`;
        const response = await makeRequest("POST", url, { score, feedback });
        return await response.json();
    }

    const createDocument = async (docustreamId: number, documentTypes: number[]) => {
        const url = `${API}/api/docustreams/${docustreamId}/documents`;
        const response = await makeRequest("POST", url, { document_types: documentTypes });
        return await response.json();
    }

    return { getDocumentsWithContent, updateDocument, deleteDocument, addScoreForDocument, createDocument };
}

export default useDocuments;
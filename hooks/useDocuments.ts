import useRequest from "@/hooks/useRequest";

function useDocuments() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;

    const getDocumentsWithContent = async (docustreamId: number) => {
        const url = `${API}/api/docustreams/${docustreamId}/documents?include_content=true`;
        return await makeRequest("GET", url);
    }

    const updateDocument = async (documentId: number, data: any) => {
        const url = `${API}/api/documents/${documentId}`;
        return await makeRequest("PUT", url, data);
    }

    const deleteDocument = async (documentId: number) => {
        const url = `${API}/api/documents/${documentId}`;
        return await makeRequest("DELETE", url);
    }

    const addScoreForDocument = async (documentId: number, score: number, feedback?: string) => {
        const url = `${API}/api/documents/${documentId}/score`;
        return await makeRequest("POST", url, { score, feedback });
    }

    const createDocument = async (docustreamId: number, documentTypes: number[]) => {
        const url = `${API}/api/docustreams/${docustreamId}/documents`;
        return await makeRequest("POST", url, { document_types: documentTypes });
    }

    return { getDocumentsWithContent, updateDocument, deleteDocument, addScoreForDocument, createDocument };
}

export default useDocuments;
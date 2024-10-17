import useRequest from "@/hooks/useRequest";

function useInvites() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;
    
    const getClinicInvites = async () => {
        const url = `${API}/api/invites`;
        return await makeRequest("GET", url);
    };
    
    const cancelInvite = async (inviteId: string) => {
        const url = `${API}/api/invites/${inviteId}/cancel`;
        return await makeRequest("DELETE", url);
    };
    
    const deleteInvite = async (inviteId: string) => {
        const url = `${API}/api/invites/${inviteId}`;
        await makeRequest("DELETE", url);
    };
    
    const getInvite = async (inviteId: string) => {
        const url = `${API}/api/invites/${inviteId}`;
        const response = await makeRequest("GET", url);
        
        return response.status === 404 ? 404 : response;
    };
    
    const createNewInvite = async (email: string, role: string, isAdmin: boolean) => {
        const url = `${API}/api/invites`;
        return await makeRequest("POST", url, {
            invitee_email: email,
            is_provider: role === "provider",
            is_admin: isAdmin,
        });
    };
    
    return { getClinicInvites, cancelInvite, deleteInvite, getInvite, createNewInvite };
}

export default useInvites;
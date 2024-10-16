import useRequest from "@/hooks/useRequest";

function useInvites() {
    const { makeRequest } = useRequest();
    const API = process.env.NEXT_PUBLIC_API_URL;
    
    const getClinicInvites = async () => {
        const url = `${API}/api/invites`;
        const response = await makeRequest("GET", url);
        return await response.json();
    };
    
    const cancelInvite = async (inviteId: string) => {
        const url = `${API}/api/invites/${inviteId}/cancel`;
        const response = await makeRequest("DELETE", url);
        return await response.json();
    };
    
    const deleteInvite = async (inviteId: string) => {
        const url = `${API}/api/invites/${inviteId}`;
        await makeRequest("DELETE", url);
    };
    
    const getInvite = async (inviteId: string) => {
        const url = `${API}/api/invites/${inviteId}`;
        const response = await makeRequest("GET", url);
        
        if (response.status === 404) return 404;
        
        return await response.json();
    };
    
    const createNewInvite = async (email: string, role: string, isAdmin: boolean) => {
        const url = `${API}/api/invites`;
        const response = await makeRequest("POST", url, {
            invitee_email: email,
            is_provider: role === "provider",
            is_admin: isAdmin,
        });
        return await response.json();
    };
    
    return { getClinicInvites, cancelInvite, deleteInvite, getInvite, createNewInvite };
}

export default useInvites;
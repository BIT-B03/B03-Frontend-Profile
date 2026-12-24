import API from './api';

// ADMIN SETTINGS
export const getApplicantRetention = async () => {
    const response = await API.get('/admin/settings/pelamar-retention');
    return response.data;
};

export const updateApplicantRetention = async (days) => {
    const response = await API.put('/admin/settings/pelamar-retention', { days });
    return response.data;
};

export const getDefaultGeneration = async () => {
    const response = await API.get('/admin/settings/default-generation');
    return response.data;
};

export const updateDefaultGeneration = async (generation) => {
    const response = await API.put('/admin/settings/default-generation', { generation });
    return response.data;
};

// ADMIN MEMBER
export const getKickRequests = async () => {
    const response = await API.get('/admin/kick-requests');
    return response.data;
};

export const createKickRequest = async (userHashedId, reason) => {
    const response = await API.post(`/admin/kick-requests/${userHashedId}`, { reason });
    return response.data;
};

export const getAdminMembers = async (params = undefined, config = undefined) => {
    const response = await API.get('/admin/members', {
        ...(config || {}),
        ...(params ? { params } : {}),
    });
    return response.data;
};

export const getAdminMemberDetail = async (userHashedId) => {
    const response = await API.get(`/admin/members/${userHashedId}`);
    return response.data;
};

export const updateAdminMember = async (userHashedId, payload) => {
    const response = await API.put(`/admin/updateMember/${userHashedId}`, payload);
    return response.data;
};

export const approveKickRequest = async (kickHashId) => {
    const response = await API.put(`/admin/kick-requests/approve/${kickHashId}`, {});
    return response.data;
};

export const rejectKickRequest = async (kickHashId) => {
    const response = await API.put(`/admin/kick-requests/reject/${kickHashId}`, {});
    return response.data;
};

export const uploadMemberDisplay = async (userHashedId, file) => {
    const formData = new FormData();
    formData.append('display', file);
    const response = await API.post(`/admin/members/display/${userHashedId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const editMemberDisplay = async (userHashedId, file) => {
    const formData = new FormData();
    formData.append('display', file);
    const response = await API.put(`/admin/members/display/${userHashedId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const deleteMemberDisplay = async (userHashedId) => {
    const response = await API.delete(`/admin/members/display/${userHashedId}`);
    return response.data;
};

// ADMIN PELAMAR
export const getAdminPelamar = async () => {
    const response = await API.get('/admin/pelamar');
    return response.data;
};

export const getAdminPelamarDetail = async (idHash) => {
    const response = await API.get(`/admin/pelamar/${idHash}`);
    return response.data;
};

export const getAdminPelamarCV = async (idHash) => {
    const response = await API.get(`/admin/pelamar/${idHash}/cv`, { responseType: 'blob' });
    return response.data; // Blob
};

export const confirmPelamar = async (idHash) => {
    const response = await API.put(`/admin/pelamar/confirm/${idHash}`, {});
    return response.data;
};

export const rejectPelamar = async (idHash) => {
    const response = await API.put(`/admin/pelamar/reject/${idHash}`, {});
    return response.data;
};

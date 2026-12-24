import API from './api';

export const getProjectPublicData = async (projectHashedId) => {
    try {
        const response = await API.get(`/projectPublic/projects/${projectHashedId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching project data:", error);
        throw error;
    }
};

// GET /api/projectPublic/projects?created_by=:hashedId  →  projects milik creator tertentu
export const getProjectsByCreator = async (creatorHashId) => {
    const response = await API.get('/projectPublic/projects', {
        params: { created_by: creatorHashId },
    });
    return response.data;
};

export const getPublicProjects = async (params = undefined) => {
    const response = await API.get('/projectPublic/projects', params ? { params } : undefined);
    return response.data;
};

export const getPublicProjectStats = async () => {
    const response = await API.get('/projectPublic/projects/stats');
    return response.data;
};

export const getInvitedProjects = async () => {
    const response = await API.get('/project/projects/invited');
    return response.data;
};

export const getProjectDetail = async (idHash) => {
    const response = await API.get(`/project/projects/${idHash}`);
    return response.data;
};

export const createProject = async (formData) => {
    const response = await API.post('/project/projects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const editProject = async (idHash, formData) => {
    const response = await API.put(`/project/projects/${idHash}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const deleteProject = async (idHash) => {
    const response = await API.delete(`/project/projects/${idHash}`);
    return response.data;
};

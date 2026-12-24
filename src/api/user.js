import API from './api';

// Fetch all users public data
export const getAllUsers = async (params = undefined, config = undefined) => {
    try {
        const response = await API.get('/userPublic/users', {
            ...(config || {}),
            ...(params ? { params } : {}),
        });
        return response.data;
    } catch (error) {
        if (error?.code !== 'ERR_CANCELED' && error?.name !== 'CanceledError') {
            console.error("Error fetching users data:", error);
        }
        throw error;
    }
};

// Fetch user public data by hashed ID
export const getUserPublicData = async (userHashedId) => {
    try {
        const response = await API.get(`/userPublic/users/${userHashedId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching user data:", error);
        throw error;
    }
};

// Fetch current authenticated user's profile
export const GetMyProfile = async () => {
    const response = await API.get('/user/me');
    return response.data;
};

// Update current authenticated user's profile (multipart/form-data)
export const UpdateMyProfile = async (formData) => {
    const response = await API.put('/user/me', formData);
    return response.data;
};

// Fetch dashboard statistics for current (authenticated) user
export const GetMyStatistics = async () => {
    const response = await API.get('/statistik/me');
    return response.data;
};

import axios from 'axios';

/**
 * Custom Axios instance for API communication.
 * Automatically handles JWT injection and 401 Unauthorized redirects.
 */
const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// ============ REQUEST INTERCEPTOR ============
// Attaches the 'access_token' from localStorage to the Authorization header
api.interceptors.request.use(
    (config) => {
        // Ensure we are in a browser environment before accessing localStorage
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('access_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ============ RESPONSE INTERCEPTOR ============
// Catches 401 errors (expired/invalid tokens) and forces a re-login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (typeof window !== 'undefined') {
            // 401 Unauthorized means the token is dead or missing
            if (error.response && error.response.status === 401) {
                console.warn("🔐 Session expired or invalid. Clearing credentials...");

                // Clean up local storage to prevent using the dead token again
                localStorage.removeItem('access_token');
                localStorage.removeItem('user');

                // Redirect to login only if the user is not already there
                const currentPath = window.location.pathname;
                if (!currentPath.includes('/login') && !currentPath.includes('/signup')) {
                    window.location.href = '/login?expired=true';
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;
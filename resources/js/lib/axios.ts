import axios from 'axios';

// Set global Axios defaults
axios.defaults.withCredentials = true;
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
axios.defaults.headers.common['Accept'] = 'application/json';

// Helper to get CSRF token from XSRF-TOKEN cookie
function getCsrfTokenFromCookie(): string | null {
    const match = document.cookie.match(/(^|;)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[2]) : null;
}

// Always add fresh CSRF token from cookie to requests
axios.interceptors.request.use(
    (config) => {
        const token = getCsrfTokenFromCookie();
        if (token) {
            config.headers['X-XSRF-TOKEN'] = token;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// Map framework error codes and messages to clear, plain-language guidance
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response) {
            const status = error.response.status;
            const data = error.response.data;

            if (status === 419 || (typeof data?.message === 'string' && data.message.includes('CSRF'))) {
                error.response.data = {
                    ...data,
                    message: 'Your session has expired for security. Please refresh the page and try again.',
                };
            } else if (status === 401) {
                error.response.data = {
                    ...data,
                    message: 'You have been signed out. Please log in again to continue.',
                };
            } else if (status === 429) {
                error.response.data = {
                    ...data,
                    message: 'Too many requests were sent. Please wait a moment before trying again.',
                };
            } else if (status === 500 && (!data?.message || data.message.toLowerCase() === 'server error')) {
                error.response.data = {
                    ...data,
                    message: 'A temporary system issue occurred. Please try again or contact the MEEDO office.',
                };
            }
        }
        return Promise.reject(error);
    },
);

export default axios;

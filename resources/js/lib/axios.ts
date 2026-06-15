import axios from 'axios';

// Set global Axios defaults
axios.defaults.withCredentials = true;
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.headers.common['Content-Type'] = 'application/json';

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

export default axios;

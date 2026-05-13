/**
 * CSRF Security Helper
 * 
 * This file provides secure CSRF token handling for API requests
 */

/**
 * Get CSRF token from meta tag
 */
export function getCsrfToken(): string {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (!token) {
        throw new Error('CSRF token not found. Ensure meta tag is present in your HTML head.');
    }
    return token;
}

/**
 * Create secure headers for API requests
 */
export function getSecureHeaders(): Record<string, string> {
    return {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': getCsrfToken(),
        'X-Requested-With': 'XMLHttpRequest', // Helps identify AJAX requests
    };
}

/**
 * Check if an endpoint requires CSRF protection
 */
export function requiresCsrfProtection(url: string, method: string): boolean {
    const csrfExemptPatterns = [
        /\/api\/stalls\/occupied$/,
        /\/api\/stalls\/by-svg-cell\//,
        /\/api\/stalls\/\d+\/availability$/,
        /\/api\/vendor\/establishments$/,
    ];

    // GET requests are generally safe from CSRF
    if (method.toUpperCase() === 'GET') {
        return false;
    }

    // Check if URL matches any exempt pattern
    return !csrfExemptPatterns.some(pattern => pattern.test(url));
}

/**
 * Create a secure fetch wrapper with CSRF protection
 */
export async function secureFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const method = options.method || 'GET';
    
    // Add CSRF headers for protected endpoints
    if (requiresCsrfProtection(url, method)) {
        const headers = new Headers(options.headers);
        Object.entries(getSecureHeaders()).forEach(([key, value]) => {
            headers.set(key, value);
        });
        options.headers = headers;
    }

    // Add withCredentials for cookie-based authentication
    options.credentials = 'include';

    return fetch(url, options);
}

/**
 * Axios configuration for secure requests
 */
export const secureAxiosConfig = {
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
    // Add CSRF token to all requests by default
    transformRequest: [
        (data: unknown, headers: Record<string, string> & { set: (key: string, value: string) => void }) => {
            // Add CSRF token for non-exempt endpoints
            if (headers && typeof headers.set === 'function') {
                headers.set('X-CSRF-TOKEN', getCsrfToken());
            }
            return JSON.stringify(data);
        },
    ],
};

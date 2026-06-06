/// <reference types="vite/client" />

declare global {
    interface Window {
        Ziggy: Record<string, unknown>;
    }
    const route: (
        name: string,
        params?: Record<string, unknown> | string | number,
        absolute?: boolean,
    ) => string;
}

export {};

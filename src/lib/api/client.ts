const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const API_V1_PREFIX = "/api/v1";

class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly code?: string,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

export function apiV1Path(path: string): string {
    if (!API_ORIGIN) {
        throw new ApiError("NEXT_PUBLIC_API_URL is not configured", 0, "CONFIGURATION_ERROR");
    }
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${API_ORIGIN}${API_V1_PREFIX}${normalized}`;
}

interface RequestOptions extends RequestInit {
    params?: Record<string, string>;
    timeout?: number;
    authToken?: string;
}

function buildHeaders(options: RequestOptions): HeadersInit {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string> | undefined),
    };
    if (options.authToken) {
        headers.Authorization = `Bearer ${options.authToken}`;
    }
    return headers;
}

async function fetchWithTimeout(
    url: string,
    options: RequestOptions = {},
): Promise<Response> {
    const { timeout = 10000, params, ...fetchOptions } = options;

    let fullUrl = url;
    if (params) {
        const searchParams = new URLSearchParams(params);
        fullUrl += `?${searchParams.toString()}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(apiV1Path(fullUrl), {
            ...fetchOptions,
            signal: controller.signal,
            headers: buildHeaders(options),
        });
        return response;
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            throw new ApiError("Request timed out", 408, "TIMEOUT");
        }
        throw new ApiError("Network request failed", 0, "NETWORK_ERROR");
    } finally {
        clearTimeout(timeoutId);
    }
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        let message = `Request failed: ${response.status}`;
        let code: string | undefined;

        try {
            const errorData = await response.json();
            const envelope = errorData?.error ?? errorData;
            message = envelope?.message ?? message;
            code = envelope?.code;
        } catch {
            // Ignore JSON parse errors
        }

        throw new ApiError(message, response.status, code);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}

export const apiClient = {
    async get<T>(url: string, options?: RequestOptions): Promise<T> {
        const response = await fetchWithTimeout(url, { ...options, method: "GET" });
        return handleResponse<T>(response);
    },

    async post<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
        const response = await fetchWithTimeout(url, {
            ...options,
            method: "POST",
            body: data ? JSON.stringify(data) : undefined,
        });
        return handleResponse<T>(response);
    },

    async put<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
        const response = await fetchWithTimeout(url, {
            ...options,
            method: "PUT",
            body: data ? JSON.stringify(data) : undefined,
        });
        return handleResponse<T>(response);
    },

    async patch<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
        const response = await fetchWithTimeout(url, {
            ...options,
            method: "PATCH",
            body: data ? JSON.stringify(data) : undefined,
        });
        return handleResponse<T>(response);
    },

    async delete<T>(url: string, options?: RequestOptions): Promise<T> {
        const response = await fetchWithTimeout(url, { ...options, method: "DELETE" });
        return handleResponse<T>(response);
    },
};

export { ApiError };
export type { RequestOptions };
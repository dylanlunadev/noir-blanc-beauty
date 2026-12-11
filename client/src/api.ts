const configuredApi = (import.meta.env.VITE_API_URL || '')
    .replace(/\/+$/, '');

const API = configuredApi
    ? configuredApi.endsWith('/api')
        ? configuredApi
        : `${configuredApi}/api`
    : '/api';

type ApiErrorBody = {
    message?: string;
    error?: string;
    issues?: Array<{
        path?: Array<string | number>;
        message?: string;
    }>;
};

export async function request<T>(
    path: string,
    init: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem('nb_token');

    const normalizedPath = path.startsWith('/')
        ? path
        : `/${path}`;

    let res: Response;

    try {
        res = await fetch(`${API}${normalizedPath}`, {
            ...init,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...init.headers,
            },
        });
    } catch {
        throw new Error(
            'No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.'
        );
    }

    if (res.status === 204)
        return undefined as T;

    const raw = await res.text();

    let data: ApiErrorBody | T | null = null;

    try {
        data = raw ? JSON.parse(raw) : null;
    } catch {
        const detail = raw
            .replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 220);

        if (!res.ok) {
            throw new Error(
                detail || `El servidor respondió con un error HTTP ${res.status}.`
            );
        }

        throw new Error(
            'El servidor respondió con un formato inesperado. Revisa la configuración de la API.'
        );
    }

    if (!res.ok) {
        const body = (data || {}) as ApiErrorBody;

        const issueText = body.issues?.map(issue => {
            const field = issue.path?.join('.') || 'Formulario';
            return `${field}: ${issue.message}`;
        }).join(' · ');

        const message = [
            body.message || body.error,
            issueText
        ].filter(Boolean).join(' — ');

        throw new Error(
            message || `No se pudo completar la solicitud (HTTP ${res.status}).`
        );
    }

    if (data === null)
        throw new Error('El servidor devolvió una respuesta vacía.');

    return data as T;
}
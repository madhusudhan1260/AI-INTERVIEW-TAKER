const API_BASE_URL = "http://127.0.0.1:8000/api";

export async function request(endpoint, options = {}) {
    const defaultHeaders = {
        "Content-Type": "application/json"
    };

    const token = localStorage.getItem("token");
    if (token) {
        defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: { ...defaultHeaders, ...options.headers },
            ...options
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || `HTTP ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        throw error;
    }
}
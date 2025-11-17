import { jwtDecode } from "jwt-decode";
import { toast } from "sonner";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    if (token) {
        try {
            const decoded: any = jwtDecode(token);
            const isExpired = decoded.exp * 1000 < Date.now();

            if (isExpired) {
                toast.error("Session Expired Please Login");
                localStorage.clear();
                window.location.href = "/login";
                return;
            }
        } catch (error) {
            toast.error("Session Expired Please Login");
            localStorage.clear();
            window.location.href = "/login";
            return;
        }
    }


    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "content-type": 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers,
        }
    })
    if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "An error occurred" }));
        throw new Error(err.message || "An error occurred");
    }
    return res.json();
}
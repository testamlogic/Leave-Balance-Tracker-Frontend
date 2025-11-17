import { apiFetch } from "../api";


export const AuthAPI = {
    login: (email:string,password:string) =>
        apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify({email,password})
        }),

    register:(data: { fullName: string; email: string; password: string }) =>
        apiFetch("/auth/register",{
            method: "POST",
            body: JSON.stringify(data)
        }),
}

import api from "./api";

export interface User {
    id: number;
    full_name: string;
    email: string;
    role: string;
    created_at: string;
}

interface LoginResponse {
    access_token: string;
    token_type: string;
}

interface RegisterData {
    full_name: string;
    email: string;
    password: string;
}

export const loginUser = async (
    email: string,
    password: string
): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>(
        "/auth/login",
        { email, password }
    );

    localStorage.setItem(
        "access_token",
        response.data.access_token
    );

    return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
    const response = await api.get<User>("/auth/me");
    return response.data;
};

export const registerUser = async (
    data: RegisterData
): Promise<User> => {
    const response = await api.post<User>(
        "/auth/register",
        data
    );

    return response.data;
};

export const logoutUser = () => {
    localStorage.removeItem("access_token");
};

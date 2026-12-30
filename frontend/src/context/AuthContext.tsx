
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import {
    loginUser,
    getCurrentUser,
    registerUser,
    logoutUser,
    type User,
} from "../services/auth";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (
        fullName: string,
        email: string,
        password: string
    ) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            setLoading(false);
            return;
        }

        getCurrentUser()
            .then(setUser)
            .catch(() => {
                logoutUser();
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    const login = async (email: string, password: string) => {
        await loginUser(email, password);

        try {
            const currentUser = await getCurrentUser();
            setUser(currentUser);
        } catch (error) {
            logoutUser();
            throw error;
        }
    };

    const register = async (
        fullName: string,
        email: string,
        password: string
    ) => {
        await registerUser({
            full_name: fullName,
            email,
            password,
        });
    };

    const logout = () => {
        logoutUser();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}


import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Boxes, LockKeyhole, Mail } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function getErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.detail || "Unable to log in. Please try again.";
    }
    return "Something went wrong. Please try again.";
}

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await login(email, password);
            navigate("/", { replace: true });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-shell">
            <section className="auth-card">
                <div className="auth-brand">
                    <div className="brand-mark">
                        <Boxes size={24} />
                    </div>
                    <div>
                        <div className="brand-name">SupplyChainIQ</div>
                        <div className="brand-subtitle">SMART INVENTORY</div>
                    </div>
                </div>

                <div className="auth-heading">
                    <h1>Welcome back</h1>
                    <p>Sign in to manage your supply chain operations.</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <label htmlFor="email">Email address</label>
                    <div className="auth-input-wrap">
                        <Mail size={17} />
                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <label htmlFor="password">Password</label>
                    <div className="auth-input-wrap">
                        <LockKeyhole size={17} />
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    <button className="auth-submit" type="submit" disabled={submitting}>
                        {submitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Create account</Link>
                </p>
            </section>
        </main>
    );
}

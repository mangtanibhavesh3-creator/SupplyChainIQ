
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Boxes, UserRound, Mail, LockKeyhole } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function getErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.detail || "Unable to create account.";
    }
    return "Something went wrong. Please try again.";
}

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await register(fullName, email, password);
            navigate("/login", {
                replace: true,
                state: { message: "Account created. Please sign in." },
            });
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
                    <h1>Create your account</h1>
                    <p>Get started with smarter supply chain management.</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <label htmlFor="fullName">Full name</label>
                    <div className="auth-input-wrap">
                        <UserRound size={17} />
                        <input
                            id="fullName"
                            type="text"
                            placeholder="Your full name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            minLength={2}
                            maxLength={100}
                            required
                        />
                    </div>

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
                            placeholder="At least 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            maxLength={128}
                            required
                        />
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    <button className="auth-submit" type="submit" disabled={submitting}>
                        {submitting ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <p className="auth-note">
                    New accounts are created with the Viewer role.
                </p>

                <p className="auth-footer">
                    Already registered? <Link to="/login">Sign in</Link>
                </p>
            </section>
        </main>
    );
}

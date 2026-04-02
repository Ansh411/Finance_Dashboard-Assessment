import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(email, password);
            toast.success(`Welcome back, ${user.name}! 👋`);
            navigate("/dashboard");
        } catch (err) {
            toast.error(err.response?.data?.message || "Login failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px"
        }}>
            <div style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "48px 40px",
                width: "100%",
                maxWidth: "420px",
                boxShadow: "0 25px 50px rgba(0,0,0,0.3)"
            }}>
                {/* Header */}
                <div style={{ textAlign: "center", marginBottom: "40px" }}>
                    <h1 style={{
                        fontSize: "32px",
                        color: "#38bdf8",
                        marginBottom: "8px"
                    }}>
                        💰 FinDash
                    </h1>
                    <p style={{ color: "#64748b", fontSize: "15px" }}>
                        Sign in to your dashboard
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    {/* Email */}
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "600",
                            fontSize: "14px",
                            color: "#374151"
                        }}>
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@gmail.com"
                            required
                            style={{
                                width: "100%",
                                padding: "12px 16px",
                                border: "2px solid #e2e8f0",
                                borderRadius: "8px",
                                fontSize: "15px",
                                outline: "none",
                                transition: "border-color 0.2s",
                                boxSizing: "border-box"
                            }}
                            onFocus={(e) => e.target.style.borderColor = "#38bdf8"}
                            onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                        />
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: "32px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "600",
                            fontSize: "14px",
                            color: "#374151"
                        }}>
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            style={{
                                width: "100%",
                                padding: "12px 16px",
                                border: "2px solid #e2e8f0",
                                borderRadius: "8px",
                                fontSize: "15px",
                                outline: "none",
                                transition: "border-color 0.2s",
                                boxSizing: "border-box"
                            }}
                            onFocus={(e) => e.target.style.borderColor = "#38bdf8"}
                            onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                        />
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "14px",
                            background: loading ? "#94a3b8" : "#38bdf8",
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "16px",
                            fontWeight: "600",
                            transition: "background 0.2s",
                            cursor: loading ? "not-allowed" : "pointer"
                        }}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                {/* Role hints */}
                <div style={{
                    marginTop: "32px",
                    padding: "16px",
                    background: "#f8fafc",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0"
                }}>
                    <p style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#64748b",
                        marginBottom: "8px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px"
                    }}>
                        Test Accounts
                    </p>
                    {[
                        { role: "Admin", email: "admin@gmail.com", color: "#ef4444" },
                        { role: "Analyst", email: "analyst@gmail.com", color: "#f59e0b" },
                        { role: "Viewer", email: "viewer@gmail.com", color: "#10b981" },
                    ].map(({ role, email, color }) => (
                        <div
                            key={role}
                            onClick={() => {
                                setEmail(email);
                                setPassword("123456");
                            }}
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "6px 0",
                                cursor: "pointer",
                                borderBottom: "1px solid #f1f5f9"
                            }}
                        >
                            <span style={{
                                fontSize: "12px",
                                fontWeight: "600",
                                color,
                                background: `${color}18`,
                                padding: "2px 8px",
                                borderRadius: "12px"
                            }}>
                                {role}
                            </span>
                            <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                                {email}
                            </span>
                        </div>
                    ))}
                    <p style={{
                        fontSize: "11px",
                        color: "#94a3b8",
                        marginTop: "8px",
                        textAlign: "center"
                    }}>
                        Click any row to auto-fill credentials
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
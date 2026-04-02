import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Sidebar = () => {
    const { user, logout } = useAuth();

    const navItems = [
        { path: "/dashboard", label: "📊 Dashboard", roles: ["admin", "analyst", "viewer"] },
        { path: "/records", label: "📁 Records", roles: ["admin", "analyst", "viewer"] },
        { path: "/users", label: "👥 Users", roles: ["admin"] },
    ];

    return (
        <div style={{
            width: "240px",
            minHeight: "100vh",
            background: "#1e293b",
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            padding: "24px 0",
            position: "fixed",
            top: 0,
            left: 0,
        }}>
            {/* Logo */}
            <div style={{
                padding: "0 24px 32px",
                borderBottom: "1px solid #334155"
            }}>
                <h2 style={{ margin: 0, color: "#38bdf8", fontSize: "20px" }}>
                    💰 FinDash
                </h2>
                <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#94a3b8" }}>
                    {user?.name}
                </p>
                <span style={{
                    background: "#0f172a",
                    color: "#38bdf8",
                    padding: "2px 10px",
                    borderRadius: "12px",
                    fontSize: "11px",
                    textTransform: "uppercase"
                }}>
                    {user?.role}
                </span>
            </div>

            {/* Nav Links */}
            <nav style={{ flex: 1, padding: "24px 0" }}>
                {navItems
                    .filter(item => item.roles.includes(user?.role))
                    .map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            style={({ isActive }) => ({
                                display: "block",
                                padding: "12px 24px",
                                color: isActive ? "#38bdf8" : "#cbd5e1",
                                background: isActive ? "#0f172a" : "transparent",
                                textDecoration: "none",
                                fontSize: "15px",
                                borderLeft: isActive ? "3px solid #38bdf8" : "3px solid transparent",
                                transition: "all 0.2s"
                            })}
                        >
                            {item.label}
                        </NavLink>
                    ))}
            </nav>

            {/* Logout */}
            <div style={{ padding: "24px" }}>
                <button
                    onClick={logout}
                    style={{
                        width: "100%",
                        padding: "10px",
                        background: "#ef4444",
                        color: "#fff",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "14px"
                    }}
                >
                    🚪 Logout
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
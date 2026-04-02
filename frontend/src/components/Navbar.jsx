import { useAuth } from "../context/AuthContext";

const Navbar = ({ title }) => {
    const { user } = useAuth();

    return (
        <div style={{
            background: "#fff",
            padding: "16px 32px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "32px",
            borderRadius: "12px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
        }}>
            <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                {title}
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "#38bdf8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontWeight: "700",
                    fontSize: "14px"
                }}>
                    {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                    <p style={{ margin: 0, fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>
                        {user?.name}
                    </p>
                    <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8", textTransform: "capitalize" }}>
                        {user?.role}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
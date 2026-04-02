import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import toast from "react-hot-toast";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterRole, setFilterRole] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [page, setPage] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [form, setForm] = useState({ name: "", email: "", password: "", role: "viewer" });
    const [submitting, setSubmitting] = useState(false);
    const limit = 10;

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            params.append("page", page);
            params.append("limit", limit);
            if (search) params.append("search", search);
            if (filterRole) params.append("role", filterRole);
            if (filterStatus) params.append("status", filterStatus);

            const res = await api.get(`/users?${params.toString()}`);
            setUsers(res.data.data);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error("Failed to load users.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page, filterRole, filterStatus]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            fetchUsers();
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleCreateUser = async () => {
        if (!form.name || !form.email || !form.password) {
            toast.error("Please fill all required fields.");
            return;
        }
        try {
            setSubmitting(true);
            await api.post("/auth/register", form);
            toast.success("User created successfully.");
            setShowModal(false);
            setForm({ name: "", email: "", password: "", role: "viewer" });
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to create user.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusToggle = async (user) => {
        const newStatus = user.status === "active" ? "inactive" : "active";
        try {
            await api.patch(`/users/${user.id}/status`, { status: newStatus });
            toast.success(`User ${newStatus === "active" ? "activated" : "deactivated"}.`);
            fetchUsers();
        } catch (err) {
            toast.error("Failed to update status.");
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.patch(`/users/${userId}/role`, { role: newRole });
            toast.success("Role updated successfully.");
            fetchUsers();
        } catch (err) {
            toast.error("Failed to update role.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await api.delete(`/users/${id}`);
            toast.success("User deleted successfully.");
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to delete user.");
        }
    };

    const roleColors = {
        admin: { bg: "#fef2f2", color: "#dc2626" },
        analyst: { bg: "#fffbeb", color: "#d97706" },
        viewer: { bg: "#f0fdf4", color: "#16a34a" }
    };

    return (
        <div className="page-layout">
            <Sidebar />
            <div className="page-content">
                <Navbar title="👥 User Management" />

                {/* Filters */}
                <div style={{
                    background: "#fff",
                    borderRadius: "12px",
                    padding: "20px",
                    marginBottom: "24px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
                }}>
                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" }}>
                        <div style={{ flex: 2, minWidth: "180px" }}>
                            <label style={labelStyle}>Search</label>
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by name or email..."
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: "130px" }}>
                            <label style={labelStyle}>Role</label>
                            <select
                                value={filterRole}
                                onChange={(e) => { setFilterRole(e.target.value); setPage(1); }}
                                style={inputStyle}
                            >
                                <option value="">All Roles</option>
                                <option value="admin">Admin</option>
                                <option value="analyst">Analyst</option>
                                <option value="viewer">Viewer</option>
                            </select>
                        </div>
                        <div style={{ flex: 1, minWidth: "130px" }}>
                            <label style={labelStyle}>Status</label>
                            <select
                                value={filterStatus}
                                onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
                                style={inputStyle}
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                        <div style={{ display: "flex", gap: "8px" }}>
                            <button
                                onClick={() => { setSearch(""); setFilterRole(""); setFilterStatus(""); setPage(1); }}
                                style={secondaryBtnStyle}
                            >
                                🔄 Reset
                            </button>
                            <button
                                onClick={() => setShowModal(true)}
                                style={primaryBtnStyle}
                            >
                                + Add User
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div style={{
                    background: "#fff",
                    borderRadius: "12px",
                    padding: "24px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
                }}>
                    {loading ? (
                        <p style={{ textAlign: "center", color: "#94a3b8", padding: "40px 0" }}>
                            Loading users...
                        </p>
                    ) : users.length === 0 ? (
                        <p style={{ textAlign: "center", color: "#94a3b8", padding: "40px 0" }}>
                            No users found.
                        </p>
                    ) : (
                        <>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
                                        {["Name", "Email", "Role", "Status", "Joined", "Actions"].map((h) => (
                                            <th key={h} style={thStyle}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr
                                            key={u.id}
                                            style={{ borderBottom: "1px solid #f8fafc" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            {/* Name */}
                                            <td style={tdStyle}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                    <div style={{
                                                        width: "32px", height: "32px",
                                                        borderRadius: "50%",
                                                        background: "#38bdf8",
                                                        display: "flex", alignItems: "center",
                                                        justifyContent: "center",
                                                        color: "#fff", fontWeight: "700", fontSize: "13px"
                                                    }}>
                                                        {u.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span style={{ fontWeight: "500" }}>{u.name}</span>
                                                </div>
                                            </td>

                                            {/* Email */}
                                            <td style={{ ...tdStyle, color: "#64748b" }}>{u.email}</td>

                                            {/* Role */}
                                            <td style={tdStyle}>
                                                <select
                                                    value={u.role}
                                                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                                    style={{
                                                        padding: "4px 10px",
                                                        borderRadius: "12px",
                                                        border: "none",
                                                        fontSize: "12px",
                                                        fontWeight: "600",
                                                        cursor: "pointer",
                                                        background: roleColors[u.role]?.bg,
                                                        color: roleColors[u.role]?.color
                                                    }}
                                                >
                                                    <option value="viewer">viewer</option>
                                                    <option value="analyst">analyst</option>
                                                    <option value="admin">admin</option>
                                                </select>
                                            </td>

                                            {/* Status */}
                                            <td style={tdStyle}>
                                                <button
                                                    onClick={() => handleStatusToggle(u)}
                                                    style={{
                                                        padding: "4px 12px",
                                                        borderRadius: "12px",
                                                        border: "none",
                                                        fontSize: "12px",
                                                        fontWeight: "600",
                                                        cursor: "pointer",
                                                        background: u.status === "active" ? "#dcfce7" : "#fee2e2",
                                                        color: u.status === "active" ? "#16a34a" : "#dc2626"
                                                    }}
                                                >
                                                    {u.status === "active" ? "✅ Active" : "❌ Inactive"}
                                                </button>
                                            </td>

                                            {/* Joined */}
                                            <td style={{ ...tdStyle, color: "#64748b" }}>
                                                {new Date(u.created_at).toLocaleDateString("en-IN")}
                                            </td>

                                            {/* Actions */}
                                            <td style={tdStyle}>
                                                <button
                                                    onClick={() => handleDelete(u.id)}
                                                    style={deleteBtnStyle}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Pagination */}
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginTop: "20px"
                            }}>
                                <p style={{ fontSize: "14px", color: "#64748b" }}>
                                    Showing {users.length} of {pagination.totalRecords} users
                                </p>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        style={{
                                            ...secondaryBtnStyle,
                                            opacity: page === 1 ? 0.5 : 1,
                                            cursor: page === 1 ? "not-allowed" : "pointer"
                                        }}
                                    >
                                        ← Prev
                                    </button>
                                    <span style={{ fontSize: "14px", color: "#64748b" }}>
                                        Page {page} of {pagination.totalPages || 1}
                                    </span>
                                    <button
                                        onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                                        disabled={page === pagination.totalPages || !pagination.totalPages}
                                        style={{
                                            ...secondaryBtnStyle,
                                            opacity: page === pagination.totalPages ? 0.5 : 1,
                                            cursor: page === pagination.totalPages ? "not-allowed" : "pointer"
                                        }}
                                    >
                                        Next →
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Add User Modal */}
            {showModal && (
                <div style={{
                    position: "fixed", inset: 0,
                    background: "rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1000
                }}>
                    <div style={{
                        background: "#fff",
                        borderRadius: "16px",
                        padding: "32px",
                        width: "100%",
                        maxWidth: "440px",
                        boxShadow: "0 25px 50px rgba(0,0,0,0.3)"
                    }}>
                        <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "24px", color: "#1e293b" }}>
                            ➕ Add New User
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            <div>
                                <label style={labelStyle}>Name *</label>
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Full name"
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Email *</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    placeholder="Email address"
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Password *</label>
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    placeholder="Min 6 characters"
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Role *</label>
                                <select
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    style={inputStyle}
                                >
                                    <option value="viewer">Viewer</option>
                                    <option value="analyst">Analyst</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                            <button
                                onClick={() => { setShowModal(false); setForm({ name: "", email: "", password: "", role: "viewer" }); }}
                                style={{ ...secondaryBtnStyle, flex: 1 }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateUser}
                                disabled={submitting}
                                style={{ ...primaryBtnStyle, flex: 1, opacity: submitting ? 0.7 : 1 }}
                            >
                                {submitting ? "Creating..." : "Create User"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Styles
const labelStyle = {
    display: "block", marginBottom: "6px",
    fontSize: "13px", fontWeight: "600", color: "#374151"
};

const inputStyle = {
    width: "100%", padding: "10px 14px",
    border: "2px solid #e2e8f0", borderRadius: "8px",
    fontSize: "14px", outline: "none",
    boxSizing: "border-box", background: "#fff"
};

const primaryBtnStyle = {
    padding: "10px 20px", background: "#38bdf8",
    color: "#fff", border: "none", borderRadius: "8px",
    fontSize: "14px", fontWeight: "600", cursor: "pointer"
};

const secondaryBtnStyle = {
    padding: "10px 20px", background: "#f1f5f9",
    color: "#374151", border: "none", borderRadius: "8px",
    fontSize: "14px", fontWeight: "600", cursor: "pointer"
};

const deleteBtnStyle = {
    padding: "5px 12px", background: "#fef2f2",
    color: "#ef4444", border: "none", borderRadius: "6px",
    fontSize: "12px", fontWeight: "600", cursor: "pointer"
};

const thStyle = {
    padding: "10px 12px", textAlign: "left",
    fontSize: "12px", fontWeight: "600",
    color: "#64748b", textTransform: "uppercase",
    letterSpacing: "0.5px"
};

const tdStyle = {
    padding: "14px 12px",
    fontSize: "14px", color: "#1e293b"
};

export default Users;
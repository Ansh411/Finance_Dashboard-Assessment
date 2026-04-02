import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import toast from "react-hot-toast";

const CATEGORIES = ["salary", "food", "transport", "utilities", "rent", "healthcare", "education", "entertainment", "other"];

const initialForm = {
    amount: "",
    type: "income",
    category: "salary",
    record_date: "",
    description: ""
};

const Records = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";

    const [records, setRecords] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editRecord, setEditRecord] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [submitting, setSubmitting] = useState(false);

    // Filters
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("");
    const [filterCategory, setFilterCategory] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [page, setPage] = useState(1);
    const limit = 10;

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            params.append("page", page);
            params.append("limit", limit);
            if (search) params.append("search", search);
            if (filterType) params.append("type", filterType);
            if (filterCategory) params.append("category", filterCategory);
            if (startDate) params.append("startDate", startDate);
            if (endDate) params.append("endDate", endDate);

            const res = await api.get(`/records?${params.toString()}`);
            setRecords(res.data.data);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error("Failed to load records.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, [page, filterType, filterCategory, startDate, endDate]);

    // Search with debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            fetchRecords();
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleSubmit = async () => {
        if (!form.amount || !form.type || !form.category || !form.record_date) {
            toast.error("Please fill all required fields.");
            return;
        }
        try {
            setSubmitting(true);
            if (editRecord) {
                await api.put(`/records/${editRecord.id}`, form);
                toast.success("Record updated successfully.");
            } else {
                await api.post("/records", form);
                toast.success("Record created successfully.");
            }
            setShowModal(false);
            setEditRecord(null);
            setForm(initialForm);
            fetchRecords();
        } catch (err) {
            toast.error(err.response?.data?.message || "Operation failed.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (record) => {
        setEditRecord(record);
        setForm({
            amount: record.amount,
            type: record.type,
            category: record.category,
            record_date: record.record_date?.split("T")[0],
            description: record.description || ""
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this record?")) return;
        try {
            await api.delete(`/records/${id}`);
            toast.success("Record deleted successfully.");
            fetchRecords();
        } catch (err) {
            toast.error("Failed to delete record.");
        }
    };

    const resetFilters = () => {
        setSearch("");
        setFilterType("");
        setFilterCategory("");
        setStartDate("");
        setEndDate("");
        setPage(1);
    };

    const formatCurrency = (amount) => new Intl.NumberFormat("en-IN", {
        style: "currency", currency: "INR", maximumFractionDigits: 0
    }).format(amount);

    return (
        <div className="page-layout">
            <Sidebar />
            <div className="page-content">
                <Navbar title="📁 Financial Records" />

                {/* Filters */}
                <div style={{
                    background: "#fff",
                    borderRadius: "12px",
                    padding: "20px",
                    marginBottom: "24px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
                }}>
                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" }}>
                        {/* Search */}
                        <div style={{ flex: 2, minWidth: "180px" }}>
                            <label style={labelStyle}>Search</label>
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by category or description..."
                                style={inputStyle}
                            />
                        </div>

                        {/* Type Filter */}
                        <div style={{ flex: 1, minWidth: "130px" }}>
                            <label style={labelStyle}>Type</label>
                            <select
                                value={filterType}
                                onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
                                style={inputStyle}
                            >
                                <option value="">All Types</option>
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>
                        </div>

                        {/* Category Filter */}
                        <div style={{ flex: 1, minWidth: "140px" }}>
                            <label style={labelStyle}>Category</label>
                            <select
                                value={filterCategory}
                                onChange={(e) => { setFilterCategory(e.target.value); setPage(1); }}
                                style={inputStyle}
                            >
                                <option value="">All Categories</option>
                                {CATEGORIES.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        {/* Start Date */}
                        <div style={{ flex: 1, minWidth: "140px" }}>
                            <label style={labelStyle}>From Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
                                style={inputStyle}
                            />
                        </div>

                        {/* End Date */}
                        <div style={{ flex: 1, minWidth: "140px" }}>
                            <label style={labelStyle}>To Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
                                style={inputStyle}
                            />
                        </div>

                        {/* Buttons */}
                        <div style={{ display: "flex", gap: "8px" }}>
                            <button onClick={resetFilters} style={secondaryBtnStyle}>
                                🔄 Reset
                            </button>
                            {isAdmin && (
                                <button
                                    onClick={() => { setEditRecord(null); setForm(initialForm); setShowModal(true); }}
                                    style={primaryBtnStyle}
                                >
                                    + Add Record
                                </button>
                            )}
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
                            Loading records...
                        </p>
                    ) : records.length === 0 ? (
                        <p style={{ textAlign: "center", color: "#94a3b8", padding: "40px 0" }}>
                            No records found.
                        </p>
                    ) : (
                        <>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
                                        {["Date", "Category", "Type", "Amount", "Description", "Created By", isAdmin ? "Actions" : ""].map((h, i) => (
                                            h && <th key={i} style={thStyle}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.map((record) => (
                                        <tr
                                            key={record.id}
                                            style={{ borderBottom: "1px solid #f8fafc" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <td style={tdStyle}>
                                                {new Date(record.record_date).toLocaleDateString("en-IN")}
                                            </td>
                                            <td style={{ ...tdStyle, fontWeight: "500" }}>
                                                {record.category}
                                            </td>
                                            <td style={tdStyle}>
                                                <span style={{
                                                    padding: "3px 10px",
                                                    borderRadius: "12px",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                    background: record.type === "income" ? "#dcfce7" : "#fee2e2",
                                                    color: record.type === "income" ? "#16a34a" : "#dc2626"
                                                }}>
                                                    {record.type}
                                                </span>
                                            </td>
                                            <td style={{
                                                ...tdStyle,
                                                fontWeight: "600",
                                                color: record.type === "income" ? "#16a34a" : "#dc2626"
                                            }}>
                                                {record.type === "income" ? "+" : "-"}
                                                {formatCurrency(record.amount)}
                                            </td>
                                            <td style={{ ...tdStyle, color: "#64748b" }}>
                                                {record.description || "—"}
                                            </td>
                                            <td style={{ ...tdStyle, color: "#64748b" }}>
                                                {record.created_by_name || "—"}
                                            </td>
                                            {isAdmin && (
                                                <td style={tdStyle}>
                                                    <div style={{ display: "flex", gap: "8px" }}>
                                                        <button
                                                            onClick={() => handleEdit(record)}
                                                            style={editBtnStyle}
                                                        >
                                                            ✏️ Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(record.id)}
                                                            style={deleteBtnStyle}
                                                        >
                                                            🗑️ Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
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
                                    Showing {records.length} of {pagination.totalRecords} records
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

            {/* Modal */}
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
                        maxWidth: "480px",
                        boxShadow: "0 25px 50px rgba(0,0,0,0.3)"
                    }}>
                        <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "24px", color: "#1e293b" }}>
                            {editRecord ? "✏️ Edit Record" : "➕ Add New Record"}
                        </h3>

                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            {/* Amount */}
                            <div>
                                <label style={labelStyle}>Amount *</label>
                                <input
                                    type="number"
                                    value={form.amount}
                                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                    placeholder="Enter amount"
                                    style={inputStyle}
                                />
                            </div>

                            {/* Type */}
                            <div>
                                <label style={labelStyle}>Type *</label>
                                <select
                                    value={form.type}
                                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                                    style={inputStyle}
                                >
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                </select>
                            </div>

                            {/* Category */}
                            <div>
                                <label style={labelStyle}>Category *</label>
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    style={inputStyle}
                                >
                                    {CATEGORIES.map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Date */}
                            <div>
                                <label style={labelStyle}>Date *</label>
                                <input
                                    type="date"
                                    value={form.record_date}
                                    onChange={(e) => setForm({ ...form, record_date: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label style={labelStyle}>Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    placeholder="Optional description..."
                                    rows={3}
                                    style={{ ...inputStyle, resize: "vertical" }}
                                />
                            </div>
                        </div>

                        {/* Modal Buttons */}
                        <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                            <button
                                onClick={() => { setShowModal(false); setEditRecord(null); setForm(initialForm); }}
                                style={{ ...secondaryBtnStyle, flex: 1 }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                style={{
                                    ...primaryBtnStyle,
                                    flex: 1,
                                    opacity: submitting ? 0.7 : 1
                                }}
                            >
                                {submitting ? "Saving..." : editRecord ? "Update" : "Create"}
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
    display: "block",
    marginBottom: "6px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151"
};

const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    border: "2px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    background: "#fff"
};

const primaryBtnStyle = {
    padding: "10px 20px",
    background: "#38bdf8",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer"
};

const secondaryBtnStyle = {
    padding: "10px 20px",
    background: "#f1f5f9",
    color: "#374151",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer"
};

const editBtnStyle = {
    padding: "5px 12px",
    background: "#eff6ff",
    color: "#3b82f6",
    border: "none",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer"
};

const deleteBtnStyle = {
    padding: "5px 12px",
    background: "#fef2f2",
    color: "#ef4444",
    border: "none",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer"
};

const thStyle = {
    padding: "10px 12px",
    textAlign: "left",
    fontSize: "12px",
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
};

const tdStyle = {
    padding: "14px 12px",
    fontSize: "14px",
    color: "#1e293b"
};

export default Records;
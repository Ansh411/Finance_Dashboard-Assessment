import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import toast from "react-hot-toast";
import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const COLORS = ["#38bdf8", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#ec4899"];

const StatCard = ({ title, value, icon, color, sub }) => (
    <div style={{
        background: "#fff",
        borderRadius: "12px",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        borderLeft: `4px solid ${color}`,
        flex: 1,
        minWidth: "200px"
    }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
                <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "8px", fontWeight: "500" }}>
                    {title}
                </p>
                <h2 style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                    {value}
                </h2>
                {sub && (
                    <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>
                        {sub}
                    </p>
                )}
            </div>
            <span style={{
                fontSize: "28px",
                background: `${color}18`,
                padding: "10px",
                borderRadius: "10px"
            }}>
                {icon}
            </span>
        </div>
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const res = await api.get("/dashboard");
            setDashboardData(res.data.data);
        } catch (err) {
            toast.error("Failed to load dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="page-layout">
                <Sidebar />
                <div className="page-content" style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                }}>
                    <p style={{ color: "#64748b", fontSize: "16px" }}>
                        Loading dashboard...
                    </p>
                </div>
            </div>
        );
    }

    const { summary, categoryTotals, monthlyTrends, recentActivity } = dashboardData;

    // Prepare pie chart data
    const pieData = categoryTotals.map(item => ({
        name: item.category,
        value: parseFloat(item.total)
    }));

    return (
        <div className="page-layout">
            <Sidebar />
            <div className="page-content">

            <Navbar title="📊 Dashboard" />

    {/* Header */}
    <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "700", color: "#1e293b" }}>
            Welcome back, {user?.name} 👋
        </h1>
        <p style={{ color: "#64748b", marginTop: "4px" }}>
            Here's your financial overview
        </p>
    </div>

                {/* Summary Cards */}
                <div style={{
                    display: "flex",
                    gap: "20px",
                    marginBottom: "32px",
                    flexWrap: "wrap"
                }}>
                    <StatCard
                        title="Total Income"
                        value={formatCurrency(summary.totalIncome)}
                        icon="📈"
                        color="#10b981"
                        sub="All time income"
                    />
                    <StatCard
                        title="Total Expenses"
                        value={formatCurrency(summary.totalExpenses)}
                        icon="📉"
                        color="#ef4444"
                        sub="All time expenses"
                    />
                    <StatCard
                        title="Net Balance"
                        value={formatCurrency(summary.netBalance)}
                        icon="💰"
                        color={summary.netBalance >= 0 ? "#38bdf8" : "#f59e0b"}
                        sub={summary.netBalance >= 0 ? "Positive balance" : "Negative balance"}
                    />
                </div>

                {/* Charts Row */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "20px",
                    marginBottom: "32px"
                }}>
                    {/* Monthly Trends Area Chart */}
                    <div style={{
                        background: "#fff",
                        borderRadius: "12px",
                        padding: "24px",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
                    }}>
                        <h3 style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            marginBottom: "20px",
                            color: "#1e293b"
                        }}>
                            📅 Monthly Trends
                        </h3>
                        {monthlyTrends.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px 0" }}>
                                No data available
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height={250}>
                                <AreaChart data={monthlyTrends}>
                                    <defs>
                                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="month"
                                        tick={{ fontSize: 12, fill: "#94a3b8" }}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
                                    <Tooltip
                                        formatter={(value) => formatCurrency(value)}
                                        contentStyle={{
                                            borderRadius: "8px",
                                            border: "1px solid #e2e8f0"
                                        }}
                                    />
                                    <Legend />
                                    <Area
                                        type="monotone"
                                        dataKey="income"
                                        stroke="#10b981"
                                        fill="url(#colorIncome)"
                                        strokeWidth={2}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="expense"
                                        stroke="#ef4444"
                                        fill="url(#colorExpense)"
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    {/* Category Pie Chart */}
                    <div style={{
                        background: "#fff",
                        borderRadius: "12px",
                        padding: "24px",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
                    }}>
                        <h3 style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            marginBottom: "20px",
                            color: "#1e293b"
                        }}>
                            🗂️ Category Breakdown
                        </h3>
                        {pieData.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px 0" }}>
                                No data available
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={4}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={COLORS[index % COLORS.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value) => formatCurrency(value)}
                                        contentStyle={{
                                            borderRadius: "8px",
                                            border: "1px solid #e2e8f0"
                                        }}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Category Bar Chart */}
                <div style={{
                    background: "#fff",
                    borderRadius: "12px",
                    padding: "24px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                    marginBottom: "32px"
                }}>
                    <h3 style={{
                        fontSize: "16px",
                        fontWeight: "600",
                        marginBottom: "20px",
                        color: "#1e293b"
                    }}>
                        📊 Category wise Totals
                    </h3>
                    {categoryTotals.length === 0 ? (
                        <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px 0" }}>
                            No data available
                        </p>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={categoryTotals}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="category"
                                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                                />
                                <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{
                                        borderRadius: "8px",
                                        border: "1px solid #e2e8f0"
                                    }}
                                />
                                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                                    {categoryTotals.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Recent Activity */}
                <div style={{
                    background: "#fff",
                    borderRadius: "12px",
                    padding: "24px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
                }}>
                    <h3 style={{
                        fontSize: "16px",
                        fontWeight: "600",
                        marginBottom: "20px",
                        color: "#1e293b"
                    }}>
                        🕐 Recent Activity
                    </h3>
                    {recentActivity.length === 0 ? (
                        <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px 0" }}>
                            No recent activity
                        </p>
                    ) : (
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
                                    {["Date", "Category", "Type", "Amount", "Description"].map(h => (
                                        <th key={h} style={{
                                            padding: "10px 12px",
                                            textAlign: "left",
                                            fontSize: "12px",
                                            fontWeight: "600",
                                            color: "#64748b",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.5px"
                                        }}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {recentActivity.map((item) => (
                                    <tr key={item.id} style={{
                                        borderBottom: "1px solid #f8fafc",
                                        transition: "background 0.15s"
                                    }}
                                        onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                    >
                                        <td style={{ padding: "12px", fontSize: "14px", color: "#64748b" }}>
                                            {new Date(item.record_date).toLocaleDateString("en-IN")}
                                        </td>
                                        <td style={{ padding: "12px", fontSize: "14px", fontWeight: "500" }}>
                                            {item.category}
                                        </td>
                                        <td style={{ padding: "12px" }}>
                                            <span style={{
                                                padding: "3px 10px",
                                                borderRadius: "12px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                background: item.type === "income" ? "#dcfce7" : "#fee2e2",
                                                color: item.type === "income" ? "#16a34a" : "#dc2626"
                                            }}>
                                                {item.type}
                                            </span>
                                        </td>
                                        <td style={{
                                            padding: "12px",
                                            fontSize: "14px",
                                            fontWeight: "600",
                                            color: item.type === "income" ? "#16a34a" : "#dc2626"
                                        }}>
                                            {item.type === "income" ? "+" : "-"}
                                            {formatCurrency(item.amount)}
                                        </td>
                                        <td style={{ padding: "12px", fontSize: "14px", color: "#64748b" }}>
                                            {item.description || "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
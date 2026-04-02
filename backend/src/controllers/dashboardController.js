const {
    getSummary,
    getCategoryTotals,
    getMonthlyTrends,
    getWeeklyTrends,
    getRecentActivity,
    getFullDashboard
} = require("../services/dashboardService");

const summary = async (req, res) => {
    try {
        const data = await getSummary();
        return res.status(200).json({
            success: true,
            message: "Summary fetched successfully.",
            data
        });
    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const categoryTotals = async (req, res) => {
    try {
        const data = await getCategoryTotals();
        return res.status(200).json({
            success: true,
            message: "Category totals fetched successfully.",
            data
        });
    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const monthlyTrends = async (req, res) => {
    try {
        const data = await getMonthlyTrends();
        return res.status(200).json({
            success: true,
            message: "Monthly trends fetched successfully.",
            data
        });
    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const weeklyTrends = async (req, res) => {
    try {
        const data = await getWeeklyTrends();
        return res.status(200).json({
            success: true,
            message: "Weekly trends fetched successfully.",
            data
        });
    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const recentActivity = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 5;
        const data = await getRecentActivity(limit);
        return res.status(200).json({
            success: true,
            message: "Recent activity fetched successfully.",
            data
        });
    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const fullDashboard = async (req, res) => {
    try {
        const data = await getFullDashboard();
        return res.status(200).json({
            success: true,
            message: "Dashboard data fetched successfully.",
            data
        });
    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    summary,
    categoryTotals,
    monthlyTrends,
    weeklyTrends,
    recentActivity,
    fullDashboard
};
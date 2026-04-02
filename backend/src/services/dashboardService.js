const { pool } = require("../config/db");

const getSummary = async () => {
    try {
        // Total income
        const incomeResult = await pool.query(
            `SELECT COALESCE(SUM(amount), 0) AS total_income
             FROM financial_records
             WHERE type = 'income' AND is_deleted = FALSE`
        );

        // Total expenses
        const expenseResult = await pool.query(
            `SELECT COALESCE(SUM(amount), 0) AS total_expenses
             FROM financial_records
             WHERE type = 'expense' AND is_deleted = FALSE`
        );

        // Net balance
        const balanceResult = await pool.query(
            `SELECT
                COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) -
                COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0)
             AS net_balance
             FROM financial_records
             WHERE is_deleted = FALSE`
        );

        return {
            totalIncome: parseFloat(incomeResult.rows[0].total_income),
            totalExpenses: parseFloat(expenseResult.rows[0].total_expenses),
            netBalance: parseFloat(balanceResult.rows[0].net_balance)
        };

    } catch (err) {
        throw err;
    }
};

const getCategoryTotals = async () => {
    try {
        const result = await pool.query(
            `SELECT
                category,
                type,
                COALESCE(SUM(amount), 0) AS total
             FROM financial_records
             WHERE is_deleted = FALSE
             GROUP BY category, type
             ORDER BY total DESC`
        );

        return result.rows.map(row => ({
            category: row.category,
            type: row.type,
            total: parseFloat(row.total)
        }));

    } catch (err) {
        throw err;
    }
};

const getMonthlyTrends = async () => {
    try {
        const result = await pool.query(
            `SELECT
                TO_CHAR(DATE_TRUNC('month', record_date), 'YYYY-MM') AS month,
                type,
                COALESCE(SUM(amount), 0) AS total
             FROM financial_records
             WHERE is_deleted = FALSE
             GROUP BY DATE_TRUNC('month', record_date), type
             ORDER BY DATE_TRUNC('month', record_date) ASC`
        );

        // Group by month for clean frontend usage
        const trends = {};
        result.rows.forEach(row => {
            if (!trends[row.month]) {
                trends[row.month] = { month: row.month, income: 0, expense: 0 };
            }
            trends[row.month][row.type] = parseFloat(row.total);
        });

        return Object.values(trends);

    } catch (err) {
        throw err;
    }
};

const getWeeklyTrends = async () => {
    try {
        const result = await pool.query(
            `SELECT
                TO_CHAR(DATE_TRUNC('week', record_date), 'YYYY-MM-DD') AS week_start,
                type,
                COALESCE(SUM(amount), 0) AS total
             FROM financial_records
             WHERE is_deleted = FALSE
             GROUP BY DATE_TRUNC('week', record_date), type
             ORDER BY DATE_TRUNC('week', record_date) ASC`
        );

        // Group by week for clean frontend usage
        const trends = {};
        result.rows.forEach(row => {
            if (!trends[row.week_start]) {
                trends[row.week_start] = {
                    week_start: row.week_start,
                    income: 0,
                    expense: 0
                };
            }
            trends[row.week_start][row.type] = parseFloat(row.total);
        });

        return Object.values(trends);

    } catch (err) {
        throw err;
    }
};

const getRecentActivity = async (limitCount = 5) => {
    try {
        const result = await pool.query(
            `SELECT
                r.id,
                r.amount,
                r.type,
                r.category,
                r.record_date,
                r.description,
                r.created_at,
                u.name AS created_by_name
             FROM financial_records r
             LEFT JOIN users u ON r.created_by = u.id
             WHERE r.is_deleted = FALSE
             ORDER BY r.created_at DESC
             LIMIT $1`,
            [limitCount]
        );

        return result.rows.map(row => ({
            ...row,
            amount: parseFloat(row.amount)
        }));

    } catch (err) {
        throw err;
    }
};

const getFullDashboard = async () => {
    try {
        const [summary, categoryTotals, monthlyTrends, weeklyTrends, recentActivity] =
            await Promise.all([
                getSummary(),
                getCategoryTotals(),
                getMonthlyTrends(),
                getWeeklyTrends(),
                getRecentActivity(5)
            ]);

        return {
            summary,
            categoryTotals,
            monthlyTrends,
            weeklyTrends,
            recentActivity
        };

    } catch (err) {
        throw err;
    }
};

module.exports = {
    getSummary,
    getCategoryTotals,
    getMonthlyTrends,
    getWeeklyTrends,
    getRecentActivity,
    getFullDashboard
};
const { pool } = require("../config/db");

const createRecord = async ({ amount, type, category, record_date, description, created_by }) => {
    try {
        const result = await pool.query(
            `INSERT INTO financial_records 
             (amount, type, category, record_date, description, created_by)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [amount, type, category, record_date, description, created_by]
        );
        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

const getAllRecords = async ({ page, limit, type, category, search, startDate, endDate }) => {
    try {
        const offset = (page - 1) * limit;
        const conditions = ["r.is_deleted = FALSE"];
        const values = [];
        let index = 1;

        // Filters
        if (type) {
            conditions.push(`r.type = $${index++}`);
            values.push(type);
        }

        if (category) {
            conditions.push(`r.category ILIKE $${index++}`);
            values.push(`%${category}%`);
        }

        if (search) {
            conditions.push(`(r.category ILIKE $${index} OR r.description ILIKE $${index})`);
            values.push(`%${search}%`);
            index++;
        }

        if (startDate) {
            conditions.push(`r.record_date >= $${index++}`);
            values.push(startDate);
        }

        if (endDate) {
            conditions.push(`r.record_date <= $${index++}`);
            values.push(endDate);
        }

        const whereClause = conditions.length > 0
            ? "WHERE " + conditions.join(" AND ")
            : "";

        // Get total count for pagination
        const countResult = await pool.query(
            `SELECT COUNT(*) FROM financial_records r ${whereClause}`,
            values
        );
        const totalRecords = parseInt(countResult.rows[0].count);
        const totalPages = Math.ceil(totalRecords / limit);

        // Get paginated records with creator name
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
             ${whereClause}
             ORDER BY r.created_at DESC
             LIMIT $${index++} OFFSET $${index++}`,
            [...values, limit, offset]
        );

        return {
            records: result.rows,
            pagination: {
                totalRecords,
                totalPages,
                currentPage: page,
                limit
            }
        };

    } catch (err) {
        throw err;
    }
};

const getRecordById = async (id) => {
    try {
        const result = await pool.query(
            `SELECT 
                r.*,
                u.name AS created_by_name
             FROM financial_records r
             LEFT JOIN users u ON r.created_by = u.id
             WHERE r.id = $1 AND r.is_deleted = FALSE`,
            [id]
        );

        if (result.rows.length === 0) {
            const error = new Error("Record not found.");
            error.status = 404;
            throw error;
        }

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

const updateRecord = async (id, { amount, type, category, record_date, description }) => {
    try {
        // Check record exists
        const existing = await pool.query(
            "SELECT id FROM financial_records WHERE id = $1 AND is_deleted = FALSE",
            [id]
        );

        if (existing.rows.length === 0) {
            const error = new Error("Record not found.");
            error.status = 404;
            throw error;
        }

        const result = await pool.query(
            `UPDATE financial_records
             SET 
                amount = COALESCE($1, amount),
                type = COALESCE($2, type),
                category = COALESCE($3, category),
                record_date = COALESCE($4, record_date),
                description = COALESCE($5, description)
             WHERE id = $6 AND is_deleted = FALSE
             RETURNING *`,
            [amount, type, category, record_date, description, id]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

const softDeleteRecord = async (id) => {
    try {
        const existing = await pool.query(
            "SELECT id FROM financial_records WHERE id = $1 AND is_deleted = FALSE",
            [id]
        );

        if (existing.rows.length === 0) {
            const error = new Error("Record not found or already deleted.");
            error.status = 404;
            throw error;
        }

        await pool.query(
            "UPDATE financial_records SET is_deleted = TRUE WHERE id = $1",
            [id]
        );

        return { message: "Record deleted successfully." };
    } catch (err) {
        throw err;
    }
};

module.exports = {
    createRecord,
    getAllRecords,
    getRecordById,
    updateRecord,
    softDeleteRecord
};
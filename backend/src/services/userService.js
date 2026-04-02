const { pool } = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ROLES, STATUS } = require("../utils/constants");
require("dotenv").config();

const registerUser = async ({ name, email, password, role }) => {
    try {
        // Check if user already exists
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            const error = new Error("Email already registered.");
            error.status = 409;
            throw error;
        }

        // Validate role
        const validRoles = Object.values(ROLES);
        const assignedRole = validRoles.includes(role) ? role : ROLES.VIEWER;

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const result = await pool.query(
            `INSERT INTO users (name, email, password, role, status)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, role, status, created_at`,
            [name, email, hashedPassword, assignedRole, STATUS.ACTIVE]
        );

        return result.rows[0];

    } catch (err) {
        throw err;
    }
};

const loginUser = async ({ email, password }) => {
    try {
        // Find user by email
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1 AND status = $2",
            [email, STATUS.ACTIVE]
        );

        if (result.rows.length === 0) {
            const error = new Error("Invalid email or password.");
            error.status = 401;
            throw error;
        }

        const user = result.rows[0];

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            const error = new Error("Invalid email or password.");
            error.status = 401;
            throw error;
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status
            }
        };

    } catch (err) {
        throw err;
    }
};

const getAllUsers = async ({ page, limit, search, status, role }) => {
    try {
        const offset = (page - 1) * limit;
        const conditions = [];
        const values = [];
        let index = 1;

        if (search) {
            conditions.push(`(name ILIKE $${index} OR email ILIKE $${index})`);
            values.push(`%${search}%`);
            index++;
        }

        if (status) {
            conditions.push(`status = $${index++}`);
            values.push(status);
        }

        if (role) {
            conditions.push(`role = $${index++}`);
            values.push(role);
        }

        const whereClause = conditions.length > 0
            ? "WHERE " + conditions.join(" AND ")
            : "";

        // Total count for pagination
        const countResult = await pool.query(
            `SELECT COUNT(*) FROM users ${whereClause}`,
            values
        );
        const totalRecords = parseInt(countResult.rows[0].count);
        const totalPages = Math.ceil(totalRecords / limit);

        const result = await pool.query(
            `SELECT id, name, email, role, status, created_at
             FROM users
             ${whereClause}
             ORDER BY created_at DESC
             LIMIT $${index++} OFFSET $${index++}`,
            [...values, limit, offset]
        );

        return {
            users: result.rows,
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

const getUserById = async (id) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, role, status, created_at
             FROM users
             WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            const error = new Error("User not found.");
            error.status = 404;
            throw error;
        }

        return result.rows[0];

    } catch (err) {
        throw err;
    }
};

const updateUser = async (id, { name, email, role, status }) => {
    try {
        // Check user exists
        const existing = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [id]
        );

        if (existing.rows.length === 0) {
            const error = new Error("User not found.");
            error.status = 404;
            throw error;
        }

        // Check email uniqueness if being updated
        if (email) {
            const emailCheck = await pool.query(
                "SELECT id FROM users WHERE email = $1 AND id != $2",
                [email, id]
            );
            if (emailCheck.rows.length > 0) {
                const error = new Error("Email already in use.");
                error.status = 409;
                throw error;
            }
        }

        const result = await pool.query(
            `UPDATE users
             SET
                name = COALESCE($1, name),
                email = COALESCE($2, email),
                role = COALESCE($3, role),
                status = COALESCE($4, status)
             WHERE id = $5
             RETURNING id, name, email, role, status, created_at`,
            [name, email, role, status, id]
        );

        return result.rows[0];

    } catch (err) {
        throw err;
    }
};

const updateUserStatus = async (id, status) => {
    try {
        const existing = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [id]
        );

        if (existing.rows.length === 0) {
            const error = new Error("User not found.");
            error.status = 404;
            throw error;
        }

        const result = await pool.query(
            `UPDATE users
             SET status = $1
             WHERE id = $2
             RETURNING id, name, email, role, status`,
            [status, id]
        );

        return result.rows[0];

    } catch (err) {
        throw err;
    }
};

const updateUserRole = async (id, role) => {
    try {
        const existing = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [id]
        );

        if (existing.rows.length === 0) {
            const error = new Error("User not found.");
            error.status = 404;
            throw error;
        }

        const result = await pool.query(
            `UPDATE users
             SET role = $1
             WHERE id = $2
             RETURNING id, name, email, role, status`,
            [role, id]
        );

        return result.rows[0];

    } catch (err) {
        throw err;
    }
};

const deleteUser = async (id, requestingUserId) => {
    try {
        // Prevent admin from deleting themselves
        if (parseInt(id) === parseInt(requestingUserId)) {
            const error = new Error("You cannot delete your own account.");
            error.status = 403;
            throw error;
        }

        const existing = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [id]
        );

        if (existing.rows.length === 0) {
            const error = new Error("User not found.");
            error.status = 404;
            throw error;
        }

        await pool.query(
            "DELETE FROM users WHERE id = $1",
            [id]
        );

        return { message: "User deleted successfully." };

    } catch (err) {
        throw err;
    }
};

const getMyProfile = async (id) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, role, status, created_at
             FROM users WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            const error = new Error("User not found.");
            error.status = 404;
            throw error;
        }

        return result.rows[0];

    } catch (err) {
        throw err;
    }
};

module.exports = {
    registerUser,
    loginUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateUserStatus,
    updateUserRole,
    deleteUser,
    getMyProfile
};
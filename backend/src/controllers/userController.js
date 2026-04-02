const {
    getAllUsers,
    getUserById,
    updateUser,
    updateUserStatus,
    updateUserRole,
    deleteUser,
    getMyProfile
} = require("../services/userService");
const { validationResult } = require("express-validator");

const getAll = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { search, status, role } = req.query;

        const result = await getAllUsers({ page, limit, search, status, role });

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully.",
            data: result.users,
            pagination: result.pagination
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const getById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await getUserById(id);

        return res.status(200).json({
            success: true,
            message: "User fetched successfully.",
            data: user
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const update = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { id } = req.params;
        const { name, email, role, status } = req.body;

        const user = await updateUser(id, { name, email, role, status });

        return res.status(200).json({
            success: true,
            message: "User updated successfully.",
            data: user
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be active or inactive."
            });
        }

        const user = await updateUserStatus(id, status);

        return res.status(200).json({
            success: true,
            message: `User status updated to ${status}.`,
            data: user
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const updateRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!["viewer", "analyst", "admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Role must be viewer, analyst or admin."
            });
        }

        const user = await updateUserRole(id, role);

        return res.status(200).json({
            success: true,
            message: `User role updated to ${role}.`,
            data: user
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const remove = async (req, res) => {
    try {
        const { id } = req.params;
        const requestingUserId = req.user.id;

        const result = await deleteUser(id, requestingUserId);

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const myProfile = async (req, res) => {
    try {
        const user = await getMyProfile(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully.",
            data: user
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    getAll,
    getById,
    update,
    updateStatus,
    updateRole,
    remove,
    myProfile
};
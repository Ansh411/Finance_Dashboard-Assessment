const { registerUser, loginUser } = require("../services/userService");
const { validationResult } = require("express-validator");

const register = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { name, email, password, role } = req.body;
        const user = await registerUser({ name, email, password, role });

        return res.status(201).json({
            success: true,
            message: "User registered successfully.",
            data: user
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const login = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email, password } = req.body;
        const result = await loginUser({ email, password });

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: result
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = { register, login };
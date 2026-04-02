const authorizeRoles = (...roles) => {
    return async (req, res, next) => {
        try {
            if (!req.user || !roles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: `Access denied. Required roles: ${roles.join(", ")}`
                });
            }
            next();
        } catch (err) {
            return res.status(500).json({
                success: false,
                message: "Role authorization error."
            });
        }
    };
};

module.exports = { authorizeRoles };
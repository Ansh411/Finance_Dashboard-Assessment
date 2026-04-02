const express = require("express");
const router = express.Router();
const {
    getAll,
    getById,
    update,
    updateStatus,
    updateRole,
    remove,
    myProfile
} = require("../controllers/userController");
const { authenticate } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { body } = require("express-validator");

// Validation
const updateUserValidation = [
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty."),
    body("email").optional().isEmail().withMessage("Valid email is required."),
    body("role").optional().isIn(["viewer", "analyst", "admin"]).withMessage("Invalid role."),
    body("status").optional().isIn(["active", "inactive"]).withMessage("Invalid status.")
];

// My profile — any logged in user
router.get(
    "/me",
    authenticate,
    myProfile
);

// Admin only routes
router.get(
    "/",
    authenticate,
    authorizeRoles("admin"),
    getAll
);

router.get(
    "/:id",
    authenticate,
    authorizeRoles("admin"),
    getById
);

router.put(
    "/:id",
    authenticate,
    authorizeRoles("admin"),
    updateUserValidation,
    update
);

router.patch(
    "/:id/status",
    authenticate,
    authorizeRoles("admin"),
    updateStatus
);

router.patch(
    "/:id/role",
    authenticate,
    authorizeRoles("admin"),
    updateRole
);

router.delete(
    "/:id",
    authenticate,
    authorizeRoles("admin"),
    remove
);

module.exports = router;
const express = require("express");
const router = express.Router();
const { create, getAll, getById, update, softDelete } = require("../controllers/recordController");
const { authenticate } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { body } = require("express-validator");

// Validation rules
const recordValidation = [
    body("amount")
        .notEmpty().withMessage("Amount is required.")
        .isNumeric().withMessage("Amount must be a number.")
        .isFloat({ gt: 0 }).withMessage("Amount must be greater than 0."),
    body("type")
        .notEmpty().withMessage("Type is required.")
        .isIn(["income", "expense"]).withMessage("Type must be income or expense."),
    body("category")
        .trim()
        .notEmpty().withMessage("Category is required."),
    body("record_date")
        .notEmpty().withMessage("Date is required.")
        .isDate().withMessage("Invalid date format. Use YYYY-MM-DD.")
];

const updateValidation = [
    body("amount")
        .optional()
        .isNumeric().withMessage("Amount must be a number.")
        .isFloat({ gt: 0 }).withMessage("Amount must be greater than 0."),
    body("type")
        .optional()
        .isIn(["income", "expense"]).withMessage("Type must be income or expense."),
    body("record_date")
        .optional()
        .isDate().withMessage("Invalid date format. Use YYYY-MM-DD.")
];

// Routes with role based access
router.post(
    "/",
    authenticate,
    authorizeRoles("admin"),
    recordValidation,
    create
);

router.get(
    "/",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    getAll
);

router.get(
    "/:id",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    getById
);

router.put(
    "/:id",
    authenticate,
    authorizeRoles("admin"),
    updateValidation,
    update
);

router.delete(
    "/:id",
    authenticate,
    authorizeRoles("admin"),
    softDelete
);

module.exports = router;
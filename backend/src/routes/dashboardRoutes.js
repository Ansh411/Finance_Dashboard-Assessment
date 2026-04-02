const express = require("express");
const router = express.Router();
const {
    summary,
    categoryTotals,
    monthlyTrends,
    weeklyTrends,
    recentActivity,
    fullDashboard
} = require("../controllers/dashboardController");
const { authenticate } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All dashboard routes accessible by all roles
// Full dashboard — single call for frontend
router.get(
    "/",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    fullDashboard
);

// Individual endpoints
router.get(
    "/summary",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    summary
);

router.get(
    "/category-totals",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    categoryTotals
);

router.get(
    "/monthly-trends",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    monthlyTrends
);

router.get(
    "/weekly-trends",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    weeklyTrends
);

router.get(
    "/recent-activity",
    authenticate,
    authorizeRoles("admin", "analyst", "viewer"),
    recentActivity
);

module.exports = router;
const express = require("express");
const { query } = require("express-validator");
const controller = require("../controller/reportController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.get(
  "/admin-dashboard",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  controller.getAdminDashboard
);

router.get(
  "/stock",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.getStockReport
);

router.get(
  "/stock-requirements",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  [
    query("lookbackDays").optional().isInt({ min: 7, max: 365 }),
    query("forecastDays").optional().isInt({ min: 7, max: 365 }),
  ],
  validateRequest,
  controller.getStockRequirements
);

module.exports = router;

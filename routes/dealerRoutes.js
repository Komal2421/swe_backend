const express = require("express");
const { body } = require("express-validator");
const controller = require("../controller/dealerController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.post(
  "/requests",
  authenticate,
  authorize(USER_ROLES.DEALER),
  [
    body("productId").isUUID(),
    body("requestedQuantity").isInt({ min: 1 }),
    body("notes").optional().isString(),
  ],
  validateRequest,
  controller.submitRequest
);

router.get(
  "/products",
  authenticate,
  authorize(USER_ROLES.DEALER),
  controller.listAvailableProducts
);

router.post(
  "/checkout",
  authenticate,
  authorize(USER_ROLES.DEALER),
  [
    body("items").isArray({ min: 1 }),
    body("items.*.productId").isUUID(),
    body("items.*.quantity").isInt({ min: 1 }),
    body("items.*.unitPrice").optional().isFloat({ min: 0 }),
    body("taxPercent").optional().isFloat({ min: 0 }),
    body("discountAmount").optional().isFloat({ min: 0 }),
  ],
  validateRequest,
  controller.checkoutDirectPurchase
);

router.get(
  "/orders",
  authenticate,
  authorize(USER_ROLES.DEALER),
  controller.listDealerOrders
);

router.get(
  "/dashboard",
  authenticate,
  authorize(USER_ROLES.DEALER),
  controller.getDealerDashboard
);

router.get(
  "/requests/mine",
  authenticate,
  authorize(USER_ROLES.DEALER),
  controller.listMyRequests
);

router.get(
  "/requests",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.listAllRequests
);

module.exports = router;

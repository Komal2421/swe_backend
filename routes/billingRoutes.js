const express = require("express");
const { body, param } = require("express-validator");
const controller = require("../controller/billingController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.post(
  "/invoices",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  [
    body("dealerId").isUUID(),
    body("orderReference").optional().isString(),
    body("taxPercent").optional().isFloat({ min: 0 }),
    body("discountAmount").optional().isFloat({ min: 0 }),
    body("dueDate").optional().isISO8601(),
    body("items").isArray({ min: 1 }),
    body("items.*.productId").isUUID(),
    body("items.*.quantity").isInt({ min: 1 }),
    body("items.*.unitPrice").optional().isFloat({ min: 0 }),
  ],
  validateRequest,
  controller.generateInvoice
);

router.get(
  "/invoices",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.listInvoices
);

router.get(
  "/invoices/:invoiceId",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER, USER_ROLES.DEALER),
  [param("invoiceId").isUUID()],
  validateRequest,
  controller.getInvoiceById
);

router.patch(
  "/invoices/:invoiceId/status",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  [
    param("invoiceId").isUUID(),
    body("status").optional().isIn(["draft", "issued", "paid", "cancelled"]),
    body("orderStatus").optional().isIn(["processing", "shipped", "delivered", "cancelled"]),
  ],
  validateRequest,
  controller.updateInvoiceStatus
);

module.exports = router;

const express = require("express");
const { body } = require("express-validator");
const controller = require("../controller/transactionController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  [
    body("type").isIn(["sale", "purchase"]),
    body("amount").isFloat(),
    body("fromParty").isString().trim().notEmpty(),
    body("toParty").isString().trim().notEmpty(),
    body("transactionDate").optional().isISO8601(),
    body("note").optional().isString(),
    body("invoiceId").optional().isUUID(),
  ],
  validateRequest,
  controller.recordTransaction
);

router.get(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.listTransactions
);

module.exports = router;

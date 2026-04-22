const express = require("express");
const { body } = require("express-validator");
const controller = require("../controller/manufacturingController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.post(
  "/decision",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT),
  [
    body("productId").isUUID(),
    body("plannedQuantity").isInt({ min: 1 }),
    body("reason").optional().isString(),
    body("autoCreateMaterialOrders").optional().isBoolean(),
  ],
  validateRequest,
  controller.decideToManufacture
);

router.get(
  "/orders",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.listProductionOrders
);

module.exports = router;

const express = require("express");
const { body, param } = require("express-validator");
const controller = require("../controller/supplierController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT),
  [
    body("name").isString().trim().notEmpty(),
    body("contactPerson").optional().isString(),
    body("email").optional().isEmail(),
    body("phone").optional().isString(),
    body("address").optional().isString(),
    body("taxIdentifier").optional().isString(),
  ],
  validateRequest,
  controller.createSupplier
);

router.get(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.listSuppliers
);

router.patch(
  "/:supplierId",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT),
  [param("supplierId").isUUID()],
  validateRequest,
  controller.updateSupplier
);

router.post(
  "/raw-material-orders/request",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  [
    body("rawMaterialId").isUUID(),
    body("supplierId").optional().isUUID(),
    body("quantity").isFloat({ gt: 0 }),
  ],
  validateRequest,
  controller.createRawMaterialOrderRequest
);

router.get(
  "/raw-material-orders",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.listRawMaterialOrders
);

router.get(
  "/raw-material-orders/mine",
  authenticate,
  authorize(USER_ROLES.SUPPLIER),
  controller.listMyRawMaterialOrders
);

router.post(
  "/raw-material-orders/:orderId/quotation",
  authenticate,
  authorize(USER_ROLES.SUPPLIER),
  [
    param("orderId").isUUID(),
    body("quotedPrice").isFloat({ min: 0 }),
    body("minOrderQuantity").isFloat({ gt: 0 }),
    body("validTill").optional().isISO8601(),
    body("remarks").optional().isString(),
  ],
  validateRequest,
  controller.createQuotationForRawMaterialOrder
);

router.patch(
  "/raw-material-orders/:orderId/status",
  authenticate,
  authorize(
    USER_ROLES.ADMIN,
    USER_ROLES.MANAGEMENT,
    USER_ROLES.INVENTORY_MANAGER,
    USER_ROLES.SUPPLIER
  ),
  [
    param("orderId").isUUID(),
    body("status").isIn(["draft", "ordered", "received", "cancelled"]),
  ],
  validateRequest,
  controller.updateRawMaterialOrderStatus
);

router.post(
  "/quotations",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  [
    body("supplierId").isUUID(),
    body("rawMaterialId").isUUID(),
    body("quotedPrice").isFloat({ min: 0 }),
    body("minOrderQuantity").isFloat({ gt: 0 }),
    body("validTill").optional().isISO8601(),
    body("status").optional().isIn(["received", "accepted", "rejected"]),
    body("remarks").optional().isString(),
  ],
  validateRequest,
  controller.createSupplierQuotation
);

router.get(
  "/quotations/mine",
  authenticate,
  authorize(USER_ROLES.SUPPLIER),
  controller.listMySupplierQuotations
);

router.get(
  "/quotations",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  controller.listSupplierQuotations
);

router.patch(
  "/quotations/:quotationId/status",
  authenticate,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER),
  [param("quotationId").isUUID(), body("status").isIn(["received", "accepted", "rejected"])],
  validateRequest,
  controller.updateQuotationStatus
);

router.get(
  "/dashboard",
  authenticate,
  authorize(USER_ROLES.SUPPLIER),
  controller.getSupplierDashboard
);

module.exports = router;

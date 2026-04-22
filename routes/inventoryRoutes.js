const express = require("express");
const { body, param } = require("express-validator");
const controller = require("../controller/inventoryController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

const inventoryAccess = [USER_ROLES.ADMIN, USER_ROLES.MANAGEMENT, USER_ROLES.INVENTORY_MANAGER];

router.post(
  "/products",
  authenticate,
  authorize(...inventoryAccess),
  [
    body("sku").isString().trim().notEmpty(),
    body("name").isString().trim().notEmpty(),
    body("unitPrice").optional().isFloat({ min: 0 }),
    body("stockQuantity").optional().isInt({ min: 0 }),
    body("reorderLevel").optional().isInt({ min: 0 }),
    body("isDiscontinued").optional().isBoolean(),
  ],
  validateRequest,
  controller.createProduct
);

router.get("/products", authenticate, authorize(...inventoryAccess), controller.listProducts);

router.post(
  "/raw-materials",
  authenticate,
  authorize(...inventoryAccess),
  [
    body("code").isString().trim().notEmpty(),
    body("name").isString().trim().notEmpty(),
    body("unit").isString().trim().notEmpty(),
    body("stockQuantity").optional().isFloat({ min: 0 }),
    body("reorderLevel").optional().isFloat({ min: 0 }),
    body("unitCost").optional().isFloat({ min: 0 }),
    body("supplierId").optional().isUUID(),
  ],
  validateRequest,
  controller.createRawMaterial
);

router.get(
  "/raw-materials",
  authenticate,
  authorize(...inventoryAccess),
  controller.listRawMaterials
);

router.post(
  "/products/:productId/bom",
  authenticate,
  authorize(...inventoryAccess),
  [
    param("productId").isUUID(),
    body("rawMaterialId").isUUID(),
    body("quantityPerUnit").isFloat({ gt: 0 }),
    body("wastagePercent").optional().isFloat({ min: 0 }),
  ],
  validateRequest,
  controller.addBillOfMaterialEntry
);

router.post(
  "/production-logs",
  authenticate,
  authorize(...inventoryAccess),
  [
    body("productId").isUUID(),
    body("producedQuantity").isInt({ min: 1 }),
    body("note").optional().isString(),
  ],
  validateRequest,
  controller.createProductionLog
);

router.patch(
  "/products/:productId/stock",
  authenticate,
  authorize(...inventoryAccess),
  [
    param("productId").isUUID(),
    body("quantity").isInt({ min: 1 }),
    body("productionLogId").isUUID(),
    body("confirmExceed").optional().isBoolean(),
  ],
  validateRequest,
  controller.updateProductStock
);

module.exports = router;

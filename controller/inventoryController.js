const asyncHandler = require("../services/asyncHandler");
const inventoryService = require("../services/inventoryService");

const createProduct = asyncHandler(async (req, res) => {
  const product = await inventoryService.createProduct(req.body);
  return res.status(201).json({
    success: true,
    data: product,
  });
});

const listProducts = asyncHandler(async (_req, res) => {
  const products = await inventoryService.listProducts();
  return res.status(200).json({
    success: true,
    data: products,
  });
});

const createRawMaterial = asyncHandler(async (req, res) => {
  const material = await inventoryService.createRawMaterial(req.body);
  return res.status(201).json({
    success: true,
    data: material,
  });
});

const listRawMaterials = asyncHandler(async (_req, res) => {
  const materials = await inventoryService.listRawMaterials();
  return res.status(200).json({
    success: true,
    data: materials,
  });
});

const addBillOfMaterialEntry = asyncHandler(async (req, res) => {
  const bomEntry = await inventoryService.addBillOfMaterialEntry({
    productId: req.params.productId,
    rawMaterialId: req.body.rawMaterialId,
    quantityPerUnit: req.body.quantityPerUnit,
    wastagePercent: req.body.wastagePercent,
  });

  return res.status(201).json({
    success: true,
    data: bomEntry,
  });
});

const createProductionLog = asyncHandler(async (req, res) => {
  const log = await inventoryService.createProductionLog({
    productId: req.body.productId,
    producedQuantity: req.body.producedQuantity,
    recordedBy: req.user.id,
    note: req.body.note,
  });

  return res.status(201).json({
    success: true,
    data: log,
  });
});

const updateProductStock = asyncHandler(async (req, res) => {
  const data = await inventoryService.updateProductStock({
    productId: req.params.productId,
    quantity: req.body.quantity,
    productionLogId: req.body.productionLogId,
    confirmExceed: req.body.confirmExceed,
  });

  return res.status(200).json({
    success: true,
    message: "Product stock updated successfully",
    data,
  });
});

module.exports = {
  createProduct,
  listProducts,
  createRawMaterial,
  listRawMaterials,
  addBillOfMaterialEntry,
  createProductionLog,
  updateProductStock,
};

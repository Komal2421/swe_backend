const asyncHandler = require("../services/asyncHandler");
const manufacturingService = require("../services/manufacturingService");

const decideToManufacture = asyncHandler(async (req, res) => {
  const result = await manufacturingService.decideToManufacture({
    productId: req.body.productId,
    plannedQuantity: req.body.plannedQuantity,
    decisionBy: req.user.id,
    reason: req.body.reason,
    autoCreateMaterialOrders: req.body.autoCreateMaterialOrders,
  });

  return res.status(201).json({
    success: true,
    data: result,
  });
});

const listProductionOrders = asyncHandler(async (_req, res) => {
  const orders = await manufacturingService.listProductionOrders();
  return res.status(200).json({
    success: true,
    data: orders,
  });
});

module.exports = {
  decideToManufacture,
  listProductionOrders,
};

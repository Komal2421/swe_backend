const asyncHandler = require("../services/asyncHandler");
const supplierService = require("../services/supplierService");

const createSupplier = asyncHandler(async (req, res) => {
  const supplier = await supplierService.createSupplier(req.body);
  return res.status(201).json({
    success: true,
    data: supplier,
  });
});

const listSuppliers = asyncHandler(async (_req, res) => {
  const suppliers = await supplierService.listSuppliers();
  return res.status(200).json({
    success: true,
    data: suppliers,
  });
});

const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await supplierService.updateSupplier({
    supplierId: req.params.supplierId,
    updates: req.body,
  });

  return res.status(200).json({
    success: true,
    data: supplier,
  });
});

const createSupplierQuotation = asyncHandler(async (req, res) => {
  const quotation = await supplierService.createSupplierQuotation(req.body);
  return res.status(201).json({
    success: true,
    data: quotation,
  });
});

const listSupplierQuotations = asyncHandler(async (_req, res) => {
  const quotations = await supplierService.listSupplierQuotations();
  return res.status(200).json({
    success: true,
    data: quotations,
  });
});

const listMySupplierQuotations = asyncHandler(async (req, res) => {
  const quotations = await supplierService.listSupplierQuotations({
    supplierUserId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    data: quotations,
  });
});

const createRawMaterialOrderRequest = asyncHandler(async (req, res) => {
  const order = await supplierService.createRawMaterialOrderRequest({
    rawMaterialId: req.body.rawMaterialId,
    supplierId: req.body.supplierId,
    quantity: req.body.quantity,
    requestedBy: req.user.id,
  });

  return res.status(201).json({
    success: true,
    message: "Raw material quotation request created",
    data: order,
  });
});

const listRawMaterialOrders = asyncHandler(async (_req, res) => {
  const orders = await supplierService.listRawMaterialOrders({});
  return res.status(200).json({
    success: true,
    data: orders,
  });
});

const listMyRawMaterialOrders = asyncHandler(async (req, res) => {
  const orders = await supplierService.listRawMaterialOrders({
    supplierUserId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    data: orders,
  });
});

const createQuotationForRawMaterialOrder = asyncHandler(async (req, res) => {
  const quotation = await supplierService.createQuotationForRawMaterialOrder({
    orderId: req.params.orderId,
    supplierUserId: req.user.id,
    quotedPrice: req.body.quotedPrice,
    minOrderQuantity: req.body.minOrderQuantity,
    validTill: req.body.validTill,
    remarks: req.body.remarks,
  });

  return res.status(201).json({
    success: true,
    message: "Quotation sent successfully",
    data: quotation,
  });
});

const updateQuotationStatus = asyncHandler(async (req, res) => {
  const quotation = await supplierService.updateQuotationStatus({
    quotationId: req.params.quotationId,
    status: req.body.status,
  });

  return res.status(200).json({
    success: true,
    message: "Quotation status updated",
    data: quotation,
  });
});

const updateRawMaterialOrderStatus = asyncHandler(async (req, res) => {
  const order = await supplierService.updateRawMaterialOrderStatus({
    orderId: req.params.orderId,
    status: req.body.status,
    supplierUserId: req.user.role === "supplier" ? req.user.id : null,
  });

  return res.status(200).json({
    success: true,
    message: "Raw material order status updated",
    data: order,
  });
});

const getSupplierDashboard = asyncHandler(async (req, res) => {
  const dashboard = await supplierService.getSupplierDashboard({
    supplierUserId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    data: dashboard,
  });
});

module.exports = {
  createSupplier,
  listSuppliers,
  updateSupplier,
  createSupplierQuotation,
  listSupplierQuotations,
  listMySupplierQuotations,
  createRawMaterialOrderRequest,
  listRawMaterialOrders,
  listMyRawMaterialOrders,
  createQuotationForRawMaterialOrder,
  updateQuotationStatus,
  updateRawMaterialOrderStatus,
  getSupplierDashboard,
};

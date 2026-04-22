const asyncHandler = require("../services/asyncHandler");
const dealerService = require("../services/dealerService");

const submitRequest = asyncHandler(async (req, res) => {
  const request = await dealerService.submitRequest({
    dealerId: req.user.id,
    productId: req.body.productId,
    requestedQuantity: req.body.requestedQuantity,
    notes: req.body.notes,
  });

  return res.status(201).json({
    success: true,
    message: "Dealer request submitted successfully",
    data: request,
  });
});

const listMyRequests = asyncHandler(async (req, res) => {
  const requests = await dealerService.listDealerRequests({
    dealerId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    data: requests,
  });
});

const listAllRequests = asyncHandler(async (_req, res) => {
  const requests = await dealerService.listDealerRequests({});

  return res.status(200).json({
    success: true,
    data: requests,
  });
});

const listAvailableProducts = asyncHandler(async (_req, res) => {
  const products = await dealerService.listAvailableProducts();

  return res.status(200).json({
    success: true,
    data: products,
  });
});

const checkoutDirectPurchase = asyncHandler(async (req, res) => {
  const data = await dealerService.checkoutDirectPurchase({
    dealerId: req.user.id,
    items: req.body.items,
    taxPercent: req.body.taxPercent,
    discountAmount: req.body.discountAmount,
  });

  return res.status(201).json({
    success: true,
    message: "Order placed and invoice generated successfully",
    data,
  });
});

const listDealerOrders = asyncHandler(async (req, res) => {
  const orders = await dealerService.listDealerOrders({
    dealerId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    data: orders,
  });
});

const getDealerDashboard = asyncHandler(async (req, res) => {
  const dashboard = await dealerService.getDealerDashboard({
    dealerId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    data: dashboard,
  });
});

module.exports = {
  submitRequest,
  listMyRequests,
  listAllRequests,
  listAvailableProducts,
  checkoutDirectPurchase,
  listDealerOrders,
  getDealerDashboard,
};

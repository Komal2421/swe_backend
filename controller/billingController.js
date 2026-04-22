const asyncHandler = require("../services/asyncHandler");
const billingService = require("../services/billingService");

const generateInvoice = asyncHandler(async (req, res) => {
  const result = await billingService.generateInvoice(req.body);
  return res.status(201).json({
    success: true,
    message: "Invoice generated successfully",
    data: result,
  });
});

const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await billingService.getInvoiceById(req.params.invoiceId, req.user);
  return res.status(200).json({
    success: true,
    data: invoice,
  });
});

const listInvoices = asyncHandler(async (req, res) => {
  const invoices = await billingService.listInvoices({});
  return res.status(200).json({
    success: true,
    data: invoices,
  });
});

const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const invoice = await billingService.updateInvoiceStatus({
    invoiceId: req.params.invoiceId,
    status: req.body.status,
    orderStatus: req.body.orderStatus,
  });

  return res.status(200).json({
    success: true,
    message: "Invoice status updated successfully",
    data: invoice,
  });
});

module.exports = {
  generateInvoice,
  getInvoiceById,
  listInvoices,
  updateInvoiceStatus,
};

const asyncHandler = require("../services/asyncHandler");
const reportService = require("../services/reportService");

const getStockReport = asyncHandler(async (_req, res) => {
  const report = await reportService.getStockReport();
  return res.status(200).json({
    success: true,
    data: report,
  });
});

const getStockRequirements = asyncHandler(async (req, res) => {
  const report = await reportService.computeStockRequirements({
    lookbackDays: req.query.lookbackDays,
    forecastDays: req.query.forecastDays,
  });

  return res.status(200).json({
    success: true,
    data: report,
  });
});

const getAdminDashboard = asyncHandler(async (_req, res) => {
  const report = await reportService.getAdminDashboard();
  return res.status(200).json({
    success: true,
    data: report,
  });
});

module.exports = {
  getStockReport,
  getStockRequirements,
  getAdminDashboard,
};

const express = require("express");
const systemRoutes = require("./systemRoutes");
const authRoutes = require("./authRoutes");
const dealerRoutes = require("./dealerRoutes");
const inventoryRoutes = require("./inventoryRoutes");
const supplierRoutes = require("./supplierRoutes");
const manufacturingRoutes = require("./manufacturingRoutes");
const transactionRoutes = require("./transactionRoutes");
const billingRoutes = require("./billingRoutes");
const reportRoutes = require("./reportRoutes");
const uploadRoutes = require("./uploadRoutes");

const router = express.Router();

router.use("/system", systemRoutes);
router.use("/auth", authRoutes);
router.use("/dealer", dealerRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/suppliers", supplierRoutes);
router.use("/manufacturing", manufacturingRoutes);
router.use("/transactions", transactionRoutes);
router.use("/billing", billingRoutes);
router.use("/reports", reportRoutes);
router.use("/uploads", uploadRoutes);

module.exports = router;

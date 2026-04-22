const { DataTypes } = require("sequelize");
const defineUser = require("./User");
const defineSystemInstallation = require("./SystemInstallation");
const defineSupplier = require("./Supplier");
const defineProduct = require("./Product");
const defineRawMaterial = require("./RawMaterial");
const defineBillOfMaterial = require("./BillOfMaterial");
const defineDealerRequest = require("./DealerRequest");
const defineProductionLog = require("./ProductionLog");
const defineProductionOrder = require("./ProductionOrder");
const defineRawMaterialOrder = require("./RawMaterialOrder");
const defineSupplierQuotation = require("./SupplierQuotation");
const defineInvoice = require("./Invoice");
const defineInvoiceItem = require("./InvoiceItem");
const defineTransaction = require("./Transaction");

const initModels = (sequelize) => {
  const User = defineUser(sequelize, DataTypes);
  const SystemInstallation = defineSystemInstallation(sequelize, DataTypes);
  const Supplier = defineSupplier(sequelize, DataTypes);
  const Product = defineProduct(sequelize, DataTypes);
  const RawMaterial = defineRawMaterial(sequelize, DataTypes);
  const BillOfMaterial = defineBillOfMaterial(sequelize, DataTypes);
  const DealerRequest = defineDealerRequest(sequelize, DataTypes);
  const ProductionLog = defineProductionLog(sequelize, DataTypes);
  const ProductionOrder = defineProductionOrder(sequelize, DataTypes);
  const RawMaterialOrder = defineRawMaterialOrder(sequelize, DataTypes);
  const SupplierQuotation = defineSupplierQuotation(sequelize, DataTypes);
  const Invoice = defineInvoice(sequelize, DataTypes);
  const InvoiceItem = defineInvoiceItem(sequelize, DataTypes);
  const Transaction = defineTransaction(sequelize, DataTypes);

  Supplier.hasMany(RawMaterial, {
    foreignKey: "supplierId",
    as: "materials",
  });
  RawMaterial.belongsTo(Supplier, {
    foreignKey: "supplierId",
    as: "preferredSupplier",
  });

  Product.hasMany(BillOfMaterial, {
    foreignKey: "productId",
    as: "materials",
  });
  BillOfMaterial.belongsTo(Product, {
    foreignKey: "productId",
    as: "product",
  });
  RawMaterial.hasMany(BillOfMaterial, {
    foreignKey: "rawMaterialId",
    as: "products",
  });
  BillOfMaterial.belongsTo(RawMaterial, {
    foreignKey: "rawMaterialId",
    as: "rawMaterial",
  });

  User.hasMany(DealerRequest, {
    foreignKey: "dealerId",
    as: "dealerRequests",
  });
  DealerRequest.belongsTo(User, {
    foreignKey: "dealerId",
    as: "dealer",
  });
  Product.hasMany(DealerRequest, {
    foreignKey: "productId",
    as: "dealerRequests",
  });
  DealerRequest.belongsTo(Product, {
    foreignKey: "productId",
    as: "product",
  });

  Product.hasMany(ProductionLog, {
    foreignKey: "productId",
    as: "productionLogs",
  });
  ProductionLog.belongsTo(Product, {
    foreignKey: "productId",
    as: "product",
  });
  User.hasMany(ProductionLog, {
    foreignKey: "recordedBy",
    as: "productionEntries",
  });
  ProductionLog.belongsTo(User, {
    foreignKey: "recordedBy",
    as: "recordedByUser",
  });

  Product.hasMany(ProductionOrder, {
    foreignKey: "productId",
    as: "productionOrders",
  });
  ProductionOrder.belongsTo(Product, {
    foreignKey: "productId",
    as: "product",
  });
  User.hasMany(ProductionOrder, {
    foreignKey: "decisionBy",
    as: "decisions",
  });
  ProductionOrder.belongsTo(User, {
    foreignKey: "decisionBy",
    as: "decisionMaker",
  });

  RawMaterial.hasMany(RawMaterialOrder, {
    foreignKey: "rawMaterialId",
    as: "orders",
  });
  RawMaterialOrder.belongsTo(RawMaterial, {
    foreignKey: "rawMaterialId",
    as: "material",
  });
  Supplier.hasMany(RawMaterialOrder, {
    foreignKey: "supplierId",
    as: "rawMaterialOrders",
  });
  RawMaterialOrder.belongsTo(Supplier, {
    foreignKey: "supplierId",
    as: "supplier",
  });
  User.hasMany(RawMaterialOrder, {
    foreignKey: "requestedBy",
    as: "requestedMaterialOrders",
  });
  RawMaterialOrder.belongsTo(User, {
    foreignKey: "requestedBy",
    as: "requester",
  });

  RawMaterialOrder.hasMany(SupplierQuotation, {
    foreignKey: "rawMaterialOrderId",
    as: "quotations",
  });
  SupplierQuotation.belongsTo(RawMaterialOrder, {
    foreignKey: "rawMaterialOrderId",
    as: "rawMaterialOrder",
  });

  Supplier.hasMany(SupplierQuotation, {
    foreignKey: "supplierId",
    as: "quotations",
  });
  SupplierQuotation.belongsTo(Supplier, {
    foreignKey: "supplierId",
    as: "supplier",
  });
  RawMaterial.hasMany(SupplierQuotation, {
    foreignKey: "rawMaterialId",
    as: "quotations",
  });
  SupplierQuotation.belongsTo(RawMaterial, {
    foreignKey: "rawMaterialId",
    as: "rawMaterial",
  });

  User.hasMany(Invoice, {
    foreignKey: "dealerId",
    as: "invoices",
  });
  Invoice.belongsTo(User, {
    foreignKey: "dealerId",
    as: "dealer",
  });

  Invoice.hasMany(InvoiceItem, {
    foreignKey: "invoiceId",
    as: "items",
  });
  InvoiceItem.belongsTo(Invoice, {
    foreignKey: "invoiceId",
    as: "invoice",
  });
  Product.hasMany(InvoiceItem, {
    foreignKey: "productId",
    as: "invoiceItems",
  });
  InvoiceItem.belongsTo(Product, {
    foreignKey: "productId",
    as: "product",
  });

  Invoice.hasOne(Transaction, {
    foreignKey: "invoiceId",
    as: "transaction",
  });
  Transaction.belongsTo(Invoice, {
    foreignKey: "invoiceId",
    as: "invoice",
  });

  return {
    User,
    SystemInstallation,
    Supplier,
    Product,
    RawMaterial,
    BillOfMaterial,
    DealerRequest,
    ProductionLog,
    ProductionOrder,
    RawMaterialOrder,
    SupplierQuotation,
    Invoice,
    InvoiceItem,
    Transaction,
  };
};

module.exports = {
  initModels,
};

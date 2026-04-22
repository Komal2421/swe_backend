const { Op } = require("sequelize");
const { models } = require("../db");

const getStockReport = async () => {
  const products = await models.Product.findAll({
    attributes: [
      "id",
      "sku",
      "name",
      "category",
      "stockQuantity",
      "reorderLevel",
      "isDiscontinued",
      "updatedAt",
    ],
    order: [["name", "ASC"]],
  });

  const rawMaterials = await models.RawMaterial.findAll({
    attributes: ["id", "code", "name", "unit", "stockQuantity", "reorderLevel", "updatedAt"],
    order: [["name", "ASC"]],
  });

  return {
    generatedAt: new Date(),
    products,
    rawMaterials,
    message: !products.length && !rawMaterials.length ? "Empty Inventory" : undefined,
  };
};

const computeStockRequirements = async ({ lookbackDays = 90, forecastDays = 30 }) => {
  const parsedLookback = Number(lookbackDays);
  const parsedForecast = Number(forecastDays);
  const since = new Date();
  since.setDate(since.getDate() - parsedLookback);

  const invoices = await models.Invoice.findAll({
    where: {
      issuedAt: {
        [Op.gte]: since,
      },
      status: {
        [Op.ne]: "cancelled",
      },
    },
    include: [
      {
        model: models.InvoiceItem,
        as: "items",
      },
    ],
  });

  const salesByProduct = new Map();
  for (const invoice of invoices) {
    for (const item of invoice.items) {
      const current = salesByProduct.get(item.productId) || 0;
      salesByProduct.set(item.productId, current + Number(item.quantity));
    }
  }

  if (!salesByProduct.size) {
    return {
      generatedAt: new Date(),
      lookbackDays: parsedLookback,
      forecastDays: parsedForecast,
      requirements: [],
      message: "Insufficient historical data. Add more sales data to compute requirements.",
    };
  }

  const products = await models.Product.findAll({
    where: {
      id: [...salesByProduct.keys()],
    },
  });

  const requirements = products.map((product) => {
    const soldQuantity = salesByProduct.get(product.id) || 0;
    const averageDailySales = soldQuantity / parsedLookback;
    const recommendedStock = Math.ceil(
      averageDailySales * parsedForecast + Number(product.reorderLevel)
    );
    const procurementNeeded = Math.max(0, recommendedStock - Number(product.stockQuantity));

    const dataConfidence =
      soldQuantity < parsedLookback * 0.25
        ? "low"
        : soldQuantity < parsedLookback * 0.75
        ? "medium"
        : "high";

    return {
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      soldQuantity,
      averageDailySales: Number(averageDailySales.toFixed(2)),
      currentStock: Number(product.stockQuantity),
      recommendedStock,
      procurementNeeded,
      dataConfidence,
    };
  });

  return {
    generatedAt: new Date(),
    lookbackDays: parsedLookback,
    forecastDays: parsedForecast,
    requirements,
  };
};

const getAdminDashboard = async () => {
  const [dealerCount, supplierUserCount, supplierMasterCount, invoices, recentInvoices] =
    await Promise.all([
      models.User.count({ where: { role: "dealer" } }),
      models.User.count({ where: { role: "supplier" } }),
      models.Supplier.count(),
      models.Invoice.findAll({
        include: [
          {
            model: models.InvoiceItem,
            as: "items",
          },
          {
            model: models.Transaction,
            as: "transaction",
          },
        ],
      }),
      models.Invoice.findAll({
        include: [
          {
            model: models.User,
            as: "dealer",
            attributes: ["id", "fullName", "email"],
          },
          {
            model: models.Transaction,
            as: "transaction",
          },
        ],
        order: [["issuedAt", "DESC"]],
        limit: 10,
      }),
    ]);

  let totalRevenue = 0;
  let paidRevenue = 0;
  let totalItemsSold = 0;

  for (const invoice of invoices) {
    const invoiceAmount = Number(invoice.totalAmount || 0);
    if (invoice.status !== "cancelled") {
      totalRevenue += invoiceAmount;
    }

    if (invoice.status === "paid") {
      paidRevenue += invoiceAmount;
    }

    for (const item of invoice.items || []) {
      totalItemsSold += Number(item.quantity || 0);
    }
  }

  const pendingRevenue = totalRevenue - paidRevenue;

  return {
    summary: {
      totalOrders: invoices.length,
      totalInvoices: invoices.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      paidRevenue: Number(paidRevenue.toFixed(2)),
      pendingRevenue: Number(pendingRevenue.toFixed(2)),
      totalItemsSold,
      dealerCount,
      supplierUserCount,
      supplierMasterCount,
    },
    recentInvoices,
  };
};

module.exports = {
  getStockReport,
  computeStockRequirements,
  getAdminDashboard,
};

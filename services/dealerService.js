const { Op } = require("sequelize");
const { models } = require("../db");
const ApiError = require("./ApiError");
const billingService = require("./billingService");

const submitRequest = async ({ dealerId, productId, requestedQuantity, notes }) => {
  const product = await models.Product.findByPk(productId);

  if (!product || !product.isActive) {
    throw new ApiError(404, "Product not found");
  }

  if (product.isDiscontinued) {
    const alternatives = await models.Product.findAll({
      where: {
        id: {
          [Op.ne]: product.id,
        },
        category: product.category,
        isDiscontinued: false,
        isActive: true,
      },
      limit: 5,
      order: [["stockQuantity", "DESC"]],
    });

    throw new ApiError(409, "Requested product is discontinued", {
      alternatives,
    });
  }

  const request = await models.DealerRequest.create({
    dealerId,
    productId,
    requestedQuantity,
    notes,
  });

  return request;
};

const listDealerRequests = async ({ dealerId }) => {
  const where = dealerId ? { dealerId } : undefined;

  return models.DealerRequest.findAll({
    where,
    include: [
      {
        model: models.Product,
        as: "product",
      },
      {
        model: models.User,
        as: "dealer",
        attributes: ["id", "fullName", "email"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const listAvailableProducts = async () => {
  return models.Product.findAll({
    where: {
      isActive: true,
      isDiscontinued: false,
    },
    order: [["updatedAt", "DESC"]],
  });
};

const checkoutDirectPurchase = async ({ dealerId, items, taxPercent = 0, discountAmount = 0 }) => {
  return billingService.generateInvoice({
    dealerId,
    orderReference: `DEALER-DIRECT-${Date.now()}`,
    items,
    taxPercent,
    discountAmount,
  });
};

const listDealerOrders = async ({ dealerId }) => {
  return billingService.listInvoices({ dealerId });
};

const getDealerDashboard = async ({ dealerId }) => {
  const orders = await billingService.listInvoices({ dealerId });

  let totalPurchasedItems = 0;
  let totalSpend = 0;
  let paidAmount = 0;

  for (const order of orders) {
    if (order.status !== "cancelled") {
      totalSpend += Number(order.totalAmount || 0);
    }

    if (order.status === "paid") {
      paidAmount += Number(order.totalAmount || 0);
    }

    for (const item of order.items || []) {
      totalPurchasedItems += Number(item.quantity || 0);
    }
  }

  const pendingAmount = Number((totalSpend - paidAmount).toFixed(2));

  return {
    summary: {
      totalOrders: orders.length,
      totalPurchasedItems,
      totalSpend: Number(totalSpend.toFixed(2)),
      paidAmount: Number(paidAmount.toFixed(2)),
      pendingAmount,
    },
    recentOrders: orders.slice(0, 10),
  };
};

module.exports = {
  submitRequest,
  listDealerRequests,
  listAvailableProducts,
  checkoutDirectPurchase,
  listDealerOrders,
  getDealerDashboard,
};

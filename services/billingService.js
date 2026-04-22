const { sequelize, models } = require("../db");
const ApiError = require("./ApiError");
const { TRANSACTION_TYPES } = require("../config/constants");

const VALID_INVOICE_STATUSES = new Set(["draft", "issued", "paid", "cancelled"]);
const VALID_ORDER_STATUSES = new Set(["processing", "shipped", "delivered", "cancelled"]);

const buildInvoiceInclude = () => [
  {
    model: models.InvoiceItem,
    as: "items",
    include: [
      {
        model: models.Product,
        as: "product",
        attributes: ["id", "sku", "name"],
      },
    ],
  },
  {
    model: models.User,
    as: "dealer",
    attributes: ["id", "fullName", "email", "billingAddress"],
  },
  {
    model: models.Transaction,
    as: "transaction",
  },
];

const createInvoiceNumber = () => {
  const seed = Math.floor(Math.random() * 9000 + 1000);
  return `INV-${Date.now()}-${seed}`;
};

const generateInvoice = async ({
  dealerId,
  orderReference,
  items,
  taxPercent = 0,
  discountAmount = 0,
  dueDate,
}) => {
  if (!Array.isArray(items) || !items.length) {
    throw new ApiError(400, "Invoice items are required");
  }

  const dealer = await models.User.findByPk(dealerId);
  if (!dealer || dealer.role !== "dealer") {
    throw new ApiError(404, "Dealer not found");
  }

  if (!dealer.billingAddress) {
    throw new ApiError(400, "Dealer billing details are missing. Update profile before billing.");
  }

  const productIds = [...new Set(items.map((item) => item.productId))];
  const products = await models.Product.findAll({
    where: {
      id: productIds,
    },
  });

  if (products.length !== productIds.length) {
    throw new ApiError(400, "One or more invoice products are invalid");
  }

  const productMap = new Map(products.map((product) => [product.id, product]));

  const lineItems = items.map((item) => {
    const product = productMap.get(item.productId);
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice || product.unitPrice);

    if (quantity <= 0 || unitPrice < 0) {
      throw new ApiError(400, "Quantity must be > 0 and unit price must be >= 0");
    }

    if (product.stockQuantity < quantity) {
      throw new ApiError(409, `Insufficient stock for product ${product.name}`);
    }

    return {
      product,
      productId: product.id,
      quantity,
      unitPrice,
      lineTotal: Number((quantity * unitPrice).toFixed(2)),
    };
  });

  const subtotalAmount = Number(
    lineItems.reduce((sum, item) => sum + Number(item.lineTotal), 0).toFixed(2)
  );
  const parsedTaxPercent = Number(taxPercent);
  const parsedDiscount = Number(discountAmount || 0);
  const taxAmount = Number(((subtotalAmount * parsedTaxPercent) / 100).toFixed(2));
  const totalAmount = Number((subtotalAmount + taxAmount - parsedDiscount).toFixed(2));

  if (totalAmount <= 0) {
    throw new ApiError(400, "Total invoice amount must be greater than zero");
  }

  return sequelize.transaction(async (transaction) => {
    const invoice = await models.Invoice.create(
      {
        invoiceNumber: createInvoiceNumber(),
        dealerId,
        orderReference,
        subtotalAmount,
        taxAmount,
        discountAmount: parsedDiscount,
        totalAmount,
        billingAddress: dealer.billingAddress,
        status: "issued",
        orderStatus: "processing",
        issuedAt: new Date(),
        dueDate,
      },
      { transaction }
    );

    for (const item of lineItems) {
      await models.InvoiceItem.create(
        {
          invoiceId: invoice.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        },
        { transaction }
      );

      await item.product.update(
        {
          stockQuantity: item.product.stockQuantity - item.quantity,
        },
        { transaction }
      );
    }

    const billingTransaction = await models.Transaction.create(
      {
        type: TRANSACTION_TYPES.SALE,
        amount: totalAmount,
        fromParty: dealer.fullName,
        toParty: "WAMS Manufacturing",
        transactionDate: new Date(),
        status: "recorded",
        flaggedForReview: false,
        note: `Auto-created from invoice ${invoice.invoiceNumber}`,
        invoiceId: invoice.id,
      },
      { transaction }
    );

    const invoiceWithItems = await models.Invoice.findByPk(invoice.id, {
      include: buildInvoiceInclude(),
      transaction,
    });

    return {
      invoice: invoiceWithItems,
      transaction: billingTransaction,
    };
  });
};

const getInvoiceById = async (invoiceId, requester = null) => {
  const invoice = await models.Invoice.findByPk(invoiceId, {
    include: buildInvoiceInclude(),
  });

  if (!invoice) {
    throw new ApiError(404, "Invoice not found");
  }

  if (requester && requester.role === "dealer" && requester.id !== invoice.dealerId) {
    throw new ApiError(403, "You do not have permission to access this invoice");
  }

  return invoice;
};

const listInvoices = async ({ dealerId } = {}) => {
  const where = dealerId ? { dealerId } : undefined;

  return models.Invoice.findAll({
    where,
    include: buildInvoiceInclude(),
    order: [["issuedAt", "DESC"]],
  });
};

const updateInvoiceStatus = async ({ invoiceId, status, orderStatus }) => {
  const invoice = await models.Invoice.findByPk(invoiceId);
  if (!invoice) {
    throw new ApiError(404, "Invoice not found");
  }

  const updates = {};

  if (status !== undefined) {
    if (!VALID_INVOICE_STATUSES.has(status)) {
      throw new ApiError(400, "Invalid invoice payment status");
    }
    updates.status = status;
  }

  if (orderStatus !== undefined) {
    if (!VALID_ORDER_STATUSES.has(orderStatus)) {
      throw new ApiError(400, "Invalid order status");
    }
    updates.orderStatus = orderStatus;
  }

  if (!Object.keys(updates).length) {
    throw new ApiError(400, "At least one status field is required");
  }

  await invoice.update(updates);

  return getInvoiceById(invoice.id);
};

module.exports = {
  generateInvoice,
  getInvoiceById,
  listInvoices,
  updateInvoiceStatus,
};

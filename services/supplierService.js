const { models } = require("../db");
const ApiError = require("./ApiError");

const RAW_MATERIAL_ORDER_STATUSES = new Set(["draft", "ordered", "received", "cancelled"]);

const resolveSupplierEntityForUser = async (userId) => {
  const user = await models.User.findByPk(userId);
  if (!user || user.role !== "supplier") {
    throw new ApiError(403, "Supplier access required");
  }

  const supplier = await models.Supplier.findOne({
    where: {
      email: user.email,
    },
  });

  if (!supplier) {
    throw new ApiError(
      404,
      "Supplier profile not found. Ask admin to create supplier master with the same email."
    );
  }

  return supplier;
};

const createSupplier = async (payload) => {
  return models.Supplier.create(payload);
};

const listSuppliers = async () => {
  return models.Supplier.findAll({
    order: [["createdAt", "DESC"]],
  });
};

const updateSupplier = async ({ supplierId, updates }) => {
  const supplier = await models.Supplier.findByPk(supplierId);
  if (!supplier) {
    throw new ApiError(404, "Supplier not found");
  }

  await supplier.update(updates);
  return supplier;
};

const createRawMaterialOrderRequest = async ({ rawMaterialId, supplierId, quantity, requestedBy }) => {
  const rawMaterial = await models.RawMaterial.findByPk(rawMaterialId);
  if (!rawMaterial) {
    throw new ApiError(404, "Raw material not found");
  }

  if (supplierId) {
    const supplier = await models.Supplier.findByPk(supplierId);
    if (!supplier) {
      throw new ApiError(404, "Supplier not found");
    }
  }

  return models.RawMaterialOrder.create({
    rawMaterialId,
    supplierId: supplierId || null,
    quantity,
    status: "draft",
    requestedBy,
  });
};

const listRawMaterialOrders = async ({ supplierUserId } = {}) => {
  const where = {};

  if (supplierUserId) {
    const supplier = await resolveSupplierEntityForUser(supplierUserId);
    where.supplierId = supplier.id;
  }

  return models.RawMaterialOrder.findAll({
    where,
    include: [
      {
        model: models.RawMaterial,
        as: "material",
        attributes: ["id", "code", "name", "unit", "stockQuantity", "reorderLevel"],
      },
      {
        model: models.Supplier,
        as: "supplier",
        attributes: ["id", "name", "email", "phone"],
      },
      {
        model: models.User,
        as: "requester",
        attributes: ["id", "fullName", "email", "role"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const updateRawMaterialOrderStatus = async ({ orderId, status, supplierUserId = null }) => {
  if (!RAW_MATERIAL_ORDER_STATUSES.has(status)) {
    throw new ApiError(400, "Invalid raw material order status");
  }

  const order = await models.RawMaterialOrder.findByPk(orderId);
  if (!order) {
    throw new ApiError(404, "Raw material order not found");
  }

  if (supplierUserId) {
    const supplier = await resolveSupplierEntityForUser(supplierUserId);
    if (order.supplierId !== supplier.id) {
      throw new ApiError(403, "You do not have permission to update this order");
    }
  }

  await order.update({ status });

  return models.RawMaterialOrder.findByPk(order.id, {
    include: [
      {
        model: models.RawMaterial,
        as: "material",
        attributes: ["id", "code", "name", "unit"],
      },
      {
        model: models.Supplier,
        as: "supplier",
        attributes: ["id", "name", "email", "phone"],
      },
      {
        model: models.User,
        as: "requester",
        attributes: ["id", "fullName", "email", "role"],
      },
    ],
  });
};

const createSupplierQuotation = async (payload) => {
  const supplier = await models.Supplier.findByPk(payload.supplierId);
  if (!supplier) {
    throw new ApiError(404, "Supplier not found");
  }

  const rawMaterial = await models.RawMaterial.findByPk(payload.rawMaterialId);
  if (!rawMaterial) {
    throw new ApiError(404, "Raw material not found");
  }

  if (payload.rawMaterialOrderId) {
    const order = await models.RawMaterialOrder.findByPk(payload.rawMaterialOrderId);
    if (!order) {
      throw new ApiError(404, "Raw material order not found");
    }
  }

  return models.SupplierQuotation.create(payload);
};

const createQuotationForRawMaterialOrder = async ({
  orderId,
  supplierUserId,
  quotedPrice,
  minOrderQuantity,
  validTill,
  remarks,
}) => {
  const supplier = await resolveSupplierEntityForUser(supplierUserId);
  const order = await models.RawMaterialOrder.findByPk(orderId);

  if (!order) {
    throw new ApiError(404, "Raw material order not found");
  }

  if (order.supplierId && order.supplierId !== supplier.id) {
    throw new ApiError(403, "This request is assigned to another supplier");
  }

  if (!order.supplierId) {
    await order.update({ supplierId: supplier.id });
  }

  const existingQuotation = await models.SupplierQuotation.findOne({
    where: {
      supplierId: supplier.id,
      rawMaterialOrderId: order.id,
    },
  });

  if (existingQuotation) {
    await existingQuotation.update({
      rawMaterialId: order.rawMaterialId,
      quotedPrice,
      minOrderQuantity,
      validTill,
      status: "received",
      remarks,
    });
    return existingQuotation;
  }

  return models.SupplierQuotation.create({
    supplierId: supplier.id,
    rawMaterialId: order.rawMaterialId,
    rawMaterialOrderId: order.id,
    quotedPrice,
    minOrderQuantity,
    validTill,
    status: "received",
    remarks,
  });
};

const listSupplierQuotations = async ({ supplierUserId } = {}) => {
  const where = {};

  if (supplierUserId) {
    const supplier = await resolveSupplierEntityForUser(supplierUserId);
    where.supplierId = supplier.id;
  }

  return models.SupplierQuotation.findAll({
    where,
    include: [
      {
        model: models.Supplier,
        as: "supplier",
        attributes: ["id", "name", "email", "phone"],
      },
      {
        model: models.RawMaterial,
        as: "rawMaterial",
        attributes: ["id", "code", "name", "unit"],
      },
      {
        model: models.RawMaterialOrder,
        as: "rawMaterialOrder",
        include: [
          {
            model: models.RawMaterial,
            as: "material",
            attributes: ["id", "code", "name", "unit"],
          },
        ],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const updateQuotationStatus = async ({ quotationId, status }) => {
  if (!["accepted", "rejected", "received"].includes(status)) {
    throw new ApiError(400, "Invalid quotation status");
  }

  const quotation = await models.SupplierQuotation.findByPk(quotationId);
  if (!quotation) {
    throw new ApiError(404, "Quotation not found");
  }

  await quotation.update({ status });

  if (quotation.rawMaterialOrderId && status === "accepted") {
    const order = await models.RawMaterialOrder.findByPk(quotation.rawMaterialOrderId);
    if (order) {
      await order.update({
        supplierId: quotation.supplierId,
        status: "ordered",
      });
    }
  }

  return models.SupplierQuotation.findByPk(quotation.id, {
    include: [
      {
        model: models.Supplier,
        as: "supplier",
        attributes: ["id", "name", "email", "phone"],
      },
      {
        model: models.RawMaterial,
        as: "rawMaterial",
        attributes: ["id", "code", "name", "unit"],
      },
      {
        model: models.RawMaterialOrder,
        as: "rawMaterialOrder",
      },
    ],
  });
};

const getSupplierDashboard = async ({ supplierUserId }) => {
  const [orders, quotations] = await Promise.all([
    listRawMaterialOrders({ supplierUserId }),
    listSupplierQuotations({ supplierUserId }),
  ]);

  const pendingRequests = orders.filter((entry) => entry.status === "draft").length;
  const inProcess = orders.filter((entry) => entry.status === "ordered").length;
  const completed = orders.filter((entry) => entry.status === "received").length;

  const quotationReceived = quotations.filter((entry) => entry.status === "received").length;
  const quotationAccepted = quotations.filter((entry) => entry.status === "accepted").length;
  const quotationRejected = quotations.filter((entry) => entry.status === "rejected").length;

  return {
    summary: {
      totalRequests: orders.length,
      pendingRequests,
      inProcess,
      completed,
      totalQuotations: quotations.length,
      quotationReceived,
      quotationAccepted,
      quotationRejected,
    },
    recentRequests: orders.slice(0, 10),
    recentQuotations: quotations.slice(0, 10),
  };
};

module.exports = {
  createSupplier,
  listSuppliers,
  updateSupplier,
  createSupplierQuotation,
  createRawMaterialOrderRequest,
  listRawMaterialOrders,
  updateRawMaterialOrderStatus,
  createQuotationForRawMaterialOrder,
  listSupplierQuotations,
  updateQuotationStatus,
  getSupplierDashboard,
};

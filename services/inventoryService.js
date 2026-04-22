const { sequelize, models } = require("../db");
const ApiError = require("./ApiError");

const createProduct = async (payload) => {
  return models.Product.create(payload);
};

const listProducts = async () => {
  return models.Product.findAll({
    order: [["createdAt", "DESC"]],
  });
};

const createRawMaterial = async (payload) => {
  return models.RawMaterial.create(payload);
};

const listRawMaterials = async () => {
  return models.RawMaterial.findAll({
    include: [
      {
        model: models.Supplier,
        as: "preferredSupplier",
        attributes: ["id", "name", "email", "phone"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const addBillOfMaterialEntry = async ({
  productId,
  rawMaterialId,
  quantityPerUnit,
  wastagePercent,
}) => {
  const product = await models.Product.findByPk(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  const rawMaterial = await models.RawMaterial.findByPk(rawMaterialId);
  if (!rawMaterial) {
    throw new ApiError(404, "Raw material not found");
  }

  const existing = await models.BillOfMaterial.findOne({
    where: {
      productId,
      rawMaterialId,
    },
  });

  if (existing) {
    await existing.update({
      quantityPerUnit,
      wastagePercent,
    });
    return existing;
  }

  return models.BillOfMaterial.create({
    productId,
    rawMaterialId,
    quantityPerUnit,
    wastagePercent,
  });
};

const createProductionLog = async ({ productId, producedQuantity, recordedBy, note }) => {
  const product = await models.Product.findByPk(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return models.ProductionLog.create({
    productId,
    producedQuantity,
    recordedBy,
    note,
  });
};

const updateProductStock = async ({
  productId,
  quantity,
  productionLogId,
  confirmExceed = false,
}) => {
  return sequelize.transaction(async (transaction) => {
    const product = await models.Product.findByPk(productId, {
      transaction,
      lock: true,
    });

    if (!product) {
      throw new ApiError(404, "Product not found");
    }

    const productionLog = await models.ProductionLog.findByPk(productionLogId, {
      transaction,
      lock: true,
    });

    if (!productionLog || productionLog.productId !== productId) {
      throw new ApiError(404, "Production log not found for this product");
    }

    const availableToStock = productionLog.producedQuantity - productionLog.stockedQuantity;

    if (quantity > availableToStock && !confirmExceed) {
      throw new ApiError(
        409,
        "Quantity exceeds production log available amount. Re-enter with valid quantity or confirm override.",
        {
          availableToStock,
          confirmExceedAllowed: true,
        }
      );
    }

    await productionLog.update(
      {
        stockedQuantity: productionLog.stockedQuantity + quantity,
      },
      { transaction }
    );

    await product.update(
      {
        stockQuantity: product.stockQuantity + quantity,
      },
      { transaction }
    );

    return {
      product,
      productionLog,
    };
  });
};

module.exports = {
  createProduct,
  listProducts,
  createRawMaterial,
  listRawMaterials,
  addBillOfMaterialEntry,
  createProductionLog,
  updateProductStock,
};

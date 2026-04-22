const { sequelize, models } = require("../db");
const ApiError = require("./ApiError");

const decideToManufacture = async ({
  productId,
  plannedQuantity,
  decisionBy,
  reason,
  autoCreateMaterialOrders,
}) => {
  const product = await models.Product.findByPk(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  const bomEntries = await models.BillOfMaterial.findAll({
    where: {
      productId,
    },
    include: [
      {
        model: models.RawMaterial,
        as: "rawMaterial",
      },
    ],
  });

  if (!bomEntries.length) {
    throw new ApiError(400, "Bill of materials not configured for this product");
  }

  const shortages = bomEntries
    .map((entry) => {
      const wastageMultiplier = 1 + Number(entry.wastagePercent || 0) / 100;
      const requiredQuantity = Number(entry.quantityPerUnit) * plannedQuantity * wastageMultiplier;
      const availableQuantity = Number(entry.rawMaterial.stockQuantity);
      const shortageQuantity = Math.max(0, requiredQuantity - availableQuantity);

      return {
        rawMaterialId: entry.rawMaterialId,
        rawMaterialCode: entry.rawMaterial.code,
        rawMaterialName: entry.rawMaterial.name,
        requiredQuantity,
        availableQuantity,
        shortageQuantity,
        preferredSupplierId: entry.rawMaterial.supplierId || null,
      };
    })
    .filter((entry) => entry.shortageQuantity > 0);

  return sequelize.transaction(async (transaction) => {
    const status = shortages.length ? "blocked" : "approved";

    const order = await models.ProductionOrder.create(
      {
        productId,
        plannedQuantity,
        decisionBy,
        reason,
        status,
        insufficientMaterials: shortages.length ? shortages : null,
      },
      { transaction }
    );

    const generatedOrders = [];

    if (shortages.length && autoCreateMaterialOrders) {
      for (const shortage of shortages) {
        const generatedOrder = await models.RawMaterialOrder.create(
          {
            rawMaterialId: shortage.rawMaterialId,
            supplierId: shortage.preferredSupplierId,
            quantity: shortage.shortageQuantity,
            status: "draft",
            requestedBy: decisionBy,
          },
          { transaction }
        );
        generatedOrders.push(generatedOrder);
      }
    }

    return {
      order,
      shortages,
      generatedOrders,
      recommendation: shortages.length
        ? "Insufficient raw materials. Create/confirm raw material orders."
        : "Raw materials available. Production can start.",
    };
  });
};

const listProductionOrders = async () => {
  return models.ProductionOrder.findAll({
    include: [
      {
        model: models.Product,
        as: "product",
      },
      {
        model: models.User,
        as: "decisionMaker",
        attributes: ["id", "fullName", "email", "role"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

module.exports = {
  decideToManufacture,
  listProductionOrders,
};

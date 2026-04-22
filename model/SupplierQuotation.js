module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "SupplierQuotation",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      supplierId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      rawMaterialId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      rawMaterialOrderId: {
        type: DataTypes.UUID,
      },
      quotedPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      minOrderQuantity: {
        type: DataTypes.DECIMAL(14, 3),
        allowNull: false,
      },
      validTill: {
        type: DataTypes.DATE,
      },
      status: {
        type: DataTypes.ENUM("received", "accepted", "rejected"),
        allowNull: false,
        defaultValue: "received",
      },
      remarks: {
        type: DataTypes.TEXT,
      },
    },
    {
      tableName: "supplier_quotations",
    }
  );
};

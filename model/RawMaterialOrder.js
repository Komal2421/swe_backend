module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "RawMaterialOrder",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      rawMaterialId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      supplierId: {
        type: DataTypes.UUID,
      },
      quantity: {
        type: DataTypes.DECIMAL(14, 3),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("draft", "ordered", "received", "cancelled"),
        allowNull: false,
        defaultValue: "draft",
      },
      requestedBy: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: "raw_material_orders",
    }
  );
};

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "BillOfMaterial",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      productId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      rawMaterialId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      quantityPerUnit: {
        type: DataTypes.DECIMAL(14, 3),
        allowNull: false,
      },
      wastagePercent: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "bill_of_materials",
      indexes: [
        {
          unique: true,
          fields: ["product_id", "raw_material_id"],
        },
      ],
    }
  );
};

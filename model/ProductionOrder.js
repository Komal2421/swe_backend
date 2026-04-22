module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "ProductionOrder",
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
      plannedQuantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("planned", "approved", "in_progress", "completed", "blocked"),
        allowNull: false,
        defaultValue: "planned",
      },
      decisionBy: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      reason: {
        type: DataTypes.TEXT,
      },
      insufficientMaterials: {
        type: DataTypes.JSONB,
      },
    },
    {
      tableName: "production_orders",
    }
  );
};

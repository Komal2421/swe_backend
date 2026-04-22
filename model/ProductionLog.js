module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "ProductionLog",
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
      producedQuantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      stockedQuantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      logDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      recordedBy: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      note: {
        type: DataTypes.TEXT,
      },
    },
    {
      tableName: "production_logs",
    }
  );
};

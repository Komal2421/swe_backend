module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "DealerRequest",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      dealerId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      productId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      requestedQuantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("pending", "approved", "rejected", "fulfilled", "cancelled"),
        allowNull: false,
        defaultValue: "pending",
      },
      notes: {
        type: DataTypes.TEXT,
      },
      suggestedAlternativeProductId: {
        type: DataTypes.UUID,
      },
    },
    {
      tableName: "dealer_requests",
    }
  );
};

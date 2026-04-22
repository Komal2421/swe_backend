module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "Transaction",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      transactionDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      type: {
        type: DataTypes.ENUM("sale", "purchase"),
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
      },
      fromParty: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      toParty: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("recorded", "manual_review"),
        allowNull: false,
        defaultValue: "recorded",
      },
      flaggedForReview: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      note: {
        type: DataTypes.TEXT,
      },
      invoiceId: {
        type: DataTypes.UUID,
      },
    },
    {
      tableName: "transactions",
    }
  );
};

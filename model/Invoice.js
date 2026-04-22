module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "Invoice",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      invoiceNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      dealerId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      orderReference: {
        type: DataTypes.STRING,
      },
      subtotalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      taxAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      discountAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      totalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      billingAddress: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("draft", "issued", "paid", "cancelled"),
        allowNull: false,
        defaultValue: "issued",
      },
      orderStatus: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "processing",
      },
      issuedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      dueDate: {
        type: DataTypes.DATE,
      },
    },
    {
      tableName: "invoices",
    }
  );
};

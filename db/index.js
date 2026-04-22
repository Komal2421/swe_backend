const sequelize = require("./sequelize");
const { DataTypes } = require("sequelize");
const { initModels } = require("../model");
const { env } = require("../config/env");
const logger = require("../config/logger");

const models = initModels(sequelize);

const ensureColumn = async (queryInterface, tableName, columnName, definition) => {
  const table = await queryInterface.describeTable(tableName);
  if (table[columnName]) return false;

  await queryInterface.addColumn(tableName, columnName, definition);
  logger.info(`Schema patch applied: added ${tableName}.${columnName}`);
  return true;
};

const applySchemaPatches = async () => {
  const queryInterface = sequelize.getQueryInterface();

  await ensureColumn(queryInterface, "invoices", "order_status", {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "processing",
  });

  await ensureColumn(queryInterface, "supplier_quotations", "raw_material_order_id", {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: "raw_material_orders",
      key: "id",
    },
    onUpdate: "CASCADE",
    onDelete: "SET NULL",
  });
};

const initializeDatabase = async () => {
  await sequelize.authenticate();
  logger.info("PostgreSQL connection has been established successfully.");

  if (env.dbSync) {
    await sequelize.sync();
    await applySchemaPatches();
    logger.info("Database models synchronized.");
  }
};

module.exports = {
  sequelize,
  models,
  initializeDatabase,
};

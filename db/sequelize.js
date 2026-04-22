const { Sequelize } = require("sequelize");
const { env } = require("../config/env");
const logger = require("../config/logger");

const createDialectOptions = () => {
  if (!env.dbSsl) return {};
  return {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  };
};

const logging = env.sqlLogging ? (message) => logger.debug(message) : false;

const sequelize = env.databaseUrl
  ? new Sequelize(env.databaseUrl, {
      dialect: "postgres",
      logging,
      dialectOptions: createDialectOptions(),
      define: {
        underscored: true,
        paranoid: true,
      },
    })
  : new Sequelize(env.dbName, env.dbUser, env.dbPassword, {
      host: env.dbHost,
      port: env.dbPort,
      dialect: "postgres",
      logging,
      dialectOptions: createDialectOptions(),
      define: {
        underscored: true,
        paranoid: true,
      },
    });

module.exports = sequelize;

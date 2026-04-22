const dotenv = require("dotenv");

dotenv.config({ quiet: true });

const asNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const asBoolean = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: asNumber(process.env.PORT, 4000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173,http://localhost:3000",
  databaseUrl: process.env.DATABASE_URL,
  dbHost: process.env.DB_HOST || "localhost",
  dbPort: asNumber(process.env.DB_PORT, 5432),
  dbName: process.env.DB_NAME || "wams_db",
  dbUser: process.env.DB_USER || "postgres",
  dbPassword: process.env.DB_PASSWORD || "postgres",
  dbSsl: asBoolean(process.env.DB_SSL, false),
  dbSync: asBoolean(process.env.DB_SYNC, true),
  sqlLogging: asBoolean(process.env.DB_LOGGING, false),
  jwtSecret: process.env.JWT_SECRET || "change-me-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  loginLockMinutes: asNumber(process.env.LOGIN_LOCK_MINUTES, 15),
  supabaseUrl: process.env.SUPABASE_URL || "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  supabaseBucket: process.env.SUPABASE_BUCKET || "product-images",
};

const getEnvWarnings = () => {
  const warnings = [];

  if (env.jwtSecret === "change-me-in-production") {
    warnings.push("JWT_SECRET is using the default development value.");
  }

  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    warnings.push(
      "Supabase credentials are missing. Image upload endpoint will return configuration errors until set."
    );
  }

  return warnings;
};

module.exports = {
  env,
  getEnvWarnings,
};

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const compression = require("compression");

const { env, getEnvWarnings } = require("./config/env");
const logger = require("./config/logger");
const { initializeDatabase, sequelize } = require("./db");
const apiRoutes = require("./routes");
const { notFoundHandler, errorHandler } = require("./midlleware/errorHandler");

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(helmet());
app.use(compression());
// app.use(
// 	cors({
// 		origin: env.frontendUrl
// 			? env.frontendUrl
// 					.split(",")
// 					.map((origin) => origin.trim())
// 					.filter(Boolean)
// 			: true,
// 		credentials: true,
// 	})
// );


app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        ...(env.frontendUrl
          ? env.frontendUrl
              .split(",")
              .map((o) => o.trim())
              .filter(Boolean)
          : []),
        "https://swe-frontend-five.vercel.app"
      ];

      // allow requests with no origin (like Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.get("/health", (_req, res) => {
	return res.status(200).json({
		success: true,
		status: "ok",
		timestamp: new Date().toISOString(),
	});
});

app.use("/api/v1", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const start = async () => {
	try {
		await initializeDatabase();

		const warnings = getEnvWarnings();
		warnings.forEach((warning) => logger.warn(warning));

		app.listen(env.port, () => {
			logger.info(`WAMS backend is running on port ${env.port}`);
		});
	} catch (error) {
		logger.error("Failed to start server", error);
		process.exit(1);
	}
};

const shutdown = async (signal) => {
	logger.info(`Received ${signal}. Shutting down gracefully.`);
	try {
		await sequelize.close();
		process.exit(0);
	} catch (error) {
		logger.error("Error while shutting down", error);
		process.exit(1);
	}
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

start();


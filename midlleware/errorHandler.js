const ApiError = require("../services/ApiError");
const logger = require("../config/logger");

const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, _next) => {
  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      details: err.errors.map((entry) => entry.message),
    });
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({
      success: false,
      message: "Duplicate record",
      details: err.errors.map((entry) => entry.message),
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
    });
  }

  logger.error("Unhandled error", err);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};

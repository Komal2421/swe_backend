const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const ApiError = require("../services/ApiError");
const asyncHandler = require("../services/asyncHandler");
const { models } = require("../db");

const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication token is required");
  }

  const token = authHeader.replace("Bearer ", "").trim();

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (_err) {
    throw new ApiError(401, "Invalid or expired token");
  }

  const user = await models.User.findByPk(payload.sub);
  if (!user || !user.isActive) {
    throw new ApiError(401, "User is not authorized");
  }

  req.user = user;
  return next();
});

const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required"));
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to perform this action"));
    }

    return next();
  };
};

module.exports = {
  authenticate,
  authorize,
};

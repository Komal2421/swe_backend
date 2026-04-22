const jwt = require("jsonwebtoken");
const { env } = require("../config/env");

const createAuthToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
    }
  );
};

module.exports = {
  createAuthToken,
};

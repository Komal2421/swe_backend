const bcrypt = require("bcryptjs");
const { models } = require("../db");
const ApiError = require("./ApiError");
const { createAuthToken } = require("./tokenService");
const { env } = require("../config/env");

const MAX_LOGIN_ATTEMPTS = 3;
const ALLOWED_CREATE_ROLES = ["dealer", "supplier"];
const PORTAL_SIGNIN_ROLES = ["admin", "dealer", "supplier"];
const MANAGEABLE_USER_ROLES = ["dealer", "supplier"];

const sanitizeUser = (user) => {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    phone: user.phone,
    billingAddress: user.billingAddress,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
};

const login = async ({ email, password }) => {
  const user = await models.User.findOne({
    where: {
      email,
    },
  });

  if (!user) {
    throw new ApiError(404, "We have not any records with this email. Please contact admin.");
  }

  if (!user.isActive) {
    throw new ApiError(403, "User account is inactive");
  }

  const now = new Date();
  if (user.lockUntil && user.lockUntil > now) {
    throw new ApiError(423, "Account is temporarily locked. Please try again later.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    const nextAttempts = user.loginAttempts + 1;
    const lockUntil =
      nextAttempts >= MAX_LOGIN_ATTEMPTS
        ? new Date(Date.now() + env.loginLockMinutes * 60 * 1000)
        : null;

    await user.update({
      loginAttempts: nextAttempts >= MAX_LOGIN_ATTEMPTS ? 0 : nextAttempts,
      lockUntil,
    });

    const attemptsRemaining = Math.max(0, MAX_LOGIN_ATTEMPTS - nextAttempts);
    const message =
      attemptsRemaining === 0
        ? `Invalid credentials. Account locked for ${env.loginLockMinutes} minutes.`
        : `Invalid credentials. ${attemptsRemaining} attempt(s) remaining.`;

    throw new ApiError(401, message);
  }

  await user.update({
    loginAttempts: 0,
    lockUntil: null,
  });

  const token = createAuthToken(user);

  return {
    token,
    user: sanitizeUser(user),
  };
};

const signin = async ({ email, password }) => {
  const data = await login({ email, password });

  if (!PORTAL_SIGNIN_ROLES.includes(data.user.role)) {
    throw new ApiError(
      403,
      "Only admin, dealer, and supplier accounts can use portal signin."
    );
  }

  return data;
};

const adminSignup = async ({ fullName, email, password, phone, billingAddress }) => {
  const existingAdmin = await models.User.findOne({
    where: {
      role: "admin",
    },
  });

  if (existingAdmin) {
    throw new ApiError(409, "Admin account already exists");
  }

  const existing = await models.User.findOne({
    where: {
      email,
    },
  });

  if (existing) {
    throw new ApiError(409, "User with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await models.User.create({
    fullName,
    email,
    passwordHash,
    role: "admin",
    phone,
    billingAddress,
  });

  return sanitizeUser(user);
};

const changePassword = async ({ userId, oldPassword, newPassword, confirmPassword }) => {
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, "New password and confirm password do not match");
  }

  const user = await models.User.findByPk(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const oldPasswordValid = await bcrypt.compare(oldPassword, user.passwordHash);
  if (!oldPasswordValid) {
    throw new ApiError(400, "Old password is incorrect");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await user.update({
    passwordHash: hashedPassword,
    passwordChangedAt: new Date(),
  });

  return {
    message: "Password updated successfully",
  };
};

const createUser = async ({ fullName, email, password, role, phone, billingAddress }) => {
  if (!ALLOWED_CREATE_ROLES.includes(role)) {
    throw new ApiError(400, "Only dealer and supplier roles can be created");
  }

  const existing = await models.User.findOne({
    where: {
      email,
    },
  });

  if (existing) {
    throw new ApiError(409, "User with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await models.User.create({
    fullName,
    email,
    passwordHash,
    role,
    phone,
    billingAddress,
  });

  return sanitizeUser(user);
};

const listUsers = async () => {
  const users = await models.User.findAll({
    order: [["createdAt", "DESC"]],
  });

  return users.map(sanitizeUser);
};

const updateUser = async ({ userId, fullName, email, phone, billingAddress, isActive }) => {
  const user = await models.User.findByPk(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!MANAGEABLE_USER_ROLES.includes(user.role)) {
    throw new ApiError(400, "Only dealer and supplier profiles can be updated");
  }

  const updates = {};

  if (fullName !== undefined) updates.fullName = fullName;
  if (phone !== undefined) updates.phone = phone;
  if (billingAddress !== undefined) updates.billingAddress = billingAddress;
  if (isActive !== undefined) updates.isActive = Boolean(isActive);

  if (email !== undefined) {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!normalizedEmail) {
      throw new ApiError(400, "Email cannot be empty");
    }

    if (normalizedEmail !== user.email) {
      const existing = await models.User.findOne({
        where: {
          email: normalizedEmail,
        },
      });

      if (existing && existing.id !== user.id) {
        throw new ApiError(409, "User with this email already exists");
      }
    }

    updates.email = normalizedEmail;
  }

  if (!Object.keys(updates).length) {
    throw new ApiError(400, "At least one profile field is required");
  }

  await user.update(updates);
  return sanitizeUser(user);
};

module.exports = {
  login,
  signin,
  adminSignup,
  changePassword,
  createUser,
  listUsers,
  updateUser,
  sanitizeUser,
};

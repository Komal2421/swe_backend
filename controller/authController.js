const asyncHandler = require("../services/asyncHandler");
const authService = require("../services/authService");

const login = asyncHandler(async (req, res) => {
  const data = await authService.login({
    email: req.body.email,
    password: req.body.password,
  });

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data,
  });
});

const signin = asyncHandler(async (req, res) => {
  const data = await authService.signin({
    email: req.body.email,
    password: req.body.password,
  });

  return res.status(200).json({
    success: true,
    message: "Signin successful",
    data,
  });
});

const adminSignup = asyncHandler(async (req, res) => {
  const data = await authService.adminSignup({
    fullName: req.body.fullName,
    email: req.body.email,
    password: req.body.password,
    phone: req.body.phone,
    billingAddress: req.body.billingAddress,
  });

  return res.status(201).json({
    success: true,
    message: "Admin signup successful",
    data,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const data = await authService.changePassword({
    userId: req.user.id,
    oldPassword: req.body.oldPassword,
    newPassword: req.body.newPassword,
    confirmPassword: req.body.confirmPassword,
  });

  return res.status(200).json({
    success: true,
    ...data,
  });
});

const me = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    data: authService.sanitizeUser(req.user),
  });
});

const createUser = asyncHandler(async (req, res) => {
  const user = await authService.createUser({
    fullName: req.body.fullName,
    email: req.body.email,
    password: req.body.password,
    role: req.body.role,
    phone: req.body.phone,
    billingAddress: req.body.billingAddress,
  });

  return res.status(201).json({
    success: true,
    data: user,
  });
});

const listUsers = asyncHandler(async (_req, res) => {
  const users = await authService.listUsers();

  return res.status(200).json({
    success: true,
    data: users,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await authService.updateUser({
    userId: req.params.userId,
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone,
    billingAddress: req.body.billingAddress,
    isActive: req.body.isActive,
  });

  return res.status(200).json({
    success: true,
    message: "User profile updated",
    data: user,
  });
});

module.exports = {
  login,
  signin,
  adminSignup,
  changePassword,
  me,
  createUser,
  listUsers,
  updateUser,
};

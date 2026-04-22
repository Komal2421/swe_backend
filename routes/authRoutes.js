const express = require("express");
const { body, param } = require("express-validator");
const controller = require("../controller/authController");
const validateRequest = require("../midlleware/validate");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.post(
  "/admin-signup",
  [
    body("fullName").isString().trim().notEmpty(),
    body("email").isEmail(),
    body("password").isString().isLength({ min: 8 }),
    body("phone").optional().isString(),
    body("billingAddress").optional().isString(),
  ],
  validateRequest,
  controller.adminSignup
);

router.post(
  "/signin",
  [body("email").isEmail(), body("password").isString().isLength({ min: 8 })],
  validateRequest,
  controller.signin
);

router.post(
  "/login",
  [body("email").isEmail(), body("password").isString().isLength({ min: 8 })],
  validateRequest,
  controller.login
);

router.post(
  "/change-password",
  authenticate,
  [
    body("oldPassword").isString().isLength({ min: 8 }),
    body("newPassword").isString().isLength({ min: 8 }),
    body("confirmPassword").isString().isLength({ min: 8 }),
  ],
  validateRequest,
  controller.changePassword
);

router.get("/me", authenticate, controller.me);

router.post(
  "/users",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  [
    body("fullName").isString().trim().notEmpty(),
    body("email").isEmail(),
    body("password").isString().isLength({ min: 8 }),
    body("role").isIn(["dealer", "supplier"]),
    body("phone").isString().trim().notEmpty(),
    body("billingAddress").isString().trim().notEmpty(),
  ],
  validateRequest,
  controller.createUser
);

router.get(
  "/users",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  controller.listUsers
);

router.patch(
  "/users/:userId",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  [
    param("userId").isUUID(),
    body("fullName").optional().isString().trim().notEmpty(),
    body("email").optional().isEmail(),
    body("phone").optional().isString(),
    body("billingAddress").optional().isString(),
    body("isActive").optional().isBoolean(),
  ],
  validateRequest,
  controller.updateUser
);

module.exports = router;

const express = require("express");
const { body } = require("express-validator");
const controller = require("../controller/systemController");
const validateRequest = require("../midlleware/validate");

const router = express.Router();

router.get("/status", controller.getInstallationStatus);

router.post(
  "/install",
  [
    body("homeDirectory").isString().trim().notEmpty(),
    body("adminName").isString().trim().notEmpty(),
    body("adminEmail").isEmail(),
    body("adminPassword").isLength({ min: 8 }),
  ],
  validateRequest,
  controller.installSystem
);

module.exports = router;

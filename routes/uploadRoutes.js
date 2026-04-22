const express = require("express");
const controller = require("../controller/uploadController");
const upload = require("../midlleware/upload");
const { authenticate, authorize } = require("../midlleware/auth");
const { USER_ROLES } = require("../config/constants");

const router = express.Router();

router.post(
  "/image",
  authenticate,
  authorize(
    USER_ROLES.ADMIN,
    USER_ROLES.MANAGEMENT,
    USER_ROLES.INVENTORY_MANAGER,
    USER_ROLES.SUPPLIER
  ),
  upload.single("image"),
  controller.uploadImage
);

module.exports = router;

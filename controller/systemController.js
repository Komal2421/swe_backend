const asyncHandler = require("../services/asyncHandler");
const installationService = require("../services/installationService");

const getInstallationStatus = asyncHandler(async (_req, res) => {
  const result = await installationService.getInstallationStatus();
  return res.status(200).json({
    success: true,
    data: result,
  });
});

const installSystem = asyncHandler(async (req, res) => {
  const result = await installationService.installSystem({
    homeDirectory: req.body.homeDirectory,
    adminName: req.body.adminName,
    adminEmail: req.body.adminEmail,
    adminPassword: req.body.adminPassword,
  });

  return res.status(201).json({
    success: true,
    message: "System installation completed successfully",
    data: {
      installationId: result.installation.id,
      installedAt: result.installation.installedAt,
      adminUserId: result.adminUser.id,
    },
  });
});

module.exports = {
  getInstallationStatus,
  installSystem,
};

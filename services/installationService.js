const bcrypt = require("bcryptjs");
const { sequelize, models } = require("../db");
const ApiError = require("./ApiError");
const { USER_ROLES } = require("../config/constants");

const getInstallationStatus = async () => {
  const installation = await models.SystemInstallation.findOne({
    where: {
      isInstalled: true,
    },
    order: [["installedAt", "DESC"]],
  });

  return {
    installed: Boolean(installation),
    installedAt: installation ? installation.installedAt : null,
    homeDirectory: installation ? installation.homeDirectory : null,
  };
};

const installSystem = async ({ homeDirectory, adminName, adminEmail, adminPassword }) => {
  const status = await getInstallationStatus();
  if (status.installed) {
    throw new ApiError(409, "System is already installed");
  }

  const existingAdmin = await models.User.findOne({
    where: {
      email: adminEmail,
    },
  });

  if (existingAdmin) {
    throw new ApiError(409, "Admin user with this email already exists");
  }

  return sequelize.transaction(async (transaction) => {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    const adminUser = await models.User.create(
      {
        fullName: adminName,
        email: adminEmail,
        passwordHash,
        role: USER_ROLES.ADMIN,
      },
      { transaction }
    );

    const installation = await models.SystemInstallation.create(
      {
        homeDirectory,
        isInstalled: true,
        installedAt: new Date(),
        installedByUserId: adminUser.id,
      },
      { transaction }
    );

    return {
      installation,
      adminUser,
    };
  });
};

module.exports = {
  getInstallationStatus,
  installSystem,
};

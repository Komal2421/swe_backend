module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "SystemInstallation",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      homeDirectory: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      isInstalled: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      installedAt: {
        type: DataTypes.DATE,
      },
      installedByUserId: {
        type: DataTypes.UUID,
      },
    },
    {
      tableName: "system_installations",
      paranoid: false,
    }
  );
};

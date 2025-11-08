const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Usuario = sequelize.define("Usuario", {
  id_usuario: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nome: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
  },
}, {
  tableName: "usuario",
  timestamps: true,
});

module.exports = Usuario;

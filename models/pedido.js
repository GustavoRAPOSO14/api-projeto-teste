const { DataTypes } = require("sequelize");
const sequelize = require("../db");
const Usuario = require("./usuario");

const Pedido = sequelize.define("Pedido", {
  id_pedido: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  descricao: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  valor: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  fk_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Usuario,
      key: "id_usuario",
    },
  },
}, {
  tableName: "pedido",
  timestamps: true,
});

Usuario.hasMany(Pedido, { foreignKey: "fk_usuario" });
Pedido.belongsTo(Usuario, { foreignKey: "fk_usuario" });

module.exports = Pedido;

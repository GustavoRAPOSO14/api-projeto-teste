const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    logging: false,
  }
);

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("✅ Conectado ao banco de dados MySQL!");
  } catch (error) {
    console.error("❌ Erro ao conectar ao banco:", error);
  }
}

connectDB();

module.exports = sequelize;

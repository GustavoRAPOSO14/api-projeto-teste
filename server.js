require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./db"); // conexão com o banco

const app = express();

// Habilita CORS
app.use(cors());

// Middleware para ler JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Controllers
const UsuarioController = require("./controllers/usuarioController");
const PedidoController = require("./controllers/pedidoController");

app.use("/usuarios", UsuarioController);
app.use("/pedidos", PedidoController);

// Rota pública
app.get("/", (req, res) => {
  res.status(200).json({ msg: "🚀 Bem-vindo à API MySQL com Sequelize!" });
});

// 🔹 Só inicia o servidor se não estiver em ambiente de teste
if (process.env.NODE_ENV !== "test") {
  const port = process.env.PORT || 3000;
  sequelize
    .sync({ alter: true })
    .then(() => {
      app.listen(port, () =>
        console.log(`✅ Servidor rodando na porta ${port}`)
      );
    })
    .catch((err) => console.error("❌ Erro ao sincronizar com o banco:", err));
}

module.exports = app;

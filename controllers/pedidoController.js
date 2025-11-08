const express = require("express");
const router = express.Router();
const Pedido = require("../models/pedido");
const Usuario = require("../models/usuario");
const { Sequelize } = require("sequelize");


// 👉 Criar um novo pedido associado a um usuário
router.post("/", async (req, res) => {
  try {
    const { descricao, valor, fk_usuario } = req.body;

    // Validação básica
    if (!descricao || !valor || !fk_usuario) {
      return res.status(400).json({
        error: "Descrição, valor e fk_usuario são obrigatórios.",
      });
    }

    // Verifica se o usuário existe antes de criar o pedido
    const usuario = await Usuario.findByPk(fk_usuario);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    // Cria o pedido no banco
    const novoPedido = await Pedido.create({
      descricao,
      valor,
      fk_usuario,
    });

    // Retorna o pedido criado
    res.status(201).json({
      msg: "Pedido criado com sucesso!",
      pedido: novoPedido,
    });
  } catch (error) {
    console.error("Erro ao criar pedido:", error);
    res.status(500).json({ error: "Erro ao criar pedido." });
  }
});

// Listar todos os pedidos de um usuário
router.get("/usuario/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Verifica se o usuário existe
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    // Busca todos os pedidos do usuário
    const pedidos = await Pedido.findAll({
      where: { fk_usuario: id },
      order: [["createdAt", "DESC"]],
    });

    if (pedidos.length === 0) {
      return res.status(200).json({
        msg: "Nenhum pedido encontrado para este usuário.",
        pedidos: [],
      });
    }

    res.status(200).json({
      usuario: {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
      },
      total_pedidos: pedidos.length,
      pedidos,
    });
  } catch (error) {
    console.error("Erro ao listar pedidos:", error);
    res.status(500).json({ error: "Erro ao listar pedidos do usuário." });
  }
});


// Somar o valor total de todos os pedidos de um usuário
router.get("/usuario/:id/total", async (req, res) => {
  try {
    const { id } = req.params;

    // Verifica se o usuário existe
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    // Faz a soma total dos pedidos desse usuário
    const resultado = await Pedido.findOne({
      where: { fk_usuario: id },
      attributes: [
        [Sequelize.fn("SUM", Sequelize.col("valor")), "valor_total"]
      ],
      raw: true
    });

    const valorTotal = resultado.valor_total ? parseFloat(resultado.valor_total) : 0;

    res.status(200).json({
      usuario: {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
      },
      valor_total_pedidos: valorTotal
    });
  } catch (error) {
    console.error("Erro ao calcular total de pedidos:", error);
    res.status(500).json({ error: "Erro ao calcular o total de pedidos do usuário." });
  }
});

module.exports = router;

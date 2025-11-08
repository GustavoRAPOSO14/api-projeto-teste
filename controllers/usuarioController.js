const express = require("express");
const router = express.Router();
const Usuario = require("../models/usuario")
const Pedido = require("../models/pedido");
const { Op, fn, col, literal } = require("sequelize");



// Função: criarUsuario(nome, email)
router.post("/", async (req, res) => {
  try {
    const { nome, email } = req.body;

    // Validação básica
    if (!nome || !email) {
      return res.status(400).json({ error: "Nome e email são obrigatórios." });
    }

    // Cria o usuário no banco
    const novoUsuario = await Usuario.create({ nome, email });

    // Retorna os dados cadastrados
    res.status(201).json(novoUsuario);
  } catch (error) {
    console.error("Erro ao criar usuário:", error);
    res.status(500).json({ error: "Erro ao criar usuário." });
  }
});

// Rota: Buscar usuário por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    res.status(200).json(usuario);
  } catch (error) {
    console.error("Erro ao buscar usuário:", error);
    res.status(500).json({ error: "Erro ao buscar usuário." });
  }
});

//  Atualizar nome do usuário
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nome } = req.body;

    if (!nome) {
      return res.status(400).json({ error: "O novo nome é obrigatório." });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    usuario.nome = nome;
    await usuario.save();

    res.status(200).json({ msg: "Nome atualizado com sucesso!", usuario });
  } catch (error) {
    console.error("Erro ao atualizar nome do usuário:", error);
    res.status(500).json({ error: "Erro ao atualizar nome do usuário." });
  }
});


// Deletar usuário por ID
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    await usuario.destroy();

    res.status(200).json({ msg: "Usuário deletado com sucesso!" });
  } catch (error) {
    console.error("Erro ao deletar usuário:", error);
    res.status(500).json({ error: "Erro ao deletar usuário." });
  }
});

// Contar total de usuários cadastrados
router.get("/total/usuarios", async (req, res) => {
  try {
    const totalUsuarios = await Usuario.count();
    res.status(200).json({ total_usuarios: totalUsuarios });
  } catch (error) {
    console.error("Erro ao contar usuários:", error);
    res.status(500).json({ error: "Erro ao contar usuários." });
  }
});

// Rota: Usuário que fez mais pedidos
router.get("/maispedidos/usuarios", async (req, res) => {
  try {
    const { fn, col } = require("sequelize");

    // Busca o usuário com mais pedidos
    const resultado = await Pedido.findAll({
      attributes: [
        "fk_usuario",
        [fn("COUNT", col("fk_usuario")), "total_pedidos"],
      ],
      group: ["fk_usuario"],
      order: [[fn("COUNT", col("fk_usuario")), "DESC"]],
      limit: 1,
      raw: true,
    });

    if (resultado.length === 0) {
      return res.status(404).json({ message: "Nenhum pedido encontrado." });
    }

    const usuarioId = resultado[0].fk_usuario;
    const usuario = await Usuario.findByPk(usuarioId);

    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    res.status(200).json({
      usuario,
      total_pedidos: resultado[0].total_pedidos,
    });
  } catch (error) {
    console.error("Erro ao buscar usuário com mais pedidos:", error);
    res.status(500).json({ error: "Erro ao buscar usuário com mais pedidos." });
  }
});


// 🔹 Rota: Usuários que gastaram acima de um valor X
router.get("/gastos/usuarios", async (req, res) => {
  try {
    const { min } = req.query;

    if (!min || isNaN(min)) {
      return res.status(400).json({
        error: "Informe um valor mínimo válido usando o parâmetro 'min'. Ex: /usuarios/gastos?min=100",
      });
    }

    // Busca usuários cujo total de pedidos é maior que o valor mínimo
    const resultados = await Pedido.findAll({
      attributes: [
        "fk_usuario",
        [fn("SUM", col("valor")), "total_gasto"],
      ],
      group: ["fk_usuario"],
      having: literal(`SUM(valor) > ${min}`),
      raw: true,
    });

    if (resultados.length === 0) {
      return res.status(404).json(
        []
  );
    }

    // Busca os dados completos dos usuários retornados
    const usuariosIds = resultados.map((r) => r.fk_usuario);
    const usuarios = await Usuario.findAll({
      where: { id_usuario: usuariosIds },
      raw: true,
    });

    // Combina os dados (usuário + total gasto)
    const resposta = usuarios.map((u) => {
      const gasto = resultados.find((r) => r.fk_usuario === u.id_usuario);
      return {
        ...u,
        total_gasto: parseFloat(gasto.total_gasto),
      };
    });

    res.status(200).json(resposta);
  } catch (error) {
    console.error("Erro ao buscar usuários por gasto:", error);
    res.status(500).json({ error: "Erro ao buscar usuários por gasto." });
  }
});

module.exports = router;

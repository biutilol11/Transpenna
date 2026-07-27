const express = require("express");

const router = express.Router();

const sessionManager = require("../services/sessionManager");

router.post("/", async (req, res) => {

    try {

        const { planos } = req.body;

        if (!Array.isArray(planos)) {

            return res.status(400).json({
                erro: true,
                mensagem: "Envie um array de planos."
            });

        }

        const resultados = [];

        for (const plano of planos) {

            console.log("Pesquisando:", plano);

            const resultado = await sessionManager.pesquisarPlano(plano);

            resultados.push(resultado);

        }

        res.json({
            sucesso: true,
            quantidade: resultados.length,
            resultados
        });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            erro: true,
            mensagem: erro.message
        });

    }

});

module.exports = router;
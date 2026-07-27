const express = require("express");

const router = express.Router();

const sessionManager = require("../services/sessionManager");

/*
==================================
PESQUISAR UM PLANO
==================================
*/

router.get("/:plano", async (req, res) => {

    try {

        const resultado = await sessionManager.pesquisarPlano(
            req.params.plano
        );

        res.json(resultado);

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            erro: true,
            mensagem: erro.message
        });

    }

});

/*
==================================
PESQUISAR VÁRIOS PLANOS
==================================
*/

router.post("/", async (req, res) => {

    try {

        const lista = req.body.planos;

        if (!Array.isArray(lista)) {

            return res.status(400).json({

                erro: true,

                mensagem: "O campo 'planos' deve ser um array."

            });

        }

        const resultados = await Promise.all(

            lista.map(async (plano) => {

                console.log("");

                console.log("==================================");

                console.log("PROCESSANDO PLANO:", plano);

                console.log("==================================");

                try {

                    return await sessionManager.pesquisarPlano(plano);

                } catch (erro) {

                    return {

                        sucesso: false,

                        plano,

                        mensagem: erro.message

                    };

                }

            })

        );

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
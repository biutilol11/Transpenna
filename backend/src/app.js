require("dotenv").config({ path: "./backend/.env" });

const express = require("express");
const path = require("path");

const planos = require("./routes/planos");
const sessionManager = require("./services/sessionManager");

const app = express();

app.use(express.json());

/*
==================================
ARQUIVOS DO FRONTEND
==================================
*/

app.use(
    express.static(
        path.join(__dirname, "../../frontend")
    )
);

/*
==================================
ROTAS
==================================
*/

app.use("/plano", planos);

/*
==================================
PÁGINA PRINCIPAL
==================================
*/

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "../../frontend/index.html")
    );

});

/*
==================================
INICIALIZAÇÃO
==================================
*/

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {

    try {

        console.log("");
        console.log("==================================");
        console.log("INICIANDO DASHBOARD");
        console.log("==================================");

        await sessionManager.iniciarSessao();

        app.listen(PORT, () => {

            console.log("");
            console.log("==================================");
            console.log("SERVIDOR ONLINE");
            console.log("Porta:", PORT);
            console.log("==================================");
            console.log("");
            console.log("Dashboard:");
            console.log("http://localhost:" + PORT);

        });

    } catch (erro) {

        console.error("");
        console.error("ERRO AO INICIAR O SERVIDOR");
        console.error(erro);

    }

}

iniciarServidor();
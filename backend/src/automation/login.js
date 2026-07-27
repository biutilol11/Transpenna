require("dotenv").config({ path: "./backend/.env" });

const { chromium } = require("playwright");
const fs = require("fs");

console.clear();

console.log("############################################");
console.log("LOGIN.JS VERSÃO 3");
console.log("############################################");

async function iniciarSessao() {

    const browser = await chromium.launch({
        headless: false,
        slowMo: 300
    });

    const context = await browser.newContext();

    const page = await context.newPage();

    // Captura todas as requisições
    page.on("request", async (request) => {

        const url = request.url();

        if (url.includes("RouteView/Summary")) {

            console.log("");
            console.log("======================================");
            console.log("REQUISIÇÃO CAPTURADA");
            console.log("======================================");

            console.log("URL:");
            console.log(url);

            console.log("");

            console.log("METHOD:");
            console.log(request.method());

            console.log("");

            console.log("HEADERS:");
            console.log(request.headers());

            console.log("");

            console.log("BODY:");
            console.log(request.postData());

            fs.writeFileSync(
                "./backend/request.json",
                JSON.stringify({
                    url: request.url(),
                    method: request.method(),
                    headers: request.headers(),
                    body: request.postData()
                }, null, 2)
            );

            console.log("");
            console.log("Request salvo em backend/request.json");
        }

    });

    // Captura respostas
    page.on("response", async (response) => {

        const url = response.url();

        if (url.includes("RouteView/Summary")) {

            const body = await response.text();

            fs.writeFileSync(
                "./backend/response.json",
                body
            );

            console.log("");
            console.log("Response salva em backend/response.json");

        }

    });

    await page.goto(
        "https://auth.gln.com/IdentityService/login?appId=b090dbb4-b2bf-41ba-abfa-06c26ae57a78&returnUrl=https%3A%2F%2F3coracoes.greenmile.com%2F%23%2F&tenant=3coracoes"
    );

    await page.getByRole("textbox", {
        name: "Nome de usuário input"
    }).fill(process.env.GREENMILE_USER);

    await page.getByRole("button", {
        name: "Próximo button"
    }).click();

    await page.getByRole("textbox", {
        name: "Senha input"
    }).waitFor();

    await page.getByRole("textbox", {
        name: "Senha input"
    }).fill(process.env.GREENMILE_PASSWORD);

    await page.getByRole("button", {
        name: "Entrar button"
    }).click();

    console.log("");
    console.log("======================================");
    console.log("LOGIN EFETUADO");
    console.log("======================================");
    console.log("");
    console.log("Agora clique em LD, pesquise um plano e clique em Filtrar.");
    console.log("");

    await page.pause();

    await browser.close();

}

iniciarSessao().catch(console.error);
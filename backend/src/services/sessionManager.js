require("dotenv").config({ path: "./backend/.env" });

const { chromium } = require("playwright");

const greenmileApi = require("./greenmileApi");

let browser = null;
let context = null;
let page = null;

let cookiesCache = null;

async function iniciarSessao() {

    if (page) {

        console.log("Sessão já iniciada.");

        return page;

    }

    console.log("==================================");
    console.log("ABRINDO GREENMILE");
    console.log("==================================");

    browser = await chromium.launch({

        headless: false,

        slowMo: 250

    });

    context = await browser.newContext();

    page = await context.newPage();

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

    await page.waitForURL(
        "https://3coracoes.greenmile.com/**",
        {
            timeout: 60000
        }
    );

    console.log("==================================");
    console.log("LOGIN EFETUADO");
    console.log("==================================");

    await atualizarCookies();

    return page;

}

async function atualizarCookies() {

    const cookies = await context.cookies(
        "https://3coracoes.greenmile.com"
    );

    console.log("");
    console.log("==================================");
    console.log("COOKIES CAPTURADOS");
    console.log("==================================");

    cookies.forEach(cookie => {

        console.log(cookie.name);

    });

    cookiesCache = cookies
        .map(cookie => `${cookie.name}=${cookie.value}`)
        .join("; ");

    console.log("");
    console.log("COOKIE HEADER:");
    console.log(cookiesCache);

}

async function obterCookies() {

    if (!cookiesCache) {

        await atualizarCookies();

    }

    return cookiesCache;

}

async function pesquisarPlano(numeroPlano) {

    console.log("");
    console.log("==================================");
    console.log("CONSULTANDO API:", numeroPlano);
    console.log("==================================");

    const inicio = Date.now();

    const cookies = await obterCookies();

    const resposta = await greenmileApi.pesquisarPlano(

        cookies,

        numeroPlano

    );

    console.log(
        "Tempo da API:",
        Date.now() - inicio,
        "ms"
    );

    if (!Array.isArray(resposta) || resposta.length === 0) {

        return {

            sucesso: false,

            plano: numeroPlano,

            mensagem: "Plano não encontrado."

        };

    }

    const rota = resposta[0];

    return {

        sucesso: true,

        plano: rota.route?.key ?? "",

        motorista: rota.primaryDriver?.name ?? "",

        veiculo: rota.primaryAssignments?.equipment?.key ?? "",

        destino: rota.route?.destination?.description ?? "",

        status: rota.route?.status ?? "",

        percentual: rota.routePercentage ?? 0,

        entregues: rota.stopStats?.delivered ?? 0,

        totalParadas: rota.stopStats?.planned ?? 0,

        peso: rota.route?.actualSize1 ?? 0,

        cubagem: rota.route?.actualSize2 ?? 0,

        previsao: rota.route?.projectedComplete ?? "",

        saida: rota.route?.actualDeparture ?? ""

    };

}

module.exports = {

    iniciarSessao,

    pesquisarPlano,

    atualizarCookies

};
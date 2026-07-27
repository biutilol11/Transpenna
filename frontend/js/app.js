/**
 * APP.JS - VERSÃO ULTRA (UX + PROGRESSO DINÂMICO)
 * Cores: <30% Vermelho, <70% Laranja, <100% Verde, 100% Azul.
 */

const botaoPesquisar = document.getElementById("btnPesquisar");
const botaoAtualizar = document.getElementById("btnAtualizar");
const loading = document.getElementById("loading");
const contador = document.getElementById("contadorAtualizacao");
const campoPesquisa = document.getElementById("filtroPesquisa");
const filtroStatus = document.getElementById("filtroStatus");
const filtroMotorista = document.getElementById("filtroMotorista");
const filtroVeiculo = document.getElementById("filtroVeiculo");
const textareaPlanos = document.getElementById("planos");

let ultimaLista = [];
let resultadosAtuais = [];
let resultadosFiltrados = [];
let intervaloAtualizacao = null;
let segundosRestantes = 300;
let totalCiclo = 300;
let isPaused = false;
let ordemAtual = { coluna: null, ascendente: true };

document.addEventListener("DOMContentLoaded", () => {
    configurarEventos();
    criarElementosAdicionais();
});

function configurarEventos() {
    botaoPesquisar.addEventListener("click", iniciarPesquisa);
    botaoAtualizar.addEventListener("click", atualizarPesquisa);
    campoPesquisa.addEventListener("input", aplicarFiltros);
    filtroStatus.addEventListener("change", aplicarFiltros);
    filtroMotorista.addEventListener("change", aplicarFiltros);
    filtroVeiculo.addEventListener("change", aplicarFiltros);

    document.querySelectorAll("th[data-sort]").forEach(th => {
        th.style.cursor = "pointer";
        th.addEventListener("click", () => ordenarPor(th.dataset.sort));
    });
}

function criarElementosAdicionais() {
    if (!document.getElementById("btnLimpar")) {
        const btnLimpar = document.createElement("button");
        btnLimpar.id = "btnLimpar";
        btnLimpar.className = "btn btn-sm btn-outline-danger mt-2";
        btnLimpar.innerHTML = '<i class="bi bi-trash"></i> Limpar Planos';
        btnLimpar.onclick = () => { textareaPlanos.value = ""; textareaPlanos.focus(); };
        textareaPlanos.parentNode.appendChild(btnLimpar);
    }

    if (!document.getElementById("progressTempoContainer")) {
        const container = document.createElement("div");
        container.id = "progressTempoContainer";
        container.className = "progress mt-1";
        container.style.height = "4px";
        container.innerHTML = `<div id="barraTempo" class="progress-bar bg-info" style="width: 100%"></div>`;
        contador.parentNode.appendChild(container);
        
        const btnPausa = document.createElement("button");
        btnPausa.id = "btnPausa";
        btnPausa.className = "btn btn-sm btn-light ms-2";
        btnPausa.innerHTML = '<i class="bi bi-pause-fill"></i>';
        btnPausa.onclick = alternarPausa;
        contador.parentNode.appendChild(btnPausa);
    }
}

async function iniciarPesquisa() {
    const planos = textareaPlanos.value.split("\n").map(x => x.trim()).filter(x => x !== "");
    if (planos.length === 0) { alert("Cole pelo menos um plano."); return; }
    ultimaLista = [...planos];
    await pesquisar(planos);
    iniciarContador();
}

async function atualizarPesquisa() {
    if (ultimaLista.length === 0) return;
    await pesquisar(ultimaLista);
    iniciarContador();
}

async function pesquisar(planos) {
    bloquearInterface(true);
    const tbody = document.getElementById("tabelaResultados");
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4"><span class="spinner-border me-2"></span>Atualizando dados...</td></tr>`;

    try {
        const resposta = await fetch("/plano", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ planos })
        });
        const dados = await resposta.json();
        resultadosAtuais = dados.resultados || [];
        carregarFiltros();
        aplicarFiltros();
    } catch (erro) {
        console.error(erro);
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-4">Erro na conexão.</td></tr>`;
    } finally {
        bloquearInterface(false);
    }
}

function carregarFiltros() {
    const sAt = filtroStatus.value, mAt = filtroMotorista.value, vAt = filtroVeiculo.value;
    filtroStatus.innerHTML = '<option value="">Todos os Status</option>';
    filtroMotorista.innerHTML = '<option value="">Todos os Motoristas</option>';
    filtroVeiculo.innerHTML = '<option value="">Todos os Veículos</option>';

    const sets = { status: new Set(), motorista: new Set(), veiculo: new Set() };
    resultadosAtuais.forEach(item => {
        if (item.status) sets.status.add(item.status);
        if (item.motorista) sets.motorista.add(item.motorista);
        if (item.veiculo) sets.veiculo.add(item.veiculo);
    });

    [...sets.status].sort().forEach(s => {
        const trad = traduzirStatus(s);
        filtroStatus.innerHTML += `<option value="${s}">${trad.texto}</option>`;
    });
    [...sets.motorista].sort().forEach(m => filtroMotorista.innerHTML += `<option value="${m}">${m}</option>`);
    [...sets.veiculo].sort().forEach(v => filtroVeiculo.innerHTML += `<option value="${v}">${v}</option>`);

    filtroStatus.value = sAt; filtroMotorista.value = mAt; filtroVeiculo.value = vAt;
}

function aplicarFiltros() {
    const texto = campoPesquisa.value.toLowerCase();
    const fStatus = filtroStatus.value;
    const fMotorista = filtroMotorista.value;
    const fVeiculo = filtroVeiculo.value;

    resultadosFiltrados = resultadosAtuais.filter(item => {
        const searchStr = `${item.plano} ${item.motorista} ${item.veiculo}`.toLowerCase();
        if (texto && !searchStr.includes(texto)) return false;
        if (fStatus && item.status !== fStatus) return false;
        if (fMotorista && item.motorista !== fMotorista) return false;
        if (fVeiculo && item.veiculo !== fVeiculo) return false;
        return true;
    });

    if (ordemAtual.coluna) reordenarDados();
    preencherTabela(resultadosFiltrados);
}

function ordenarPor(coluna) {
    if (ordemAtual.coluna === coluna) ordemAtual.ascendente = !ordemAtual.ascendente;
    else { ordemAtual.coluna = coluna; ordemAtual.ascendente = true; }
    
    document.querySelectorAll("th[data-sort] i").forEach(i => i.className = "bi bi-arrow-down-up text-muted ms-1");
    const th = document.querySelector(`th[data-sort="${coluna}"]`);
    const icone = th.querySelector("i") || th.appendChild(document.createElement("i"));
    icone.className = `bi bi-sort-alpha-${ordemAtual.ascendente ? 'down' : 'up'} ms-1 text-primary`;

    reordenarDados();
    preencherTabela(resultadosFiltrados);
}

function reordenarDados() {
    const col = ordemAtual.coluna;
    const asc = ordemAtual.ascendente ? 1 : -1;
    resultadosFiltrados.sort((a, b) => {
        let valA = a[col] || "", valB = b[col] || "";
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        return valA < valB ? -1 * asc : valA > valB ? 1 * asc : 0;
    });
}

function traduzirStatus(status) {
    const s = (status || "").toUpperCase();
    if (s.includes("DEPART") || s.includes("EN_ROUTE") || s.includes("ROTA")) 
        return { texto: "Em Rota", badge: "success", icone: "bi-truck" };
    if (s.includes("COMPLETE") || s.includes("FINISH") || s.includes("FINALIZADO") || s.includes("ENTREGUE"))
        return { texto: "Finalizado", badge: "primary", icone: "bi-check-circle-fill" };
    if (s.includes("PLAN") || s.includes("SCHEDULED"))
        return { texto: "Planejado", badge: "secondary", icone: "bi-calendar-event" };
    if (s.includes("CANCEL"))
        return { texto: "Cancelado", badge: "danger", icone: "bi-x-circle-fill" };
    if (s.includes("PROGRESS") || s.includes("ANDAMENTO"))
        return { texto: "Em Andamento", badge: "warning", icone: "bi-arrow-repeat" };
    return { texto: status || "-", badge: "dark", icone: "bi-question-circle" };
}

function preencherTabela(resultados) {
    const tbody = document.getElementById("tabelaResultados");
    tbody.innerHTML = "";
    let counts = { emRota: 0, entregues: 0, outros: 0 };

    resultados.forEach(item => {
        const info = traduzirStatus(item.status);
        if (info.texto === "Em Rota" || info.texto === "Em Andamento") counts.emRota++;
        else if (info.texto === "Finalizado") counts.entregues++;
        else counts.outros++;

        const percent = item.percentual ?? 0;
        
        // --- LÓGICA DE CORES DA BARRA DE PROGRESSO ---
        let corBarra = "bg-danger"; // < 30%
        if (percent >= 30 && percent < 70) corBarra = "bg-warning text-dark"; // 30-69%
        if (percent >= 70 && percent < 100) corBarra = "bg-success"; // 70-99%
        if (percent >= 100) corBarra = "bg-primary"; // 100%

        // Animação apenas se não estiver concluído
        const animacao = percent > 0 && percent < 100 ? "progress-bar-animated progress-bar-striped" : "";
        
        const tr = document.createElement("tr");
        if (info.badge === 'danger') tr.style.backgroundColor = "rgba(220, 53, 69, 0.05)";
        
        tr.innerHTML = `
            <td><strong>${item.plano}</strong></td>
            <td>${item.motorista || "-"}</td>
            <td>${item.veiculo || "-"}</td>
            <td><span class="badge bg-${info.badge}"><i class="bi ${info.icone} me-1"></i>${info.texto}</span></td>
            <td style="min-width:160px;">
                <div class="progress" style="height: 20px; background-color: #e9ecef; border-radius: 10px; overflow: hidden; box-shadow: inset 0 1px 2px rgba(0,0,0,.1);">
                    <div class="progress-bar ${corBarra} ${animacao}" 
                         role="progressbar" 
                         style="width:${percent}%; transition: width 0.6s ease; font-weight: bold; font-size: 11px;" 
                         aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
                        ${percent}%
                    </div>
                </div>
            </td>
            <td>${item.entregues ?? 0}/${item.totalParadas ?? 0}</td>
            <td>${item.peso ? Number(item.peso).toLocaleString("pt-BR") : "-"}</td>
            <td>${item.cubagem || "-"}</td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById("totalPlanos").innerText = resultados.length;
    document.getElementById("emRota").innerText = counts.emRota;
    document.getElementById("entregues").innerText = counts.entregues;
    document.getElementById("atrasados").innerText = counts.outros;
}

function alternarPausa() {
    isPaused = !isPaused;
    const btn = document.getElementById("btnPausa");
    btn.innerHTML = isPaused ? '<i class="bi bi-play-fill"></i>' : '<i class="bi bi-pause-fill"></i>';
    btn.className = isPaused ? 'btn btn-sm btn-warning ms-2' : 'btn btn-sm btn-light ms-2';
}

function iniciarContador() {
    segundosRestantes = 300;
    if (intervaloAtualizacao) clearInterval(intervaloAtualizacao);
    intervaloAtualizacao = setInterval(async () => {
        if (!isPaused) {
            segundosRestantes--;
            atualizarUIContador();
            if (segundosRestantes <= 0) { clearInterval(intervaloAtualizacao); await atualizarPesquisa(); }
        }
    }, 1000);
}

function atualizarUIContador() {
    const min = Math.floor(segundosRestantes / 60), seg = segundosRestantes % 60;
    contador.innerText = `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
    const barra = document.getElementById("barraTempo");
    if (barra) barra.style.width = `${(segundosRestantes / totalCiclo) * 100}%`;
}

function bloquearInterface(b) {
    botaoPesquisar.disabled = b;
    botaoAtualizar.disabled = b;
    botaoPesquisar.innerHTML = b ? `<span class="spinner-border spinner-border-sm"></span>` : `<i class="bi bi-search me-1"></i>Pesquisar`;
}

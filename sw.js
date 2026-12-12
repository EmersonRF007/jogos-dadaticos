// ============================================================================
// Service Worker — Portal de Jogos Didáticos (Network-First + Offline Completo)
// Online: busca sempre a versão mais recente no GitHub Pages e atualiza o cache.
// Offline: entrega automaticamente a cópia salva no cache local.
// Ao adicionar novos arquivos/jogos, atualize PRECACHE_URLS e CACHE_NAME.
// ============================================================================
const CACHE_NAME = "jogos-didaticos-v22";

const PRECACHE_URLS = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./favicon.svg",
    "./manifest.json",
    "./data/jogos.js",
    "./shared/hub-bridge.js",
    "./assets/capa-balanca-equacoes-1grau.svg",
    "./assets/capa-batalha-naval-cartesiano.svg",
    "./assets/capa-bingo-porcentagem.svg",
    "./assets/capa-casa-termica-calor.svg",
    "./assets/capa-circuito-lanterna.svg",
    "./assets/capa-colisoes-e-impulso.svg",
    "./assets/capa-corrida-exponencial.svg",
    "./assets/capa-densidade-e-misturas.svg",
    "./assets/capa-elevador-numeros-inteiros.svg",
    "./assets/capa-estudio-ondas-som.svg",
    "./assets/capa-fabrica-plantas-baixas.svg",
    "./assets/capa-fatoracao.svg",
    "./assets/capa-grafico-log.svg",
    "./assets/capa-laboratorio-parabola.svg",
    "./assets/capa-lancamento-obliquo.svg",
    "./assets/capa-leis-newton.svg",
    "./assets/capa-log-existencia.svg",
    "./assets/capa-memoria-fracoes.svg",
    "./assets/capa-mercadinho.svg",
    "./assets/capa-mira-laser-angulos.svg",
    "./assets/capa-missao-notacao-cientifica.svg",
    "./assets/capa-missao-pitagoras-tales.svg",
    "./assets/capa-mmc.svg",
    "./assets/capa-montador-circuitos.svg",
    "./assets/capa-montanha-russa-energia.svg",
    "./assets/capa-oficina-maquinas-simples.svg",
    "./assets/capa-pista-graficos-mru-mruv.svg",
    "./assets/capa-pratica-log.svg",
    "./assets/capa-problemas-lancamento.svg",
    "./assets/capa-problemas-newton.svg",
    "./assets/capa-produtos-notaveis-areas.svg",
    "./assets/capa-resgate-reta-numerica.svg",
    "./assets/capa-simulador-conta-luz.svg",
    "./assets/capa-sistemas-lineares-feira.svg",
    "./jogos/balanca-equacoes-1grau/game.js",
    "./jogos/balanca-equacoes-1grau/index.html",
    "./jogos/balanca-equacoes-1grau/style.css",
    "./jogos/batalha-naval-cartesiano/game.js",
    "./jogos/batalha-naval-cartesiano/index.html",
    "./jogos/batalha-naval-cartesiano/style.css",
    "./jogos/bingo-porcentagem/index.html",
    "./jogos/casa-termica-calor/game.js",
    "./jogos/casa-termica-calor/index.html",
    "./jogos/casa-termica-calor/style.css",
    "./jogos/circuito-lanterna/game.js",
    "./jogos/circuito-lanterna/index.html",
    "./jogos/circuito-lanterna/style.css",
    "./jogos/colisoes-e-impulso/game.js",
    "./jogos/colisoes-e-impulso/index.html",
    "./jogos/colisoes-e-impulso/style.css",
    "./jogos/corrida-exponencial/game.js",
    "./jogos/corrida-exponencial/index.html",
    "./jogos/corrida-exponencial/style.css",
    "./jogos/corrida-fatoracao/index.html",
    "./jogos/densidade-e-misturas/game.js",
    "./jogos/densidade-e-misturas/index.html",
    "./jogos/densidade-e-misturas/style.css",
    "./jogos/elevador-numeros-inteiros/game.js",
    "./jogos/elevador-numeros-inteiros/index.html",
    "./jogos/elevador-numeros-inteiros/style.css",
    "./jogos/estudio-ondas-som/game.js",
    "./jogos/estudio-ondas-som/index.html",
    "./jogos/estudio-ondas-som/style.css",
    "./jogos/fabrica-plantas-baixas/game.js",
    "./jogos/fabrica-plantas-baixas/index.html",
    "./jogos/fabrica-plantas-baixas/style.css",
    "./jogos/grafico-logaritmo/index.html",
    "./jogos/jogo-mmc/index.html",
    "./jogos/laboratorio-parabola/game.js",
    "./jogos/laboratorio-parabola/index.html",
    "./jogos/laboratorio-parabola/style.css",
    "./jogos/lancamento-obliquo/index.html",
    "./jogos/leis-newton/index.html",
    "./jogos/log-existencia/index.html",
    "./jogos/memoria-fracoes/index.html",
    "./jogos/mercadinho-descontos/index.html",
    "./jogos/mira-laser-angulos/game.js",
    "./jogos/mira-laser-angulos/index.html",
    "./jogos/mira-laser-angulos/style.css",
    "./jogos/missao-notacao-cientifica/game.js",
    "./jogos/missao-notacao-cientifica/index.html",
    "./jogos/missao-notacao-cientifica/style.css",
    "./jogos/missao-pitagoras-tales/game.js",
    "./jogos/missao-pitagoras-tales/index.html",
    "./jogos/missao-pitagoras-tales/style.css",
    "./jogos/montador-circuitos/game.js",
    "./jogos/montador-circuitos/index.html",
    "./jogos/montador-circuitos/style.css",
    "./jogos/montanha-russa-energia/game.js",
    "./jogos/montanha-russa-energia/index.html",
    "./jogos/montanha-russa-energia/style.css",
    "./jogos/oficina-maquinas-simples/game.js",
    "./jogos/oficina-maquinas-simples/index.html",
    "./jogos/oficina-maquinas-simples/style.css",
    "./jogos/pista-graficos-mru-mruv/game.js",
    "./jogos/pista-graficos-mru-mruv/index.html",
    "./jogos/pista-graficos-mru-mruv/style.css",
    "./jogos/pratica-logaritmos/index.html",
    "./jogos/problemas-lancamento/index.html",
    "./jogos/problemas-newton/index.html",
    "./jogos/produtos-notaveis-areas/game.js",
    "./jogos/produtos-notaveis-areas/index.html",
    "./jogos/produtos-notaveis-areas/style.css",
    "./jogos/resgate-reta-numerica/game.js",
    "./jogos/resgate-reta-numerica/index.html",
    "./jogos/resgate-reta-numerica/style.css",
    "./jogos/simulador-conta-luz/game.js",
    "./jogos/simulador-conta-luz/index.html",
    "./jogos/simulador-conta-luz/style.css",
    "./jogos/sistemas-lineares-feira/game.js",
    "./jogos/sistemas-lineares-feira/index.html",
    "./jogos/sistemas-lineares-feira/style.css"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET") return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(req, { cache: "no-cache" })
            .then((response) => {
                if (response && response.status === 200 && response.type === "basic") {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
                }
                return response;
            })
            .catch(() =>
                caches.match(req, { ignoreSearch: true }).then((cached) => {
                    if (cached) return cached;
                    if (req.mode === "navigate") {
                        return caches.match("./index.html");
                    }
                })
            )
    );
});

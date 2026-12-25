/* =========================================================================
   HAlexandre · Calculadora estilo 12C — funcionamento offline
   Guarda uma cópia do app no aparelho. Abre na hora pela cópia guardada e,
   quando há internet, baixa a versão nova em segundo plano (vale na próxima
   abertura). Ao mudar a lista de arquivos, aumente o número da versão abaixo.
   ========================================================================= */
const CACHE = 'calc12c-v2.13.0';
const ARQUIVOS = [
    './',
    'index.html',
    'comum.html',
    'conversor.html',
    'manifest.webmanifest',
    'assets/js/calc12c.js',
    'assets/js/interface.js',
    'assets/js/treino.js',
    'assets/js/trocar.js',
    'assets/img/logo-marca.png',
    'assets/img/apple-touch-icon.png',
    'assets/img/favicon-64.png',
    'assets/img/icon-192.png',
    'assets/img/icon-512.png',
    'assets/img/icon-maskable-512.png'
];

// Instala: guarda todos os arquivos do app
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE)
            .then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' }))))
            .then(() => self.skipWaiting())
    );
});

// Ativa: apaga cópias de versões antigas
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('calc12c-') && n !== CACHE).map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

// Busca: responde pela cópia guardada e atualiza em segundo plano
self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

    e.respondWith(
        caches.open(CACHE).then(async (cache) => {
            // ignoreSearch: "index.html?x" usa a mesma cópia de "index.html"
            const guardada = await cache.match(req, { ignoreSearch: true });
            const daRede = fetch(req)
                .then((resp) => {
                    if (resp && resp.ok) cache.put(req, resp.clone());
                    return resp;
                })
                .catch(() => null);

            if (guardada) { e.waitUntil(daRede); return guardada; }
            const resp = await daRede;
            if (resp) return resp;
            // Sem internet e sem cópia daquele endereço: abre a calculadora
            if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
            return Response.error();
        })
    );
});

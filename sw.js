// Guarda o jogo no aparelho para abrir sem internet.
// Com internet, o index.html vem sempre do site: para atualizar o jogo, basta trocar o index.html.
// Só mude o número abaixo se trocar algum arquivo das pastas lib ou icones.
const PREFIXO='galinheiro-infernal-',GUARDA=PREFIXO+'1';
const ARQUIVOS=['./','manifest.webmanifest','lib/three.min.js','lib/pixelify-500.woff2','lib/pixelify-700.woff2','lib/numeros.woff2','icones/icone-192.png','icones/icone-512.png','icones/favicon-32.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(GUARDA).then(c=>c.addAll(ARQUIVOS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
// apaga só as versões antigas deste jogo; outros jogos do mesmo site ficam em paz
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith(PREFIXO)&&n!==GUARDA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
async function pagina(req){const c=await caches.open(GUARDA),rede=fetch(req.url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw r;c.put('./',r.clone());return r});rede.catch(()=>{});
 // internet lenta: depois de 4 segundos abre a cópia guardada
 const espera=new Promise((_,nao)=>setTimeout(nao,4000));
 try{return await Promise.race([rede,espera])}catch(_){return await c.match('./')||rede}}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
 if(q.mode==='navigate'){const p=q.url.slice(self.registration.scope.length).split(/[?#]/)[0];if(p===''||p==='index.html')e.respondWith(pagina(q));return}
 e.respondWith(caches.open(GUARDA).then(c=>c.match(q)).then(r=>r||fetch(q)))});

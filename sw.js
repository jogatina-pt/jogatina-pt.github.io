/* Jogatina: service worker simples. Vai sempre primeiro à rede (para ter a versão nova)
   e usa a cópia guardada quando não há internet. Não mexe em pedidos de outros sites (Firebase). */
const C="jogatina-v2";
const CORE=["./","fonts/bangers.woff2","fonts/figtree.woff2","fonts/bowlby-one.woff2","testa/"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})()));
/* o servidor às vezes responde "ocupado" (503, 429…): espera um bocadinho e pede outra vez */
const espera=t=>new Promise(r=>setTimeout(r,t)),ocupado=s=>s>=500||s===429||s===408;
async function pede(req,n=3){let r;for(let i=0;;i++){r=await fetch(req.clone());if(!ocupado(r.status)||i>=n)return r;await espera(350*2**i+Math.random()*300)}}
/* guarda a cópia nova e deita fora as versões antigas do mesmo ficheiro */
async function guarda(r,res){try{const c=await caches.open(C);await c.put(r,res);if(new URL(r.url).search)for(const k of await c.keys(r,{ignoreSearch:true}))if(k.url!==r.url)await c.delete(k)}catch(e){}}
/* modelos, texturas e sons dos jogos 3D: quase nunca mudam. Serve logo a cópia guardada e só confirma no servidor de 3 em 3 dias */
const FIXO=/\/(gamanco\/[a-z]|turbo\/m|fonts)\/.*\.(glb|fbx|hdr|webp|jpg|png|mp3|wav|ogg|woff2|json|bin)$/;
async function fixo(e,r){const m=await caches.match(r);if(m){const d=Date.parse(m.headers.get("date")||0);if(!(Date.now()-d<2592e5))e.waitUntil(fetch(r).then(q=>q.ok&&q.type==="basic"?guarda(r,q):0).catch(()=>{}));return m}
  try{const q=await pede(r);if(q.ok&&q.type==="basic"){e.waitUntil(guarda(r,q.clone()));return q}if(!ocupado(q.status))return q;return await caches.match(r,{ignoreSearch:true})||q}catch(x){return await caches.match(r,{ignoreSearch:true})||Response.error()}}
async function rede(e,r,u){
  /* páginas: pede sempre a versão nova ao servidor (sem usar a cópia do navegador), para as atualizações chegarem logo */
  const nav=r.mode==="navigate",req=nav?new Request(r.url,{cache:"no-cache",credentials:"same-origin"}):r;
  /* sem internet (ou servidor em baixo): primeiro a mesma versão do ficheiro; para código (.js) nunca serve uma versão diferente, que misturava jogos antigos com novos */
  const copia=async()=>await caches.match(r)||(/\.js$/.test(u.pathname)&&u.search?null:await caches.match(r,{ignoreSearch:true}))||(nav?await caches.match("./"):null);
  try{const res=await pede(req);if(res.ok&&res.type==="basic")e.waitUntil(guarda(r,res.clone()));if(ocupado(res.status))return await copia()||res;return res}catch(x){return await copia()||Response.error()}}
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.endsWith(".m4a"))return;
  e.respondWith(FIXO.test(u.pathname)&&!r.headers.has("range")?fixo(e,r):rede(e,r,u));
});

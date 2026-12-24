const NOMES=['Emília','Fernanda','Frank','Josemir','Leandra','Leandro','Rúbia','Théo'];
const CATEGORIAS=['Fígado de ferro','Patrocinador de mecânico','Boca de sacola','Garfo do ano','Sócio da Shopee','Tia do docinho','Rengo do ano','Estagiário do Léo Dias','Rei do drama','Desligado do ano','Miss simpatia','Tombo do ano','Topa tudo do ano','Turista de academia','Relógio suíço','Inimigo das minorias','O pioral do ZAP'];
const NOVAS=['Barraqueira(o) do ano','Melhor piadista','Contador(a) de histórias','Mais estiloso','Cri-cri do ano','Gambiarra do ano'];
const EMOJIS=['😂','👏','😱','🔥','❤️','🙄'];
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const PASSOS=[{n:1}];CATEGORIAS.forEach((c,i)=>PASSOS.push({n:2*i+2},{n:2*i+3}));NOVAS.forEach((c,i)=>PASSOS.push({cat:i}));PASSOS.push({aberta:true},{n:36});
const norma=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
const $=id=>document.getElementById(id);
const H=new URLSearchParams(location.hash.slice(1));
const de64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const para64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const enc=new TextEncoder(),dec=new TextDecoder();
let chave,sala;
async function prepara(){
  if(!H.get('k')||!H.get('p'))throw new Error('link incompleto');
  chave=await crypto.subtle.importKey('raw',de64(H.get('k')),'AES-GCM',false,['encrypt','decrypt']);
  sala='m2026/'+para64(await crypto.subtle.digest('SHA-256',enc.encode(H.get('p')))).slice(0,22);
}
async function fecha(o){const iv=crypto.getRandomValues(new Uint8Array(12));
  const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},chave,enc.encode(JSON.stringify(o))));
  const r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return para64(r)}
async function abre(u8){return crypto.subtle.decrypt({name:'AES-GCM',iv:u8.slice(0,12)},chave,u8.slice(12))}
const slides={};
function slide(n){return slides[n]||=fetch('s'+String(n).padStart(2,'0')+'.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})
  .then(b=>abre(new Uint8Array(b))).then(b=>URL.createObjectURL(new Blob([b],{type:'image/jpeg'}))).catch(e=>{delete slides[n];throw e})}
// Fala com dois servidores de mensagens ao mesmo tempo: se um cair, o outro segura
function liga(topicos,recebe,status){
  const cs=BROKERS.map(u=>{const c=mqtt.connect(u,{reconnectPeriod:2000,connectTimeout:8000});
    c.on('connect',()=>{c.subscribe(topicos.map(t=>sala+'/'+t));status(true,c)});
    c.on('close',()=>status(cs.some(x=>x.connected)));c.on('error',()=>{});
    c.on('message',async(t,m)=>{try{recebe(t.slice(sala.length+1),JSON.parse(dec.decode(await abre(de64(m.toString())))))}catch(e){}});
    return c});
  return async(t,o,retain=false)=>{const m=await fecha(o);for(const c of cs)if(c.connected)c.publish(sala+'/'+t,m,{qos:retain?1:0,retain})};
}
const curva={name:'ECDSA',namedCurve:'P-256'},alg={name:'ECDSA',hash:'SHA-256'};
function jwk(d){const[x,y]=H.get('p').split('.');return{kty:'EC',crv:'P-256',x,y,...(d?{d}:{})}}
function voa(e){const f=document.createElement('span');f.className='voa';f.textContent=e;f.style.left=5+Math.random()*85+'%';document.body.append(f);setTimeout(()=>f.remove(),4000)}

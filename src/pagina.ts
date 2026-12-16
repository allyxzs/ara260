// pagina.ts — UI preto/dourado: pauta musical desenhada com notas,
// cartões por naipe e agenda de ensaios.
export const PAGINA = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 260 · Música em Grupo</title>
<style>
:root{--bg:#0b0906;--dourado:#d4a017;--claro:#f5d67b;--texto:#f7ead0;--muted:#c9b48a}
*{box-sizing:border-box}body{margin:0;font-family:Georgia,'Times New Roman',serif;color:var(--texto);
background:radial-gradient(900px 500px at 80% -10%,#4a3503 0,transparent 60%),var(--bg);padding:28px}
header{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center}
h1{margin:0;font-size:34px}h1 span{color:var(--claro)}
.pilulas{display:flex;gap:8px;font-family:system-ui,sans-serif}
.pilulas a{color:var(--texto);text-decoration:none;padding:8px 16px;border:1px solid #7a5c10;
border-radius:999px;background:rgba(212,160,23,.08);backdrop-filter:blur(8px)}
.pilulas a.ativo{background:linear-gradient(90deg,var(--dourado),var(--claro));color:#241a02;font-weight:800}
.pauta{position:relative;height:150px;margin:24px 0;border-radius:24px;overflow:hidden;
background:linear-gradient(160deg,rgba(212,160,23,.16),rgba(212,160,23,.03));
border:1px solid #7a5c10}
.pauta svg{width:100%;height:100%}
.numeros{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px}
@media(max-width:900px){.numeros{grid-template-columns:1fr}.grade{grid-template-columns:1fr!important}}
.cartao{background:rgba(255,235,190,.05);border:1px solid #5c460c;border-radius:24px;padding:22px;
backdrop-filter:blur(10px);box-shadow:0 18px 40px rgba(0,0,0,.5)}
.numero b{font-size:46px;color:var(--claro);display:block;font-family:system-ui,sans-serif}
.numero small{color:var(--muted)}
.grade{display:grid;grid-template-columns:1.25fr 1fr;gap:20px}
.naipe{border-left:4px solid var(--dourado);padding:4px 0 4px 16px;margin-bottom:18px}
.naipe h3{margin:0 0 6px;color:var(--claro)}
.naipe ul{margin:0;padding-left:18px}.naipe small{color:var(--muted)}
.viavel{color:#a7e8a0;font-weight:700}.travada{color:#f0b35e;font-weight:700}
textarea{width:100%;min-height:130px;border-radius:14px;border:1px solid #7a5c10;
background:#141003;color:var(--texto);padding:12px;font-family:monospace}
button{background:linear-gradient(90deg,var(--dourado),var(--claro));color:#241a02;border:0;
border-radius:999px;padding:11px 22px;font-weight:800;cursor:pointer;font-family:system-ui,sans-serif}
pre{white-space:pre-wrap;color:var(--claro)}footer{color:var(--muted);margin-top:20px;font-size:13px}
</style></head><body>
<header><div><h1>ARA 260 · <span>Música em Grupo</span></h1>
<p id="grupo">Bandas, corais e ensaios coordenados.</p></div>
<nav class="pilulas"><a class="ativo" href="#naipes">Naipes</a><a href="#repertorio">Repertório</a>
<a href="#ensaios">Ensaios</a><a href="#planejar">Planejar</a></nav></header>
<div class="pauta" aria-label="Pauta musical desenhada com notas douradas">
<svg viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true">
<g stroke="#d4a017" stroke-width="2" opacity=".65">
<line x1="0" y1="35" x2="1200" y2="35"/><line x1="0" y1="55" x2="1200" y2="55"/>
<line x1="0" y1="75" x2="1200" y2="75"/><line x1="0" y1="95" x2="1200" y2="95"/>
<line x1="0" y1="115" x2="1200" y2="115"/></g>
<g fill="#f5d67b">
<ellipse cx="140" cy="95" rx="17" ry="12" transform="rotate(-18 140 95)"/>
<ellipse cx="320" cy="75" rx="17" ry="12" transform="rotate(-18 320 75)"/>
<ellipse cx="500" cy="55" rx="17" ry="12" transform="rotate(-18 500 55)"/>
<ellipse cx="680" cy="75" rx="17" ry="12" transform="rotate(-18 680 75)"/>
<ellipse cx="860" cy="45" rx="17" ry="12" transform="rotate(-18 860 45)"/>
<ellipse cx="1040" cy="65" rx="17" ry="12" transform="rotate(-18 1040 65)"/></g>
<g stroke="#f5d67b" stroke-width="4">
<line x1="156" y1="92" x2="156" y2="30"/><line x1="336" y1="72" x2="336" y2="10"/>
<line x1="516" y1="52" x2="516" y2="-8"/><line x1="696" y1="72" x2="696" y2="10"/>
<line x1="876" y1="42" x2="876" y2="-20"/><line x1="1056" y1="62" x2="1056" y2="0"/></g>
</svg></div>
<section class="numeros">
<div class="cartao numero"><b id="n-musicos">–</b><small>músicos no grupo</small></div>
<div class="cartao numero"><b id="n-presenca">–</b><small>presença média nos ensaios</small></div>
<div class="cartao numero"><b id="n-viaveis">–</b><small>músicas viáveis hoje</small></div>
</section>
<div class="grade">
<section class="cartao" id="naipes"><h2>Naipes</h2><div id="lista-naipes"></div>
<div id="alertas"></div></section>
<div>
<section class="cartao" id="repertorio"><h2>Repertório</h2><ul id="lista-repertorio"></ul>
<p><b>Foco sugerido:</b> <span id="foco"></span></p></section>
<section class="cartao" id="ensaios" style="margin-top:20px"><h2>Próximos ensaios</h2>
<ul id="lista-ensaios"></ul></section>
</div></div>
<section class="cartao" id="planejar" style="margin-top:20px"><h2>Planejar meu grupo (JSON)</h2>
<p>Cole o JSON do grupo (músicos, repertório, ensaios), como em <code>exemplo/banda.json</code>. Nada sai desta máquina.</p>
<textarea id="entrada" aria-label="JSON do grupo"></textarea>
<p><button id="botao">Planejar ensaios</button></p><pre id="saida"></pre></section>
<footer>ARA 260 · roda só em 127.0.0.1:2600 · grupo e repertório da demo são fictícios</footer>
<script>
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mostrar(r){
 document.getElementById('grupo').textContent=r.grupo;
 document.getElementById('n-musicos').textContent=r.total_musicos;
 document.getElementById('n-presenca').textContent=r.presenca_media+'%';
 document.getElementById('n-viaveis').textContent=
  r.repertorio.filter(m=>m.viavel).length+'/'+r.repertorio.length;
 document.getElementById('lista-naipes').innerHTML=r.por_naipe.map(n=>
  '<div class="naipe"><h3>'+esc(n.rotulo)+' · '+n.total+' · presença '+n.presenca_media+'%</h3><ul>'+
  n.musicos.map(m=>'<li>'+esc(m.nome)+' <small>'+esc(m.instrumento)+' · '+m.presenca+'%</small></li>').join('')+
  '</ul></div>').join('');
 document.getElementById('lista-repertorio').innerHTML=r.repertorio.map(m=>
  '<li>"'+esc(m.titulo)+'" (dificuldade '+m.dificuldade+'/5) — <span class="'+
  (m.viavel?'viavel':'travada')+'">'+(m.viavel?'viável':'falta '+m.naipes_faltando.join(', '))+'</span></li>').join('');
 document.getElementById('foco').textContent=r.foco_sugerido;
 document.getElementById('lista-ensaios').innerHTML=r.ensaios.map(e=>
  '<li>'+e.data+' '+e.hora+' — '+esc(e.local)+' ('+esc(e.foco)+')</li>').join('');
 document.getElementById('alertas').innerHTML=r.alertas.length?
  '<h3>Alertas</h3><ul>'+r.alertas.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>':'';
}
fetch('/api/demo').then(r=>r.json()).then(mostrar);
document.getElementById('botao').onclick=async()=>{
 const resp=await fetch('/api/planejar',{method:'POST',headers:{'Content-Type':'application/json'},
  body:document.getElementById('entrada').value});
 const d=await resp.json();
 document.getElementById('saida').textContent=d.erro?('Erro: '+d.erro):
  'Foco sugerido: '+d.foco_sugerido;
 if(!d.erro)mostrar(d);};
</script></body></html>
`;

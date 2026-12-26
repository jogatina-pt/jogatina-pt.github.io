/* Jogatina: tema de Natal.
   Liga-se sozinho de 1 de dezembro a 6 de janeiro (Dia de Reis). No menu há um botão 🎄 para o ligar ou desligar.
   Na página inicial: neve, luzes no topo, gorros nas mascotes e cores de Natal. Nos jogos: só um pouco de neve. */
(function(){
  "use strict";
  var KEY="jg-natal",d=new Date(),m=d.getMonth(),dia=d.getDate();
  var epoca=(m===11)||(m===0&&dia<=6);
  function pref(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function ligado(){var p=pref();return p==="on"||(p!=="off"&&epoca)}
  var hub=!!document.querySelector(".hero .mascot");
  var reduz=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root=document.documentElement,neve=null,luzes=null,gorros=[],fala=null,falaOrig="";

  /* ---------- estilos ---------- */
  var css=document.createElement("style");
  css.textContent=
    "html.natal.nhub{--accent:#d8322b;--accent-ink:#fff}"+
    "html.natal[data-pp-theme=\"light\"]{--bg:#f6efe4}"+
    "html.natal .brand h1 span{color:#d8322b}"+
    "html.natal .brand h1::after{content:\" 🎄\";font-size:.62em;vertical-align:.18em}"+
    "html.natal .bubble-say{border-color:#151515;background:#fff}"+
    "html.natal .hero .mascot{overflow:visible}"+
    /* mais cores de Natal: fundo verde, cartões em vermelho, verde, dourado e branco, riscas de bengala */
    "html.natal.nhub{--hub:#1f8a4c}"+
    "html.natal.nhub:not([data-pp-theme=\"light\"]){--hub:#2aa35e;--bg:#06190e}"+
    "html.natal.nhub .burst::before{background:repeating-conic-gradient(from 0deg at 50% 58%,rgba(255,255,255,.45) 0 7deg,transparent 7deg 18deg)}"+
    "html.natal.nhub .games .game:nth-of-type(4n+1){--gc:#ff8a80}"+
    "html.natal.nhub .games .game:nth-of-type(4n+2){--gc:#8fdc9a}"+
    "html.natal.nhub .games .game:nth-of-type(4n+3){--gc:#ffd76a}"+
    "html.natal.nhub .games .game:nth-of-type(4n+4){--gc:#fff3e6}"+
    "html.natal.nhub .games .game::before{content:\"\";position:absolute;left:0;right:0;top:0;height:7px;background:repeating-linear-gradient(-45deg,#d8322b 0 8px,#fff 8px 16px);border-bottom:2px solid #151515;z-index:2}"+
    "html.natal.nhub .games .game{padding-top:13px!important}"+
    "html.natal.nhub .sec{color:#fff;text-shadow:2px 2px 0 #151515;-webkit-text-stroke:1px #151515}"+
    "html.natal.nhub .recs .lbl{color:#fff;text-shadow:1px 1px 0 #151515}"+
    "html.natal.nhub #hubQ{border-color:#d8322b!important;box-shadow:3px 3px 0 #1f8a4c!important}"+
    "html.natal.nhub .bubble-say{background:#fff;box-shadow:3px 3px 0 #d8322b}"+
    "html.natal.nhub .tagline{color:#fff;text-shadow:1px 1px 0 #151515}"+
    "html.natal.nhub .games .foot,html.natal.nhub .games .foot *{color:#eaf6ee}"+
    "html.natal.nhub .brand h1{text-shadow:3px 3px 0 #1f8a4c}"+
    "html.natal .sec::after{content:\" ❄\";color:#8fc7ff;font-size:.8em}"+
    ".jg-luzes{position:fixed;left:0;right:0;top:0;height:30px;pointer-events:none;z-index:60}"+
    ".jg-luzes svg{width:100%;height:100%;display:block}"+
    ".jg-luzes .l{animation:jgpis 1.6s ease-in-out infinite}"+
    ".jg-luzes .l:nth-child(3n+1){animation-delay:.55s}.jg-luzes .l:nth-child(3n+2){animation-delay:1.1s}"+
    "@keyframes jgpis{0%,100%{opacity:1}50%{opacity:.35}}"+
    "html.natal body{padding-top:max(22px,env(safe-area-inset-top))}"+
    ".jg-neve{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998}"+
    "#jgNatalBtn.on{background:#1f8a4c;color:#fff;border-color:#151515}"+
    "@media (prefers-reduced-motion: reduce){.jg-luzes .l{animation:none}}";
  document.head.appendChild(css);

  /* ---------- neve ---------- */
  function ligarNeve(){
    if(neve||reduz)return;
    var c=document.createElement("canvas");c.className="jg-neve";c.setAttribute("aria-hidden","true");document.body.appendChild(c);
    var g=c.getContext("2d"),W=0,H=0,dpr=Math.min(2,window.devicePixelRatio||1),F=[],n=hub?46:22,vivo=true,ult=0;
    function tam(){W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)}
    tam();addEventListener("resize",tam);
    for(var i=0;i<n;i++)F.push({x:Math.random()*W,y:Math.random()*H,r:1.2+Math.random()*(hub?2.8:2),v:.35+Math.random()*.8,o:Math.random()*6.3,a:hub?.85:.55});
    function passo(t){
      if(!vivo)return;
      var dt=Math.min(50,t-(ult||t))/16.7;ult=t;g.clearRect(0,0,W,H);
      for(var i=0;i<F.length;i++){var f=F[i];f.y+=f.v*dt;f.o+=.02*dt;f.x+=Math.sin(f.o)*.35*dt;
        if(f.y>H+6){f.y=-6;f.x=Math.random()*W}
        g.globalAlpha=f.a;g.fillStyle="#fff";g.beginPath();g.arc(f.x,f.y,f.r,0,6.283);g.fill();
        g.globalAlpha=f.a*.5;g.strokeStyle="rgba(120,160,200,.6)";g.lineWidth=.8;g.stroke()}
      requestAnimationFrame(passo)}
    requestAnimationFrame(passo);
    neve={tirar:function(){vivo=false;c.remove()}};
  }

  /* ---------- luzes no topo (só no menu) ---------- */
  function ligarLuzes(){
    if(luzes)return;
    var cores=["#e53935","#fdd835","#43a047","#1e88e5","#fb8c00","#d81b60"],n=16,s='<svg viewBox="0 0 1000 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q31 22 62.5 4 T125 4 T187.5 4 T250 4 T312.5 4 T375 4 T437.5 4 T500 4 T562.5 4 T625 4 T687.5 4 T750 4 T812.5 4 T875 4 T937.5 4 T1000 4" fill="none" stroke="#2e4a2e" stroke-width="2.5" vector-effect="non-scaling-stroke"/><g>';
    for(var i=0;i<n;i++){var x=31.25+i*62.5;s+='<ellipse class="l" cx="'+x+'" cy="20" rx="5" ry="7.5" fill="'+cores[i%cores.length]+'" stroke="#151515" stroke-width="1.5" vector-effect="non-scaling-stroke"/>'}
    s+="</g></svg>";
    var el=document.createElement("div");el.className="jg-luzes";el.innerHTML=s;document.body.appendChild(el);
    luzes={tirar:function(){el.remove()}};
  }

  /* ---------- gorros nas mascotes ---------- */
  var GORRO='<path d="M-46 2Q-34-58 26-70Q52-72 62-44Q34-50 40 2Z" fill="#d8322b"/><path d="M-6-52Q12-62 30-62" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5"/><rect x="-54" y="-10" width="108" height="22" rx="11" fill="#fffdf8"/><circle cx="64" cy="-44" r="12" fill="#fffdf8"/>';
  function porGorros(){
    if(gorros.length)return;
    [[".mascot.girafa","translate(106 48) rotate(-6) scale(.78)"],[".mascot.macaco","translate(112 50) rotate(8) scale(-1 1) scale(1.02)"]].forEach(function(p){
      var sv=document.querySelector(p[0]);if(!sv)return;
      var gg=document.createElementNS("http://www.w3.org/2000/svg","g");
      gg.setAttribute("transform",p[1]);gg.setAttribute("stroke","#151515");gg.setAttribute("stroke-width","5");gg.setAttribute("stroke-linejoin","round");
      gg.innerHTML=GORRO;
      var dentro=sv.querySelector(":scope > g")||sv;dentro.appendChild(gg);gorros.push(gg)});
    fala=document.querySelector(".bubble-say");
    if(fala){falaOrig=fala.textContent;fala.textContent="Feliz Natal! Joga com a malta, cada um no seu telemóvel!"}
  }
  function tirarGorros(){gorros.forEach(function(g){g.remove()});gorros=[];if(fala){fala.textContent=falaOrig;fala=null}}

  /* ---------- ligar / desligar ---------- */
  function aplicar(on){
    root.classList.toggle("natal",on);root.classList.toggle("nhub",on&&hub);
    if(on){ligarNeve();if(hub){ligarLuzes();porGorros()}}
    else{if(neve){neve.tirar();neve=null}if(luzes){luzes.tirar();luzes=null}tirarGorros()}
    var b=document.getElementById("jgNatalBtn");if(b){b.classList.toggle("on",on);b.title=on?"Desligar o tema de Natal":"Ligar o tema de Natal";b.setAttribute("aria-pressed",String(on))}
  }
  function arrancar(){
    if(hub){
      var tools=document.querySelector("header.top .tools");
      if(tools&&!document.getElementById("jgNatalBtn")){
        var b=document.createElement("button");b.type="button";b.id="jgNatalBtn";b.className="btn ghost sm ico";b.textContent="🎄";
        b.addEventListener("click",function(){var on=!root.classList.contains("natal");try{localStorage.setItem(KEY,on?"on":"off")}catch(e){}aplicar(on)});
        tools.insertBefore(b,tools.firstChild);
      }
    }
    aplicar(ligado());
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arrancar);else arrancar();
})();

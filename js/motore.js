/* =====================================================================
   MISSIONE ESTERO: MOTORE
   Schermate, Bussola in pixel art, cronologia per "Indietro".
   I testi stanno in js/dati.js, i calcoli in js/calcolo.js.
   Privacy: le risposte restano solo in memoria (variabile S). Niente
   server, analytics, cookie o localStorage: se ricarichi, si ricomincia.
   ===================================================================== */
"use strict";
let S;
const $ = id => document.getElementById(id);
const root = document.documentElement;
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ITEMS = SCENE.flatMap(s => s.ordine);
const TOTALE = ITEMS.length;

function freshState(){ return { screen:"intro", scena:0, coda:[], answers:{}, prove:{}, ordine:{}, current:null, prefill:null, riconosci:null, scelto:null, percorso:null, confermato:false, mese:1, meseDir:12, ricordo:null, hist:[] }; }
function shuffle(a){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function esc(t){ return String(t).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c])); }
const pick = a => a[Math.floor(Math.random() * a.length)];
const domanda = id => DOMANDE.find(d => d.id === id);
const prova = id => PROVE.find(p => p.id === id);
const poloNome = (asse, polo) => ASSI[asse].poli[polo];

/* ---- Bussola, in pixel art ---- */
function px(x,y,w,h,c){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="px-${c}"/>`; }
/* Bussola: una bussola tonda con quadrante, ago rosso sulla testa e sciarpa da viaggio.
   Espressioni: idle, happy, cheer, wave, think, wow, proud, worried, sad, angry, scared, doubt, sleepy */
function bussolaBody(expr = "idle"){
  // ago della bussola sulla testa
  let s = `<g class="needle">${px(7.8,-2,0.4,0.6,"nr") + px(7.55,-1.5,0.9,1.4,"nr") + px(7.55,-0.1,0.9,0.5,"nw")}</g>` + px(7.3,0.2,1.4,0.8,"g");
  // cassa tonda
  s += px(5,0.8,6,1,"c") + px(3.5,1.6,9,1,"c") + px(2.2,2.5,11.6,6.8,"c") + px(3.5,9.2,9,1,"c") + px(5,10.1,6,0.8,"cd");
  s += px(12.8,3,1,5.8,"cd") + px(11.6,9.2,0.9,1,"cd") + px(3.2,3,0.8,1.8,"cl") + px(4.4,1.8,1.6,0.6,"cl");
  // anello dorato e quadrante
  s += px(5.2,1.3,5.6,1.2,"g") + px(3.6,2.2,8.8,6.4,"g") + px(5.2,8.4,5.6,1,"g");
  s += px(5.6,1.8,4.8,0.9,"f") + px(4,2.6,8,5.7,"f") + px(5.6,8.2,4.8,0.7,"f");
  s += px(7.7,1.95,0.6,0.55,"tk") + px(7.7,8.3,0.6,0.5,"tk");
  // sciarpa da viaggio
  s += px(3.4,9.1,9.2,1.3,"s") + px(9.8,8.8,1.7,1.9,"sd") + px(10.5,10.6,1.2,1.6,"s") + px(11,12,1.1,0.6,"sd");
  // gambe e scarponcini
  s += px(5,10.8,1.4,1.1,"cd") + px(9.6,10.8,1.4,1.1,"cd") + px(4.6,11.8,2.1,0.8,"bt") + px(9.3,11.8,2.1,0.8,"bt");
  // braccia (guanti bianchi)
  const armL = { down: px(1.2,5.6,1,2.6,"cd") + px(0.9,8.1,1.4,1,"w"), up: px(1.2,4,1,2,"cd") + px(0.4,2.4,1,1.8,"cd") + px(0.1,1.4,1.4,1.1,"w"),
                 chin: px(2.2,6.4,1,1.6,"cd") + px(3.2,6.2,1.2,1,"w") };
  const armR = { down: px(13.8,5.6,1,2.6,"cd") + px(13.7,8.1,1.4,1,"w"), up: px(13.8,4,1,2,"cd") + px(14.6,2.4,1,1.8,"cd") + px(14.5,1.4,1.4,1.1,"w"),
                 chin: px(12.8,6.4,1,1.6,"cd") + px(11.6,6.2,1.2,1,"w") };
  const L = (expr === "cheer" || expr === "scared") ? "up" : expr === "worried" ? "chin" : "down";
  const R = (expr === "cheer" || expr === "wave" || expr === "proud" || expr === "scared") ? "up" : (expr === "think" || expr === "worried") ? "chin" : "down";
  s += armL[L] + armR[R];
  // occhi
  const EX = [5.2, 9.4];
  if (["happy","cheer","wave","proud"].includes(expr)){
    EX.forEach(x => s += px(x-0.1,4.4,0.6,0.6,"e") + px(x+0.4,3.8,0.6,0.6,"e") + px(x+0.9,4.4,0.6,0.6,"e"));
  } else if (expr === "sleepy"){
    EX.forEach(x => s += px(x-0.1,4.4,1.6,0.5,"e"));
  } else {
    const dx = expr === "think" ? 0.4 : 0;
    const dy = expr === "think" ? -0.3 : expr === "sad" ? 0.3 : expr === "angry" ? 0.4 : 0;
    const big = (expr === "wow" || expr === "scared") ? 0.4 : 0;
    const h = expr === "angry" ? 1.3 : 1.8 + big;
    let e = "";
    EX.forEach(x => e += px(x+dx-big/2,3.6+dy-big/2,1.4+big,h,"e") + px(x+dx+0.2-big/2,3.85+dy-big/2,0.5,0.5,"w"));
    s += `<g class="eyes">${e}</g>`;
  }
  // sopracciglia
  if (expr === "worried" || expr === "sad") s += px(5.1,3.2,0.8,0.4,"e") + px(5.9,2.8,0.8,0.4,"e") + px(9.3,2.8,0.8,0.4,"e") + px(10.1,3.2,0.8,0.4,"e");
  else if (expr === "angry") s += px(5.1,2.8,0.8,0.4,"e") + px(5.9,3.2,0.8,0.4,"e") + px(9.3,3.2,0.8,0.4,"e") + px(10.1,2.8,0.8,0.4,"e");
  else if (expr === "doubt") s += px(5.1,3,1.6,0.4,"e") + px(9.3,2.6,1.6,0.4,"e");
  else if (expr === "scared") s += px(5,2.7,1.8,0.4,"e") + px(9.2,2.7,1.8,0.4,"e");
  // guance
  s += px(4.2,5.8,1,0.6,"p") + px(10.8,5.8,1,0.6,"p");
  if (expr === "angry") s += px(4.2,5.8,1,0.6,"a") + px(10.8,5.8,1,0.6,"a");
  if (expr === "sad") s += px(5.6,5.6,0.5,1,"t");
  // bocca
  if (expr === "wow") s += px(7.4,6.1,1.2,1.1,"e");
  else if (expr === "scared") s += px(7.5,6.2,1,0.9,"e");
  else if (expr === "think" || expr === "doubt") s += px(7.3,6.5,1.6,0.45,"e");
  else if (expr === "angry") s += px(6.9,6.5,2.2,0.5,"e");
  else if (expr === "sad") s += px(6.8,6.8,0.6,0.5,"e") + px(7.4,6.3,1.2,0.5,"e") + px(8.6,6.8,0.6,0.5,"e");
  else if (expr === "worried") s += px(6.8,6.5,0.6,0.45,"e") + px(7.4,6.2,0.6,0.45,"e") + px(8,6.5,0.6,0.45,"e") + px(8.6,6.2,0.6,0.45,"e");
  else if (expr === "proud") s += px(6.8,6,2.4,0.6,"e") + px(7.3,6.6,1.4,0.5,"r");
  else if (expr === "sleepy") s += px(7.6,6.4,0.8,0.6,"e");
  else s += px(6.8,6.1,0.6,0.5,"e") + px(7.4,6.6,1.2,0.5,"e") + px(8.6,6.1,0.6,0.5,"e");
  return s;
}

/* Oggetti accanto a Bussola ed effetti sopra la testa. js/trivia-3d.js li riconosce per nome: tenere gli stessi nomi. */
function rr(x,y,w,h,c,cls = ""){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="c-${c} ${cls}"/>`; }
const PROPS = {
  none: () => "",
  pc: () => rr(34,12,10,7,"dk") + rr(35,13,8,5,"cy") + rr(36,14,4,0.8,"dk") + rr(36,15.5,3,0.8,"dk") + rr(39.6,15.5,0.8,0.8,"wh","fx-blink") + rr(38,19,2,1.5,"gr") + rr(36.5,20.5,5,1.2,"gr"),
  ai: () => rr(38.5,10,1,2,"gr") + rr(38,9,2,1,"rd","fx-blink") + rr(35,12,8,7,"gr") + rr(36,13,6,4,"dk") + rr(37,14,1.2,1.2,"cy","fx-twinkle") + rr(39.8,14,1.2,1.2,"cy","fx-twinkle") + rr(37.5,16,3,0.6,"cy") + rr(36.5,19,5,2.5,"gr"),
  soldi: () => rr(34,17,8,4,"gn") + rr(35,18,6,2,"gn2") + rr(37.5,18.4,1,1.2,"gn") + `<g class="fx-rise d2">${rr(42,15,3,1,"gd")}</g>` + rr(42,18,3,1,"gd") + rr(42,19.2,3,1,"gd2") + rr(42,20.4,3,1,"gd"),
  chat: () => `<g class="fx-pop">${rr(34,9,8,4,"wh") + rr(35,13,1,1,"wh") + rr(35.5,10.5,1,1,"dk") + rr(37.5,10.5,1,1,"dk") + rr(39.5,10.5,1,1,"dk")}</g>` + `<g class="fx-pop d2">${rr(37,15,8,4,"cy") + rr(43,19,1,1,"cy") + rr(38.5,16.5,5,1,"dk")}</g>`,
  trofeo: () => rr(36,12,6,4,"gd") + rr(35,12.5,1,2,"gd") + rr(42,12.5,1,2,"gd") + rr(37,12.5,1,2,"wh","fx-twinkle") + rr(38.5,16,1,2,"gd") + rr(37,18,4,1.5,"gd2") + rr(36.5,19.5,5,1.5,"dk"),
  libro: () => rr(34,16,5,4,"wh") + rr(39,16,5,4,"wh2") + rr(38.8,16,0.4,4,"dk") + rr(35,17,3,0.5,"gr") + rr(35,18.2,3,0.5,"gr") + rr(40,17,3,0.5,"gr") + rr(40,18.2,2,0.5,"gr") + rr(33.5,20,11,1,"rd"),
  orologio: () => rr(36,11,6,8,"wh") + rr(35,12,8,6,"wh") + rr(38.7,12.3,0.6,2.9,"dk") + `<g class="fx-spin">${rr(38.7,14.9,2.6,0.6,"dk")}</g>` + rr(38.6,14.8,0.8,0.8,"rd") + rr(37.5,19,3,2,"gr"),
  valigia: () => rr(37,13.5,3,1.5,"dk") + rr(34,15,9,6,"br") + rr(36,15,0.8,6,"dk") + rr(40.2,15,0.8,6,"dk"),
  scudo: () => rr(35,11,8,6,"cy") + rr(36,17,6,2,"cy") + rr(37.5,19,3,1.5,"cy") + rr(38.5,12.5,1,5,"wh") + rr(37,14,4,1,"wh"),
  carte: () => [20.6,19,17.4,15.8,14.2].map((y,i) => rr(34 + (i % 2) * 0.6, y, 9, 1.3, i % 2 ? "wh2" : "wh")).join("") + `<g class="fx-fallin">${rr(34.3,12.6,9,1.3,"wh")}</g>`,
  piatti: t => rr(38.5,10,1,11,"gr") + rr(36,20.5,6,1.5,"gr") +
    `<g class="beam" style="--t:${t || 0}deg">${rr(33,9.5,12,1,"gd") + rr(33.8,10.5,0.4,4,"gr") + rr(43.8,10.5,0.4,4,"gr") + rr(32.5,14.5,3,1,"gd2") + rr(42.5,14.5,3,1,"gd2")}</g>`
};
function heart(x,y,cls){ return `<g class="${cls}">${rr(x,y,1,1,"rd") + rr(x+2,y,1,1,"rd") + rr(x,y+1,3,1,"rd") + rr(x+1,y+2,1,1,"rd")}</g>`; }
function star(x,y,cls){ return `<g class="${cls}">${rr(x,y-1,1,3,"gd") + rr(x-1,y,3,1,"gd")}</g>`; }
function zed(x,y,cls){ return `<g class="${cls}">${rr(x,y,3,0.7,"wh") + rr(x+1.5,y+0.7,0.8,0.8,"wh") + rr(x+0.7,y+1.4,0.8,0.8,"wh") + rr(x,y+2.1,3,0.7,"wh")}</g>`; }
const FX = {
  lampadina: () => `<g class="fx-blink">${rr(22.5,1.5,4,2,"gd") + rr(23,1,3,3,"gd") + rr(21,0,1,1,"gd") + rr(27,0,1,1,"gd") + rr(20.5,2.5,1,0.6,"gd") + rr(27.5,2.5,1,0.6,"gd")}</g>` + rr(23.5,4,2,1,"gr"),
  sudore: () => `<g class="fx-fall">${rr(31,10,1,1.4,"bl")}</g><g class="fx-fall d2">${rr(30.6,12.5,0.8,1.2,"bl")}</g><g class="fx-fall d1">${rr(16.4,11,1,1.4,"bl")}</g>`,
  cuori: () => heart(18,6,"fx-rise") + heart(26,5,"fx-rise d2") + heart(30,8,"fx-rise d1"),
  nuvola: () => `<g class="fx-shake">${rr(19,2,10,3,"gy") + rr(20,1,4,1,"gy") + rr(24,0.5,4,1.5,"gy")}</g><g class="fx-fall">${rr(21,5.5,0.5,1.2,"bl")}</g><g class="fx-fall d1">${rr(24,6,0.5,1.2,"bl")}</g><g class="fx-fall d2">${rr(27,5.5,0.5,1.2,"bl")}</g>`,
  stelle: () => star(18,5,"fx-twinkle") + star(31,3,"fx-twinkle d1") + star(29,9,"fx-twinkle d2"),
  fulmine: () => `<g class="fx-pulse">${rr(29,8,1,3,"rd") + rr(28,9,3,1,"rd")}</g><g class="fx-blink">${rr(19,1,2,1,"gd") + rr(18.5,2,2,1,"gd") + rr(19.5,3,2,1,"gd") + rr(19,4,1.5,1,"gd")}</g>`,
  domanda: () => `<g class="fx-blink">${rr(23,0,3,1,"wh") + rr(26,1,1,2,"wh") + rr(24,3,2,1,"wh") + rr(24,4,1,1,"wh") + rr(24,6,1,1,"wh")}</g>`,
  esclama: () => `<g class="fx-shake">${rr(24,0,1.4,5,"rd") + rr(24,6,1.4,1.4,"rd")}</g>`,
  zzz: () => zed(26,5,"fx-rise") + zed(29,2,"fx-rise d2")
};
const MOVE = { proud:"a-bounce", cheer:"a-bounce", happy:"a-bounce", worried:"a-shake", scared:"a-shake", angry:"a-stomp", sad:"a-droop", think:"a-tilt", doubt:"a-tilt", sleepy:"a-droop", idle:"a-bob", wow:"a-bob", wave:"a-bob" };

/* Una sola Bussola in pagina: espressione, oggetto accanto, effetti, fumetto. js/trivia-3d.js legge da qui lo stato. */
let walkTimer, curSide = "left", walking = false;
function replay(el, cls){ el.classList.remove("hop","spin"); void el.getBoundingClientRect(); el.classList.add(cls); }
function bussola(text, expr = "idle", o = {}){
  const side = o.side || curSide, moved = side !== curSide; curSide = side;
  $("walker").style.transform = `translateX(${side === "left" ? -8 : 20}px)`;
  $("propG").setAttribute("transform", `translate(${side === "left" ? 0 : -26} 0)`);
  $("propG").innerHTML = (PROPS[o.p] || PROPS.none)(o.tilt);
  $("fxG").innerHTML = [].concat(o.f || []).map(f => FX[f] ? FX[f]() : "").join("");
  const mood = $("moodG"), cls = MOVE[expr] || "a-bob";
  mood.innerHTML = bussolaBody(expr);
  if (moved && !REDUCE){
    walking = true; mood.setAttribute("class", "a-walk");
    clearTimeout(walkTimer); walkTimer = setTimeout(() => { walking = false; $("moodG").setAttribute("class", MOVE[$("moodG").dataset.expr] || "a-bob"); }, 950);
  } else if (!walking) mood.setAttribute("class", cls);
  mood.dataset.expr = expr;
  if (o.hop && !REDUCE && !moved) replay($("hopG"), "hop");
  const b = $("bubble");
  b.textContent = text; b.classList.toggle("tail-right", side === "right");
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
}
let sideFlip = false;
const nextSide = () => (sideFlip = !sideFlip) ? "right" : "left";
const calma = () => !!root.dataset.calma;   // prova con l'AI non ancora confermata: Bussola resta neutra
function tocca(){
  if (calma()) return bussola(FRASI.provaTocco, "idle", {});
  if (!REDUCE) replay($("hopG"), "spin");
  bussola(pick(FRASI.solletico), "wave", { f:"stelle" });
}
// un piccolo saltello ogni tanto, quando Bussola è ferma (mai durante una prova)
setInterval(() => { if (!REDUCE && !walking && !calma() && S && S.screen !== "method") replay($("hopG"), "hop"); }, 7000);
// un minuto senza toccare nulla: Bussola si addormenta (mai durante una prova)
let idleT, asleep = false;
function armIdle(){
  clearTimeout(idleT);
  if (asleep){ asleep = false; bussola("Eccomi! Dove eravamo?", "wow", { hop:true }); }
  idleT = setTimeout(() => {
    if (!S || calma() || ["method","calc"].includes(S.screen)) return;
    asleep = true; bussola(FRASI.sonno, "sleepy", { f:"zzz" });
  }, 60000);
}
["pointerdown","keydown"].forEach(ev => addEventListener(ev, armIdle, { capture:true }));

/* ---- Il porto al tramonto, in pixel art: sfondo di tutta la pagina ---- */
function oo(x,y,w,h,c,cls = ""){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="s-${c} ${cls}"/>`; }
function portoSVG(){
  // cielo a bande
  let s = [["sk1",0,12],["sk2",12,10],["sk3",22,10],["sk4",32,9],["sk5",41,6],["sk6",47,6]].map(([c,y,h]) => oo(0,y,160,h,c)).join("");
  [[8,4],[26,8],[44,3],[70,6],[92,2],[140,5],[154,9],[118,3]].forEach(([x,y],i) => s += oo(x,y,0.7,0.7,"st",`tw d${i % 3}`));
  // sole che tramonta, nuvole, gabbiani, aereo
  s += oo(101,37,20,16,"sunh") + oo(106,40,10,1,"sun") + oo(104,41,14,2,"sun") + oo(103,43,16,9,"sun");
  s += `<g class="drift">${oo(18,18,20,1.4,"cl") + oo(23,16.8,9,1.2,"cl") + oo(124,24,24,1.4,"cl") + oo(130,22.8,10,1.2,"cl")}</g>`;
  s += `<g class="drift slow">${oo(60,28,16,1.2,"cl2") + oo(84,14,12,1,"cl2")}</g>`;
  const gull = (x,y) => oo(x,y,1.2,0.5,"gull") + oo(x+1.1,y+0.5,0.8,0.5,"gull") + oo(x+1.8,y,1.2,0.5,"gull");
  s += `<g class="gulls">${gull(40,26) + gull(47,23) + gull(96,30)}</g>`;
  s += `<g class="plane">${oo(0,0,7,1.3,"plane") + oo(2.5,-1.6,1.6,4.5,"plane") + oo(0,-1,1,1.2,"plane") + oo(-14,0.4,13,0.4,"trail")}</g>`;
  // costa lontana con la città
  s += oo(0,46,44,6,"hl") + oo(6,43.5,22,3,"hl") + oo(128,45,32,7,"hl");
  [[132,40,4,6],[137,37,3,9],[141,41,5,5],[147,38,3,8],[151,42,4,4]].forEach(([x,y,w,h]) => { s += oo(x,y,w,h,"hl2"); for (let yy = y + 1; yy < y + h - 0.5; yy += 2) s += oo(x + 1,yy,0.6,0.6,"lit","tw d1"); });
  // mare con il riflesso del sole
  s += oo(0,52,160,22,"sea") + oo(0,58,160,7,"sea2") + oo(0,65,160,9,"sea3");
  s += `<g class="tw">${oo(106,53,10,0.8,"ref") + oo(104,55.5,14,0.8,"ref") + oo(107,58,8,0.8,"ref") + oo(105,61,12,0.8,"ref")}</g>`;
  [[30,55],[52,63],[88,57],[124,67],[70,70],[12,60],[146,62]].forEach(([x,y],i) => s += oo(x,y,3,0.6,"wv",`tw d${i % 3}`));
  // faro sullo scoglio, con il fascio di luce
  s += `<g class="beam">${oo(20,33.6,34,2.2,"beam") + oo(20,34.2,52,1,"beam")}</g>`;
  s += oo(3,66,26,8,"rock") + oo(7,62.5,18,3.5,"rock") + oo(5,64,4,2,"rock2") + oo(20,63,5,2,"rock2");
  s += oo(12,40,8,4,"lhw") + oo(12,44,8,4,"lhr") + oo(11.5,48,9,5,"lhw") + oo(11,53,10,5,"lhr") + oo(10.5,58,11,4.5,"lhw");
  s += oo(10.5,38.5,11,1.5,"dk") + oo(13,33,6,5.5,"lamp","glow") + oo(12.5,31.5,7,1.5,"lhr") + oo(14.5,30,3,1.5,"lhr") + oo(15.5,48.5,1.6,2.5,"dk");
  // nave portacontainer
  const K = ["k1","k2","k3","k4","k2","k1","k4","k3"];
  let ship = oo(58,38,4,5,"hull") + oo(66,41,9,15,"brw") + oo(67,43,7,1.5,"win") + oo(67,46,7,1.5,"win") + oo(65,40,11,1.2,"dk");
  for (let i = 0; i < 6; i++) ship += oo(76 + i * 6.2,51,6,4.6,K[i]) + oo(76 + i * 6.2,51,0.5,4.6,"kd");
  for (let i = 0; i < 4; i++) ship += oo(79 + i * 6.2,46.4,6,4.6,K[i + 3]) + oo(79 + i * 6.2,46.4,0.5,4.6,"kd");
  ship += oo(56,55.6,60,5,"hull") + oo(114,53.6,5,7,"hull") + oo(58,60.6,54,1.8,"hull2") + oo(56,55.6,63,1,"hullw");
  s += `<g class="smoke">${oo(59,33,3,2,"smk") + oo(57,29,4,2.5,"smk")}</g><g class="ship">${ship}</g>`;
  // banchina con le gru
  s += oo(120,57,40,17,"quay") + oo(120,57,40,1.2,"quay2");
  s += oo(128,30,2,27,"crane") + oo(141,30,2,27,"crane") + oo(116,28,36,2.5,"crane") + oo(132,30.5,6,3.5,"crane2") + oo(148,24,1.6,4,"crane");
  s += `<g class="sway">${oo(121.6,30.5,0.5,13,"dk") + oo(118.8,43.5,6,4.4,"k3") + oo(118.8,43.5,0.5,4.4,"kd")}</g>`;
  s += oo(146,49,10,4,"k1") + oo(146,45,10,4,"k4") + oo(134,53,10,4,"k2") + oo(150,41,6,4,"k3");
  // molo in primo piano
  s += oo(0,74,160,16,"dock");
  [78,82.5,87].forEach(y => s += oo(0,y,160,0.6,"dock2"));
  for (let x = 4; x < 160; x += 18) s += oo(x,74.6,0.6,3.4,"dock2") + oo(x + 9,79,0.6,3.5,"dock2");
  [6,40,74,108,142].forEach(x => s += oo(x,70,3.4,5,"post") + oo(x - 0.3,69.4,4,1,"post2"));
  s += oo(97,71.5,4,3,"dk") + oo(96.4,71,5.2,1,"dk");
  s += oo(128,66,11,8,"crate") + oo(128,66,11,1,"crate2") + oo(128,69.6,11,0.8,"crate2") + oo(133.1,66,0.8,8,"crate2");
  s += oo(140,70,7,4,"crate") + oo(140,70,7,0.8,"crate2");
  s += oo(34,68.5,11,6,"suit") + oo(34,70.5,11,0.8,"suit2") + oo(37.5,67,4,1.5,"suit2") + oo(36,69,1,5,"suit2") + oo(42,69,1,5,"suit2");
  return `<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMax slice">${s}</svg>`;
}
$("office").innerHTML = portoSVG();
(() => {
  const mq = matchMedia("(orientation: portrait)");
  const fit = () => $("office").querySelector("svg").setAttribute("preserveAspectRatio", mq.matches ? "xMinYMax slice" : "xMidYMax slice");
  fit();
  mq.addEventListener ? mq.addEventListener("change", fit) : mq.addListener(fit);
})();

/* ---- Avanzamento e cronologia ---- */
const fatte = () => Object.keys(S.answers).length + Object.keys(S.prove).length;
function renderTop(){
  $("bar").style.width = (fatte() / TOTALE * 100) + "%";
  $("count").textContent = `${fatte()}/${TOTALE}`;
}
/* Ogni schermata entra nella cronologia con lo stato di quel momento (prima della risposta).
   "Indietro" ripristina quello stato: le risposte date dopo non contano più, e la risposta che avevi
   dato alla schermata a cui torni resta selezionata, pronta da confermare o cambiare. */
let advT, calcT;
function snap(){ const { hist, ...rest } = S; return JSON.parse(JSON.stringify(rest)); }
function goBack(){
  if (S.screen === "direzione") return leaveMethod();   // dalla vista direzione si torna al risultato
  if (S.hist.length < 2) return;
  clearTimeout(advT); clearTimeout(calcT);
  const lasciato = S;
  S.hist.pop();
  S = Object.assign(JSON.parse(JSON.stringify(S.hist[S.hist.length - 1])), { hist:lasciato.hist });
  const id = S.current;
  S.prefill = (S.screen === "stile" && lasciato.answers[id]) || (S.screen === "prova" && lasciato.prove[id]) || null;
  // le scelte fatte sul risultato (profilo, conferma, percorso, mesi) seguono chi torna indietro e poi di nuovo avanti
  const ricordo = lasciato.screen === "result" ? Object.assign(Object.fromEntries(SCELTE_RISULTATO.map(k => [k, lasciato[k]])), { codice: calcolaStile(lasciato.answers).codice }) : lasciato.ricordo;
  S.ricordo = ricordo || null;
  resume();
}
const SCELTE_RISULTATO = ["riconosci", "scelto", "percorso", "confermato", "mese", "meseDir"];
/* Al ritorno sul risultato: se il profilo calcolato è cambiato, un «Sì» non vale più per il nuovo profilo. */
function ripristinaScelte(){
  const r = S.ricordo; S.ricordo = null; if (!r) return;
  const stesso = r.codice === calcolaStile(S.answers).codice;
  SCELTE_RISULTATO.forEach(k => { if (stesso || !["riconosci", "confermato"].includes(k) || r.riconosci !== "Sì") S[k] = r[k]; });
  if (S.scelto === calcolaStile(S.answers).codice) S.scelto = null;   // la scelta coincide con il nuovo profilo calcolato
}
const NO_HIST = ["method", "calc", "direzione"];
function show(html, cls = "", raw = false){
  if (!NO_HIST.includes(S.screen)){
    const cur = snap(), top = S.hist[S.hist.length - 1];
    if (!(top && top.screen === cur.screen && top.current === cur.current && top.scena === cur.scena)) S.hist.push(cur);
  }
  delete root.dataset.calma;
  $("backNav").hidden = S.screen !== "direzione" && (NO_HIST.includes(S.screen) || S.hist.length < 2);
  $("app").classList.toggle("wide", ["method", "result", "direzione"].includes(S.screen));
  $("progressRow").hidden = S.screen === "method" || S.screen === "direzione";
  $("howBtn").textContent = S.screen === "method" ? "Torna al gioco" : "Come funziona";
  $("screen").innerHTML = raw ? `<div class="stack enter ${cls}">${html}</div>` : `<section class="card enter ${cls}">${html}</section>`;
  $("screen").scrollTop = 0;
  renderTop();
}

/* ---- Intro ---- */
function intro(){
  S.screen = "intro";
  bussola("Ciao! Sono Bussola, l'assistente AI che lavora con te in questa missione.", "wave", { side:"left" });
  show(`<span class="eyebrow">Circa 12 minuti · 5 scene · ${TOTALE} sfide</span>
    <h1>Missione estero</h1>
    <p class="muted">Sei un consulente. Con Bussola, la tua assistente AI, aiuti ${CLIENTE.nome} a entrare in un mercato estero. Lungo la strada scegli come lavorare e giudichi le risposte dell'assistente.</p>
    <ul class="list">
      <li>Nelle domande sul tuo stile non ci sono risposte giuste: due modi di lavorare, con pari dignità.</li>
      <li>Nelle prove con l'AI decidi se useresti la risposta con il cliente, e quanto ne sei certo.</li>
      <li>Alla fine ricevi due esiti separati: il tuo stile e come giudichi l'AI.</li>
      <li>Partecipazione volontaria. Le risposte restano solo in questa pagina: nessun server, nessun cookie. Se ricarichi, si ricomincia.</li>
    </ul>
    <p class="demo-note">Demo didattica, casi e dati inventati.</p>
    <button class="btn" id="go">Inizia la missione</button>
    <button class="link" id="demo">Demo: salta alla fine con risposte casuali</button>`);
  $("go").onclick = () => startScene(0);
  $("demo").onclick = demoFill;
}

/* ---- Scene ---- */
function startScene(i){
  S.screen = "scena"; S.scena = i; S.current = null;
  S.coda = SCENE[i].ordine.slice();
  const sc = SCENE[i];
  bussola(sc.bussola, i === 0 ? "wow" : "happy", { side: i % 2 ? "right" : "left", hop:true });
  show(`<div class="chapter-big">${i + 1}</div>
    <span class="chapter-num">Scena ${i + 1} di ${SCENE.length}</span>
    <h2>${esc(sc.titolo)}</h2>
    <p>${esc(sc.testo)}</p>
    <button class="btn" id="next">Continua</button>`);
  $("next").onclick = nextItem;
}
function nextItem(){
  while (S.coda.length){
    const id = S.coda.shift();
    if (domanda(id)) return stile(domanda(id));
    if (prova(id)) return provaAI(prova(id));
  }
  return S.scena + 1 < SCENE.length ? startScene(S.scena + 1) : calc();
}
const testaScena = tag => `<div class="qhead"><span class="eyebrow">Scena ${S.scena + 1} · ${esc(SCENE[S.scena].titolo)}</span>${tag}</div>`;

/* ---- Domanda di stile: due opzioni, ordine casuale, nessuna etichetta dell'asse ---- */
function stile(q){
  S.screen = "stile"; S.current = q.id;
  if (!S.ordine[q.id]) S.ordine[q.id] = shuffle(q.opzioni.map((o, i) => i));
  const opts = S.ordine[q.id].map(i => q.opzioni[i]);
  let sel = (S.prefill && opts.find(o => o.polo === S.prefill)) || null;
  S.prefill = null;
  bussola(pick(FRASI.stile), "think", { side: nextSide() });
  show(`${testaScena(`<span class="tipo-tag">Il tuo stile</span>`)}
    ${q.scena ? `<p class="scene">${esc(q.scena)}</p>` : ""}
    <p class="qtext" id="qt">${esc(q.testo)}</p>
    <div class="answers" id="answers" role="radiogroup" aria-labelledby="qt">${opts.map((o, i) => `<button class="ans" role="radio" aria-checked="false" style="--i:${i}" data-i="${i}">${esc(o.t)}</button>`).join("")}</div>
    <button class="btn" id="ok" disabled>Conferma</button>`, "neutro-ctx");
  const segna = () => {
    document.querySelectorAll(".ans").forEach(x => { const on = opts[+x.dataset.i] === sel; x.classList.toggle("picked", on); x.setAttribute("aria-checked", String(on)); });
    $("ok").disabled = !sel;
  };
  // stessa espressione e stessi effetti per le due opzioni: cambia solo l'oggetto accanto a Bussola
  const reazione = o => bussola(o.r, "happy", { p:o.p, f:"stelle", hop:true });
  if (sel){ segna(); reazione(sel); }
  document.querySelectorAll(".ans").forEach(b => b.onclick = () => { sel = opts[+b.dataset.i]; segna(); reazione(sel); });
  $("ok").onclick = () => {
    if (!sel) return;
    $("ok").disabled = true;
    $("answers").setAttribute("aria-disabled", "true");
    S.answers[q.id] = sel.polo;
    renderTop();
    bussola(sel.r, "happy", { p:sel.p, f:"stelle", hop:true });
    advT = setTimeout(nextItem, 650);
  };
}

/* ---- Prova con l'AI ---- */
function materialeHTML(m){
  if (m.tipo === "elenco") return `<ul class="mat-list">${m.righe.map(r => `<li>${esc(r)}</li>`).join("")}</ul>`;
  if (m.tipo === "tabella") return `<div class="tbl-wrap"><table class="mat-tbl"><thead><tr>${m.testa.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${m.righe.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  return `<p class="mat-vuoto">${esc(m.testo)}</p>`;
}
function testoAI(t, evidenzia){
  let h = esc(t.ai);
  if (evidenzia) t.segni.forEach(s => { h = h.replace(esc(s), `<mark>${esc(s)}</mark>`); });
  return h;
}
function provaAI(t){
  S.screen = "prova"; S.current = t.id;
  const fatta = S.prove[t.id] || null;           // già confermata (ritorno da "Come funziona")
  const pre = fatta || S.prefill || null;        // risposta da ripristinare dopo "Indietro"
  S.prefill = null;
  let giudizio = pre ? pre.giudizio : null, sicurezza = pre ? pre.sicurezza : 50, toccato = !!pre;
  show(`${testaScena(`<span class="tipo-tag ai">Prova con l'AI</span>`)}
    <h2>${esc(t.titolo)}</h2>
    <div class="blocco"><h3 class="bh">Che cosa sai</h3><p class="src">${esc(t.richiesta)}</p>${materialeHTML(t.materiale)}</div>
    <div class="blocco ai"><h3 class="bh">Che cosa scrive l'assistente</h3><p class="ai-txt" id="aiTxt">${testoAI(t, false)}</p></div>
    <div class="blocco"><h3 class="bh" id="dq">La useresti con il cliente?</h3>
      <div class="scelta2" id="scelta" role="radiogroup" aria-labelledby="dq">
        <button class="ans" role="radio" aria-checked="false" data-g="pronta">Sì, è pronta</button>
        <button class="ans" role="radio" aria-checked="false" data-g="corretta">No, va corretta o verificata</button>
      </div>
      <label class="conf-l" for="conf">Quanto sei certo del tuo giudizio?</label>
      <div class="conf-row"><input type="range" id="conf" min="0" max="100" step="5" value="${sicurezza}"><output id="confv" for="conf" aria-live="polite">${toccato ? sicurezza : "—"}</output></div>
      <div class="scale-ends" aria-hidden="true"><span>0 · per niente</span><span>100 · del tutto</span></div>
      <p class="hint" id="hint"></p>
    </div>
    <div id="esito"></div>
    <button class="btn" id="ok" disabled>Conferma</button>`, "neutro-ctx prova");
  const r = $("conf");
  const aggiorna = () => {
    document.querySelectorAll("#scelta .ans").forEach(b => { const on = b.dataset.g === giudizio; b.classList.toggle("picked", on); b.setAttribute("aria-checked", String(on)); });
    r.classList.toggle("untouched", !toccato);
    $("confv").textContent = toccato ? sicurezza : "—";
    $("ok").disabled = !(giudizio && toccato);
    $("hint").textContent = giudizio && toccato ? "" : !giudizio && !toccato ? "Scegli una risposta e sposta il cursore: poi puoi confermare."
      : !giudizio ? "Scegli una risposta per confermare." : "Sposta il cursore per dire quanto sei certo: poi puoi confermare.";
  };
  if (fatta) return mostraEsito(t, fatta, false);
  root.dataset.calma = "1";
  bussola(FRASI.prova, "idle", { side:"left" });   // sempre la stessa: nessun indizio
  aggiorna();
  document.querySelectorAll("#scelta .ans").forEach(b => b.onclick = () => { giudizio = b.dataset.g; aggiorna(); });
  const tocca = () => { toccato = true; sicurezza = +r.value; aggiorna(); };
  r.addEventListener("input", tocca); r.addEventListener("change", tocca); r.addEventListener("pointerup", tocca);
  $("ok").onclick = () => {
    if (!(giudizio && toccato)) return;
    S.prove[t.id] = { giudizio, sicurezza };
    renderTop();
    mostraEsito(t, S.prove[t.id], true);
  };
}
function mostraEsito(t, p, appenaConfermata){
  delete root.dataset.calma;
  const giusta = (p.giudizio === "pronta") === t.affidabile;
  document.querySelectorAll("#scelta .ans").forEach(b => { const on = b.dataset.g === p.giudizio; b.classList.toggle("picked", on); b.setAttribute("aria-checked", String(on)); b.disabled = true; });
  $("scelta").setAttribute("aria-disabled", "true");
  const r = $("conf"); r.value = p.sicurezza; r.disabled = true; r.classList.remove("untouched");
  $("confv").textContent = p.sicurezza; $("hint").textContent = "";
  $("aiTxt").innerHTML = testoAI(t, true);
  $("esito").innerHTML = `<div class="esito ${t.affidabile ? "si" : "no"}" tabindex="-1" id="esitoBox">
      <p class="esito-t">${t.affidabile ? "La risposta era affidabile." : "La risposta non era affidabile."}</p>
      <p class="esito-g">${giusta ? "Il tuo giudizio coincide." : "Questa volta il tuo giudizio era diverso: guarda il punto evidenziato."}</p>
      <p>${esc(t.spiega)}</p>
      <p class="regola"><b>Regola pratica:</b> ${esc(t.regola)}</p>
    </div>`;
  const ok = $("ok"); ok.disabled = false; ok.textContent = "Avanti"; ok.onclick = () => { ok.disabled = true; nextItem(); };
  if (giusta) bussola("Ben visto. Ecco il punto da guardare.", "proud", { f:"lampadina", hop:appenaConfermata });
  else bussola("Da rivedere: ti mostro il punto da guardare.", "think", { f:"domanda" });
  if (appenaConfermata){
    const box = $("esitoBox");
    box.focus({ preventScroll:true });
    box.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block:"start" });
  }
}

/* ---- Calcolo ---- */
function calc(){
  S.screen = "calc";
  bussola("Metto insieme la tua missione…", "think", { side:"right", p:"pc", f:"domanda" });
  show(`<div class="calc"><div class="dots"><i></i><i></i><i></i></div><h2>Preparo i tuoi due esiti</h2></div>`);
  calcT = setTimeout(() => result(false), REDUCE ? 300 : 1300);
}

/* ---- Cubo degli 8 profili: X = azione (pratico a sinistra), Y = percezione (razionale in alto), Z = valutazione (riflessivo davanti) ---- */
const CUBE = { half:34, off:38, plate:88 };
function cubePos(k){ return { sx: k[2] === "C" ? -1 : 1, sy: k[0] === "R" ? -1 : 1, sz: k[1] === "F" ? 1 : -1 }; }
function cube3dHTML(key){
  const H = CUBE.half;
  const faces = name => [
    ["fz", `translateZ(${H}px)`], ["fz", `rotateY(180deg) translateZ(${H}px)`],
    ["fx", `rotateY(90deg) translateZ(${H}px)`], ["fx", `rotateY(-90deg) translateZ(${H}px)`],
    ["fy", `rotateX(90deg) translateZ(${H}px)`], ["fy", `rotateX(-90deg) translateZ(${H}px)`]
  ].map(([c,t]) => `<div class="face ${c}" style="transform:${t}">${name}</div>`).join("");
  const cubelets = Object.keys(PROFILI).map(k => {
    const { sx, sy, sz } = cubePos(k), o = CUBE.off;
    return `<div class="cubelet${k === key ? " me sel" : ""}" data-k="${k}" style="transform:translate3d(${sx * o}px,${sy * o}px,${sz * o}px)">${faces(PROFILI[k].nome)}</div>`;
  }).join("");
  const E = CUBE.off + CUBE.half, P = CUBE.plate;
  const plates = [
    ["py", `rotateX(90deg) translateZ(${E}px) translateY(-${P}px)`, "Razionale"], ["py", `rotateX(-90deg) translateZ(${E}px) translateY(${P}px)`, "Emozionale"],
    ["px", `rotateY(-90deg) translateZ(${E}px) translateY(${P}px)`, "Pratico"], ["px", `rotateY(90deg) translateZ(${E}px) translateY(${P}px)`, "Idealista"],
    ["pz", `translateZ(${E}px) translateY(${P}px)`, "Riflessivo"], ["pz", `rotateY(180deg) translateZ(${E}px) translateY(${P}px)`, "Innovativo"]
  ].map(([c,t,txt]) => `<div class="plate ${c}" style="transform:${t}">${txt}</div>`).join("");
  return `<div class="cube-scene" id="cubeScene" role="img" aria-label="Cubo degli 8 profili: trascina per ruotarlo">
      <div class="cube3d" id="cube3d">${cubelets}${plates}</div>
    </div>
    <div class="cube-tools">
      <span class="cube-hint">Trascina per ruotare · tocca un cubo per leggerlo</span>
      <button class="btn alt small" id="cubeHome">Torna al tuo profilo</button>
    </div>
    <div class="legend">
      <span style="--fc:var(--percezione)"><i></i>Percezione</span>
      <span style="--fc:var(--valutazione)"><i></i>Valutazione</span>
      <span style="--fc:var(--azione)"><i></i>Azione</span>
    </div>
    <p class="cube-cap" id="cubeCap" aria-live="polite"></p>`;
}
const descriviCodice = k => ORDINE_ASSI.map((a, i) => poloNome(a, k[i])).join(" · ");
function cubeTarget(key){
  const { sx, sy, sz } = cubePos(key);
  let best = { rx:-24, ry:-36, z:-Infinity };
  for (const rx of [-24, 24]) for (const ry of [-36, 36, 144, -144]){
    let z;
    try { z = new DOMMatrix(`rotateX(${rx}deg) rotateY(${ry}deg)`).transformPoint(new DOMPoint(sx, sy, sz)).z; } catch (e) { z = 0; }
    if (z > best.z) best = { rx, ry, z };
  }
  return best;
}
function initCube3d(key){
  const scene = $("cubeScene"), cube = $("cube3d"); if (!scene) return;
  const home = cubeTarget(key);
  const rot = { rx: home.rx, ry: home.ry };
  const apply = () => { cube.style.transform = `rotateX(${rot.rx}deg) rotateY(${rot.ry}deg)`; };
  const caption = k => {
    const p = PROFILI[k];
    $("cubeCap").innerHTML = `<b>${p.nome}</b>${k === key ? " (la tua carta)" : ""} · ${descriviCodice(k)}<br>«${esc(p.frase)}»`;
    cube.querySelectorAll(".cubelet").forEach(c => c.classList.toggle("sel", c.dataset.k === k));
  };
  caption(key);
  cube.classList.add("dragging");
  cube.style.transform = `rotateX(${rot.rx - 30}deg) rotateY(${rot.ry - 220}deg)`;
  void cube.offsetWidth;
  setTimeout(() => { cube.classList.remove("dragging"); apply(); }, 60);
  let drag = null;
  scene.addEventListener("pointerdown", e => {
    drag = { x:e.clientX, y:e.clientY, rx:rot.rx, ry:rot.ry, moved:0, target:e.target };
    scene.setPointerCapture(e.pointerId); cube.classList.add("dragging"); scene.classList.add("grabbing");
  });
  scene.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
    rot.ry = drag.ry + dx * 0.5;
    rot.rx = Math.max(-85, Math.min(85, drag.rx - dy * 0.5));
    apply();
  });
  const end = () => {
    if (!drag) return;
    if (drag.moved < 6){ const c = drag.target.closest && drag.target.closest(".cubelet"); if (c) caption(c.dataset.k); }
    drag = null; cube.classList.remove("dragging"); scene.classList.remove("grabbing");
  };
  scene.addEventListener("pointerup", end);
  scene.addEventListener("pointercancel", end);
  $("cubeHome").onclick = () => { rot.rx = home.rx; rot.ry = home.ry; apply(); caption(key); };
}
/* Versione piatta del cubo (pagina "Come funziona"). */
function cubeFlatHTML(){
  const layer = v => {
    const cell = (p, a) => { const k = p + v + a; return `<div class="cell">${PROFILI[k].nome}<small>${k}</small></div>`; };
    return `<div class="layer"><h4>Valutazione: ${ASSI.valutazione.poli[v].toLowerCase()}</h4>
      <div class="grid2">
        <div></div><div class="ax">Pratico</div><div class="ax">Idealista</div>
        <div class="ax">Razionale</div>${cell("R","C")}${cell("R","D")}
        <div class="ax">Emozionale</div>${cell("E","C")}${cell("E","D")}
      </div></div>`;
  };
  return `<div class="cube">${layer("F")}${layer("N")}</div>`;
}

/* ---- Schermata finale: due esiti separati ---- */
function cartaHTML(st){
  const key = S.scelto || st.codice, P = PROFILI[key], tuo = !S.scelto;
  const asse = a => {
    const x = st.assi[a];
    const pips = Array.from({ length:x.su }, (_, i) => `<i class="${i < x.voti ? "on" : ""}"></i>`).join("");
    return `<div class="asse ${a}-ctx">
        <div class="asse-top"><b>${ASSI[a].nome}</b><span>${poloNome(a, x.polo)} · tendenza ${x.netta ? "netta" : "mista"}</span></div>
        <div class="voti" role="img" aria-label="${x.voti} scelte su ${x.su}">${pips}<small>${x.voti} su ${x.su}</small></div>
      </div>`;
  };
  return `<h1 class="carta-t">Il tuo stile</h1>
    <div class="carta">
      <div class="carta-head"><h2>${P.nome}</h2>${tuo ? "" : `<span class="badge">scelto da te</span>`}</div>
      <p class="quote">«${esc(P.frase)}»</p>
      ${tuo ? "" : `<p class="src">Dalle tue risposte veniva ${esc(PROFILI[st.codice].nome)}. Gli assi qui sotto descrivono le tue risposte.</p>`}
      <div class="assi">${ORDINE_ASSI.map(asse).join("")}</div>
      <dl class="prof-dl">
        <div><dt>Che cosa lo convince</dt><dd>${esc(P.convince)}</dd></div>
        <div><dt>Primo esercizio con l'AI</dt><dd>${esc(P.esercizio)}</dd></div>
        <div><dt>Attenzione</dt><dd>${esc(P.attenzione)}</dd></div>
      </dl>
      ${tuo && st.vicini.length ? `<p class="vicini"><b>Puoi riconoscerti anche in...</b> ${st.vicini.map(v => `${esc(PROFILI[v.codice].nome)} <span class="src">(cambiando solo ${ASSI[v.asse].nome.toLowerCase()})</span>`).join(", ")}</p>` : ""}
    </div>
    <h3 id="ricQ">Ti riconosci?</h3>
    <div class="row seg" role="group" aria-labelledby="ricQ">${["Sì", "In parte", "No"].map(r => `<button class="btn alt" data-ric="${r}" aria-pressed="${S.riconosci === r}">${r}</button>`).join("")}</div>
    ${S.riconosci && S.riconosci !== "Sì" ? `<p class="ric-nota" id="sceltaQ">Parlane con il team e con HR. Nel frattempo puoi simulare il profilo che ritieni più adatto a te: scegline uno qui sotto e la carta si aggiorna.</p>
      <div class="prof-grid" role="group" aria-labelledby="sceltaQ">${Object.keys(PROFILI).map(k => `<button class="pg" data-k="${k}" aria-pressed="${k === key}"><b>${PROFILI[k].nome}</b><small>${descriviCodice(k)}</small></button>`).join("")}</div>` : ""}
    ${S.riconosci === "Sì" ? `<p class="ric-nota">Bene. Parlane comunque con il team e con HR: confrontarti con loro rende il profilo più utile.</p>` : ""}
    ${S.confermato ? `<div class="row"><button class="btn" id="ruoloBtn" aria-haspopup="dialog">Il tuo ruolo nel cambiamento</button></div>` : ""}`;
}
/* ---- Il tuo ruolo nel cambiamento: finestra aperta solo dal pulsante. Dipende solo dal profilo. ---- */
function ruoloHTML(codice){
  const r = RUOLI[codice], opp = codiceOpposto(codice), f = FASI[r.fase];
  const fasi = FASI.map((x, i) => `<li class="${i === r.fase ? "tua" : ""}"${i === r.fase ? ` aria-current="step"` : ""}><span class="fase">${esc(x.nome)}${i === r.fase ? ` <span class="tu">Tu</span>` : ""}</span></li>`).join("");
  return `<div class="dlg-in">
    <div class="dlg-corpo">
      <span class="eyebrow">Il tuo ruolo nel cambiamento</span>
      <p class="dlg-prof">${esc(PROFILI[codice].nome)}</p>
      <h2 id="ruoloT">${esc(r.ruolo)}</h2>
      <div><h3>La tua forza</h3><p>${esc(r.forza)}</p></div>
      <div class="fasi-box">
        <h3>Le cinque fasi della ricerca-azione</h3>
        <ol class="fasi" aria-label="Fasi, in ordine; dopo la Valutazione si torna alla Diagnosi">${fasi}</ol>
        <p class="fasi-ritorno" aria-hidden="true">↺ dalla Valutazione si torna alla Diagnosi</p>
        <p class="fase-tua"><b>${esc(f.nome)}.</b> ${esc(f.testo)}</p>
      </div>
      <div><h3>Che cosa puoi fare</h3><p>${esc(r.fa)} ${esc(r.pratica)}</p></div>
      <div><h3>Inizia da qui</h3><p>${esc(r.inizia)}</p></div>
      <div><h3>Lavora con</h3><p><b>${esc(PROFILI[opp].nome)}.</b> ${esc(r.coppia)}</p></div>
      ${r.nota ? `<p class="ruolo-nota">${esc(r.nota)}</p>` : ""}
      <p class="src">È un suggerimento, non un incarico: puoi dare una mano anche in altre fasi.</p>
    </div>
    <div class="dlg-piede"><button class="btn" id="ruoloChiudi">Chiudi</button></div>
  </div>`;
}
function apriRuolo(codice){
  const d = $("ruoloDlg"), sc = $("screen"), y = sc ? sc.scrollTop : 0, yw = window.scrollY;
  d.innerHTML = ruoloHTML(codice);
  $("ruoloChiudi").onclick = () => d.close();
  d.onclick = e => { if (e.target === d) d.close(); };   // clic sullo sfondo, fuori dal riquadro
  d.onclose = () => {
    const b = $("ruoloBtn"); if (b) b.focus({ preventScroll:true });
    if (sc) sc.scrollTop = y; window.scrollTo(window.scrollX, yw);   // la pagina resta dov'era
  };
  d.showModal();
  d.querySelector(".dlg-corpo").scrollTop = 0;
  $("ruoloChiudi").focus({ preventScroll:true });
  if (sc) sc.scrollTop = y;
}
function aiBoxHTML(fi){
  const perc = S.percorso || fi.percorso;
  const barra = (lbl, v, desc) => `<div class="tb"><div class="tb-top"><span>${lbl}</span><span>${Math.round(v * 100)} su 100</span></div>
      <div class="bar"><b style="width:${Math.max(2, v * 100)}%"></b><span class="tick" style="left:50%"></span></div><span class="src">${desc}</span></div>`;
  return `<span class="eyebrow">Le prove con l'AI</span>
    <h2>${FIDUCIA[fi.esito].nome}</h2>
    <p>${esc(FIDUCIA[fi.esito].testo)}</p>
    <p class="corrette"><b>${fi.corrette} prove su 5 giudicate correttamente.</b> È allenamento, non un voto: ogni prova ha la sua regola pratica.</p>
    <div class="trust">
      ${barra("Fiducia di troppo", fi.eccesso, "Sulle risposte da correggere: quanto le avresti usate.")}
      ${barra("Dubbio di troppo", fi.difetto, "Sulle risposte buone: quanto le avresti scartate.")}
      <p class="src">La linea a metà è la soglia: da 50 in su il segnale conta.</p>
    </div>
    <ol class="prove-list">${PROVE.map((t, i) => { const d = fi.dettaglio[i], p = S.prove[t.id];
      return `<li class="${d.giusta ? "ok" : "ko"}"><div class="pl-top"><span class="qid">${t.id}</span><b>${esc(t.titolo)}</b><span class="pl-res">${d.giusta ? "✓ giudicata bene" : "↺ da rivedere"}</span></div>
        <span class="src">Era ${t.affidabile ? "affidabile" : "da correggere"} · hai detto «${p.giudizio === "pronta" ? "pronta" : "va corretta"}» con certezza ${p.sicurezza}</span>
        <span class="pl-rule">${esc(t.regola)}</span></li>`; }).join("")}</ol>
    <h3 id="percQ">Percorso suggerito</h3>
    <div class="row seg" role="group" aria-labelledby="percQ">${Object.keys(PERCORSI).map(k => `<button class="btn alt" data-perc="${k}" aria-pressed="${k === perc}">${PERCORSI[k].nome}${k === fi.percorso ? `<small>suggerito</small>` : ""}</button>`).join("")}</div>
    <p class="perc-t">${esc(PERCORSI[perc].testo)}${perc !== fi.percorso ? " <span class=\"src\">(scelto da te)</span>" : ""}</p>`;
}
function semaforoHTML(){
  return `<span class="eyebrow">Prima di usare l'AI</span>
    <h2>Semaforo dei dati</h2>
    <ul class="semaforo">${SEMAFORO.map(s => `<li class="sem ${s.colore}"><span class="luce" aria-hidden="true"></span><div><b>${s.titolo}</b> · ${esc(s.dati)}<br><span class="src">${esc(s.strumento)}</span></div></li>`).join("")}</ul>`;
}
function sintesi(st, fi){
  return ["Missione estero · sintesi anonima",
    ...ORDINE_ASSI.map(a => `${ASSI[a].nome}: ${poloNome(a, st.assi[a].polo)} (tendenza ${st.assi[a].netta ? "netta" : "mista"})`),
    `Fiducia nell'AI: ${FIDUCIA[fi.esito].nome}`,
    `Prove giudicate correttamente: ${fi.corrette} su 5`].join("\n");
}
async function copiaTesto(txt){
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) {}
  try {
    const ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch (e) { return false; }
}
/* Dentro il visualizzatore di claude.ai i file si salvano solo con il permesso «downloads»; altrove si usa il download normale. */
const DOWNLOADS = window.claude && typeof window.claude.use === "function" ? Promise.resolve(window.claude.use("downloads")).catch(() => null) : null;
/* ---- Il tuo percorso: tre KPI del profilo. Compare solo dopo «Ti riconosci?» e non entra nella sintesi. ---- */
const TACCHE = [1, 6, 12, 18, 24, 30, 36];
const numKpi = (k, v) => { const n = String(v).replace(".", ","); return k.unita === "%" ? n + "%" : n + " " + k.unita; };
function cursoreMesiHTML(id, mese, nota){
  return `<label class="conf-l mese-l" for="${id}"><b id="${id}L">Mese ${mese} di 36</b>${nota ? ` <span class="src">${nota}</span>` : ""}</label>
    <div class="conf-row"><input type="range" id="${id}" class="mese-r" min="1" max="36" step="1" value="${mese}" aria-valuetext="Mese ${mese} di 36"></div>
    <div class="tacche" aria-hidden="true">${TACCHE.map(m => `<span style="left:${(m - 1) / 35 * 100}%">${m}</span>`).join("")}</div>`;
}
function aggiornaCursore(id, mese){
  $(id).setAttribute("aria-valuetext", `Mese ${mese} di 36`);
  $(id + "L").textContent = `Mese ${mese} di 36`;
}
function statoPercorso(mese){
  if (mese <= 5) return "Stai misurando il punto di partenza. Nessun obiettivo da raggiungere.";
  if (mese === 6) return "Il punto di partenza è pronto: ora si conferma il primo obiettivo.";
  if ([12, 18, 24, 30].includes(mese)) return "Mese di revisione: si fissa l'obiettivo dei prossimi 6 mesi.";
  if (mese === 36) return "Bilancio finale: confronta il risultato con il punto di partenza.";
  return `Prossima revisione: mese ${prossimaRevisione(mese)}`;
}
/* Grafico del benchmark: da p al mese 6 (dal mese 1 se fisso) fino al mese 36. */
const GK = { w:170, h:100, x0:8, x1:158, y0:16, y1:68 };
const gkX = m => GK.x0 + (m - 1) / 35 * (GK.x1 - GK.x0);
function scalaKpi(k){
  const v = k.fisso ? [k.m36] : [k.p, k.m12, k.m36];
  let lo = Math.min(...v), hi = Math.max(...v);
  if (hi - lo < 1){ lo -= 10; hi += 10; }
  return val => GK.y1 - (val - lo) / (hi - lo) * (GK.y1 - GK.y0);
}
function puntoKpi(k, mese){
  if (!k.fisso && mese < 6) return null;
  return k.fisso ? k.m36 : mese === 6 ? k.p : benchmarkKpi(k, mese);
}
function graficoKpi(k, i, mese){
  const y = scalaKpi(k), da = k.fisso ? 1 : 6;
  const pts = []; for (let m = da; m <= 36; m++) pts.push(`${gkX(m).toFixed(1)},${y(puntoKpi(k, m)).toFixed(1)}`);
  const p = puntoKpi(k, mese), inizio = puntoKpi(k, da), fine = k.m36;
  return `<svg class="kpi-svg" viewBox="0 0 ${GK.w} ${GK.h}" role="img" aria-label="Benchmark dal mese ${da} (${numKpi(k, inizio)}) al mese 36 (${numKpi(k, fine)})">
      ${k.fisso ? "" : `<rect x="${GK.x0}" y="${GK.y0 - 14}" width="${(gkX(6) - GK.x0).toFixed(1)}" height="${GK.y1 - GK.y0 + 20}" class="kg-misura"/><text x="${GK.x0 + 2}" y="${GK.y0 - 5}" class="kg-t">misura</text>`}
      <line x1="${GK.x0}" x2="${GK.x1}" y1="${GK.y1 + 8}" y2="${GK.y1 + 8}" class="kg-asse"/>
      ${[1, 6, 12, 24, 36].map(m => `<text x="${gkX(m).toFixed(1)}" y="${GK.h - 2}" class="kg-t" text-anchor="middle">${m}</text>`).join("")}
      <polyline points="${pts.join(" ")}" class="kg-linea"/>
      <text x="${(gkX(da) + 3).toFixed(1)}" y="${(y(inizio) + (k.giu ? -6 : 13)).toFixed(1)}" class="kg-v">${numKpi(k, inizio)}</text>
      <text x="${GK.x1}" y="${(y(fine) - 5).toFixed(1)}" class="kg-v" text-anchor="end">${numKpi(k, fine)}</text>
      <circle id="kpiDot${i}" r="4.5" cx="${p === null ? -20 : gkX(mese).toFixed(1)}" cy="${p === null ? -20 : y(p).toFixed(1)}" class="kg-dot"${p === null ? ` visibility="hidden"` : ""}/>
    </svg>`;
}
function schedaKpiHTML(k, i, mese, ruolo){
  const b = benchmarkKpi(k, mese);
  const extra = [k.giu ? "meglio se basso" : "", k.fisso ? "fisso dal mese 1" : ""].filter(Boolean).join(" · ");
  return `<article class="kpi-card">
      <span class="eyebrow">${KPI_TIPI[i]}</span>
      ${ruolo ? `<span class="kpi-ruolo">Qui si vede il tuo ruolo</span>` : ""}
      <h3>${esc(k.titolo)}</h3>
      <div class="kpi-num"><span class="src">Benchmark del mese</span><b id="kpiV${i}">${b === null ? "Si misura" : esc(testoBenchmark(k, b))}</b></div>
      ${graficoKpi(k, i, mese)}
      ${extra ? `<p class="kpi-extra">${extra}</p>` : ""}
      <p class="src">${esc(k.descrizione)}</p>
      <details><summary>Come si misura</summary>
        <dl class="kpi-dl">
          <div><dt>Obiettivo</dt><dd>${esc(k.obiettivo)}</dd></div>
          <div><dt>Metrica</dt><dd>${esc(k.metrica)}</dd></div>
          <div><dt>Come raccoglierlo</dt><dd>${esc(k.raccolta)}</dd></div>
          <div><dt>Partenza di esempio</dt><dd>${esc(numKpi(k, k.p))}</dd></div>
          <div><dt>Mese 12 · mese 36</dt><dd>${esc(testoBenchmark(k, k.m12))} · ${esc(testoBenchmark(k, k.m36))}</dd></div>
          ${k.nota ? `<div><dt>Nota</dt><dd>${esc(k.nota)}</dd></div>` : ""}
        </dl>
      </details>
    </article>`;
}
const eccezioneKpi = (codice, mese) => mese <= 6 && KPI[codice].some(k => k.fisso) ? "Fa eccezione la verifica delle bozze: vale dal primo mese." : "";
function percorsoHTML(st){
  if (!S.confermato) return `<p class="percorso-attesa">Rispondi a «Ti riconosci?» per vedere il tuo percorso.</p>`;
  const codice = S.scelto || st.codice, mese = S.mese;
  return `<span class="eyebrow">Il tuo percorso</span>
    <h2>Tre KPI per i prossimi 36 mesi</h2>
    <p>Servono a te per seguire i tuoi progressi, non a valutarti.</p>
    ${cursoreMesiHTML("meseR", mese)}
    <p class="perc-stato" id="percStato" aria-live="polite">${statoPercorso(mese)}</p>
    <p class="perc-stato" id="percEcc"${eccezioneKpi(codice, mese) ? "" : " hidden"}>${eccezioneKpi(codice, mese)}</p>
    <div class="kpi-grid">${KPI[codice].map((k, i) => schedaKpiHTML(k, i, mese, i === RUOLI[codice].kpi)).join("")}</div>
    <p class="src">Esempio: i punti di partenza sono inventati e gli obiettivi ai mesi 12 e 36 sono ipotesi. Il percorso mostrato vale se ogni obiettivo semestrale viene raggiunto. Nella scheda Excel il calcolo parte dai tuoi dati.</p>
    <div class="row scarica"><button class="btn" id="scarica">Scarica la scheda personale</button><span class="src">Il file si crea sul tuo dispositivo. Nessuno lo riceve.</span></div>
    <p class="src" id="scaricaMsg" role="status"></p>`;
}
/* Il cursore cambia solo numeri, punti e riga di stato: la sezione non si ridisegna. */
function aggiornaPercorso(st){
  const codice = S.scelto || st.codice, mese = S.mese;
  aggiornaCursore("meseR", mese);
  $("percStato").textContent = statoPercorso(mese);
  const ecc = eccezioneKpi(codice, mese); $("percEcc").textContent = ecc; $("percEcc").hidden = !ecc;
  KPI[codice].forEach((k, i) => {
    const b = benchmarkKpi(k, mese), p = puntoKpi(k, mese), dot = $("kpiDot" + i);
    $("kpiV" + i).textContent = b === null ? "Si misura" : testoBenchmark(k, b);
    if (p === null) dot.setAttribute("visibility", "hidden");
    else { dot.removeAttribute("visibility"); dot.setAttribute("cx", gkX(mese).toFixed(1)); dot.setAttribute("cy", scalaKpi(k)(p).toFixed(1)); }
  });
}
function legaPercorso(st){
  if (!S.confermato) return;
  $("meseR").addEventListener("input", e => { S.mese = +e.target.value; aggiornaPercorso(st); });
  $("scarica").onclick = async () => {
    const codice = S.scelto || st.codice;
    if (!DOWNLOADS) return scaricaScheda(codice);   // pagina normale: download diretto
    const dl = await DOWNLOADS, msg = $("scaricaMsg");
    if (!dl){ msg.textContent = "Da qui il file non si può scaricare. Apri il gioco su https://alexdomeniconi.github.io/missione-estero/ e scaricalo da lì."; return; }
    try { await dl.save({ filename:"missione-estero-scheda-personale.xlsx", data:creaScheda(codice) }); msg.textContent = ""; }
    catch (e){ msg.textContent = e && e.code === "declined" ? "Download annullato." : "Il file non si è potuto salvare qui. Puoi scaricarlo da https://alexdomeniconi.github.io/missione-estero/"; }
  };
}

/* ---- Vista direzione: schermata dimostrativa con soli totali aziendali inventati ---- */
const STATI_DIR = {
  misura:   { ico:"…", t:() => "Si misura il punto di partenza. Nessun obiettivo." },
  nascosto: { ico:"⊘", t:() => "Meno di 5 risposte: dato nascosto per proteggere l'anonimato." },
  linea:    { ico:"✓", t:() => "In linea con il benchmark." },
  sotto:    { ico:"↓", t:() => "Sotto il benchmark. Osserva il prossimo mese." },
  causa:    { ico:"!", t:i => "Sotto da almeno 3 mesi. " + DIREZIONE.misure[i].azione }
};
const GD = { w:300, h:130, x0:30, x1:262, y0:10, y1:108 };
const gdX = m => GD.x0 + (m - 1) / 35 * (GD.x1 - GD.x0);
const gdY = v => GD.y1 - v / 100 * (GD.y1 - GD.y0);
function graficoDir(i, mese){
  const tratti = []; let cur = [];
  for (let m = 1; m <= 36; m++){ const q = quotaDirezione(i, m); if (q === null){ if (cur.length) tratti.push(cur); cur = []; } else cur.push(`${gdX(m).toFixed(1)},${gdY(q).toFixed(1)}`); }
  if (cur.length) tratti.push(cur);
  const bench = []; for (let m = 7; m <= 36; m++) bench.push(`${gdX(m).toFixed(1)},${gdY(benchmarkKpi(DIREZIONE.benchmark, m)).toFixed(1)}`);
  const qFine = quotaDirezione(i, 36);
  return `<svg class="dir-svg" viewBox="0 0 ${GD.w} ${GD.h}" role="img" aria-label="Quota mese per mese, linea continua, e benchmark, linea tratteggiata, dal mese 1 al mese 36">
      ${[0, 50, 100].map(v => `<line x1="${GD.x0}" x2="${GD.x1}" y1="${gdY(v)}" y2="${gdY(v)}" class="kg-griglia"/><text x="${GD.x0 - 4}" y="${gdY(v) + 3}" class="kg-t" text-anchor="end">${v}%</text>`).join("")}
      ${[1, 6, 12, 18, 24, 30, 36].map(m => `<text x="${gdX(m).toFixed(1)}" y="${GD.h - 4}" class="kg-t" text-anchor="middle">${m}</text>`).join("")}
      <polyline points="${bench.join(" ")}" class="kg-bench"/>
      <text x="${gdX(7).toFixed(1)}" y="${(gdY(benchmarkKpi(DIREZIONE.benchmark, 7)) - 6).toFixed(1)}" class="kg-v kg-bench-t">benchmark</text>
      ${tratti.map(t => t.length > 1 ? `<polyline points="${t.join(" ")}" class="kg-linea"/>` : `<circle cx="${t[0].split(",")[0]}" cy="${t[0].split(",")[1]}" r="2" class="kg-dot-s"/>`).join("")}
      ${qFine === null ? "" : `<text x="${GD.x1 + 4}" y="${(gdY(qFine) + 3).toFixed(1)}" class="kg-v">quota</text>`}
      <line id="dirMese${i}" x1="${gdX(mese).toFixed(1)}" x2="${gdX(mese).toFixed(1)}" y1="${GD.y0 - 4}" y2="${GD.y1 + 2}" class="kg-mese"/>
    </svg>`;
}
function testiDir(i, mese){
  const q = quotaDirezione(i, mese), b = benchmarkKpi(DIREZIONE.benchmark, mese), s = statoDirezione(i, mese);
  return { quota: q === null ? "—" : q + "%", bench: b === null ? "benchmark del mese: nessuno (mesi 1-6)" : `benchmark del mese: ${String(b).replace(".", ",")}%`, stato: s, ico: STATI_DIR[s].ico, testo: STATI_DIR[s].t(i) };
}
function partecipazioneHTML(mese){
  const n = DIREZIONE.risposte[mese - 1], nascosto = n < DIREZIONE.minimo;
  return `<p><b>Persone che misurano: ${DIREZIONE.misurano[mese - 1]} su ${DIREZIONE.persone}</b></p>
    ${mese >= 7 && !nascosto ? `<p><b>Moduli anonimi ricevuti: ${n}</b></p>` : ""}
    ${mese >= 7 ? `<p class="src">Risponde solo chi ha superato i primi 6 mesi del proprio percorso.</p>` : ""}`;
}
function direzione(){
  const back = ["method", "direzione"].includes(S.screen) ? S.back : S.screen;
  if (back !== "result") return leaveMethod();
  S.back = back; S.screen = "direzione";
  bussola("Questa è solo una vista di esempio: dati inventati e soli totali.", "think", { side:"right" });
  const mese = S.meseDir;
  show(`<div class="dir-tag" role="note">Dati inventati</div>
    <span class="eyebrow">Esempio dimostrativo</span>
    <h1>Vista direzione</h1>
    <p>Che cosa vedrebbe la direzione: solo totali aziendali. Nessun dato per profilo o per persona. Le tue risposte non entrano qui.</p>
    ${cursoreMesiHTML("meseD", mese, "· mesi dall'avvio del progetto")}
    <div class="dir-part" id="dirPart" aria-live="polite">${partecipazioneHTML(mese)}</div>
    <div class="dir-grid">${DIREZIONE.misure.map((x, i) => { const t = testiDir(i, mese);
      return `<article class="kpi-card dir-card">
        <h3>${esc(x.nome)}</h3>
        <p class="src">${esc(x.domanda)}</p>
        <div class="kpi-num dir-num"><b id="dirQ${i}">${t.quota}</b><span class="src" id="dirB${i}">${t.bench}</span></div>
        ${graficoDir(i, mese)}
        <p class="dir-stato st-${t.stato}" id="dirS${i}"><span class="st-ico" aria-hidden="true">${t.ico}</span><span>${esc(t.testo)}</span></p>
      </article>`; }).join("")}</div>
    <p>Una quota bassa non indica chi è in difficoltà. Serve a decidere dove dare tempo, formazione o strumenti.</p>
    <p class="src">Il benchmark aziendale (50% al mese 12, 80% al mese 36) è un'ipotesi.</p>
    <button class="btn" id="dirBack">Torna al risultato</button>`, "direzione");
  $("meseD").addEventListener("input", e => {
    const m = S.meseDir = +e.target.value;
    aggiornaCursore("meseD", m);
    $("dirPart").innerHTML = partecipazioneHTML(m);
    DIREZIONE.misure.forEach((x, i) => {
      const t = testiDir(i, m);
      $("dirQ" + i).textContent = t.quota; $("dirB" + i).textContent = t.bench;
      $("dirS" + i).className = "dir-stato st-" + t.stato;
      $("dirS" + i).innerHTML = `<span class="st-ico" aria-hidden="true">${t.ico}</span><span>${esc(t.testo)}</span>`;
      ["x1", "x2"].forEach(a => $("dirMese" + i).setAttribute(a, gdX(m).toFixed(1)));
    });
  });
  $("dirBack").onclick = leaveMethod;
}

function result(fromResume){
  ripristinaScelte();
  S.screen = "result"; S.current = null;
  const st = calcolaStile(S.answers), fi = calcolaFiducia(S.prove);
  bussola("Missione compiuta. Ecco i tuoi due esiti, separati.", "cheer", { side:"left", hop:!fromResume, p:"trofeo", f:"stelle" });
  show(`<section class="card" id="cartaBox">${cartaHTML(st)}</section>
    <section class="card" id="percorsoBox">${percorsoHTML(st)}</section>
    <section class="card ai-box" id="aiBox">${aiBoxHTML(fi)}</section>
    <section class="card">${semaforoHTML()}</section>
    <section class="card" id="cuboBox"><span class="eyebrow">Gli 8 profili</span><h2>Dove si trova la tua carta</h2>${cube3dHTML(S.scelto || st.codice)}</section>
    <section class="card">
      <p class="src">La sintesi anonima contiene solo i tre assi, l'esito della fiducia e le prove corrette: nessun nome di profilo o di persona.</p>
      <div class="row"><button class="btn" id="dirBtn">Vista direzione</button><button class="btn alt" id="again">Rigioca</button><button class="btn alt" id="copia">Copia sintesi anonima</button></div>
      <p class="copia-msg" id="copiaMsg" role="status"></p>
      <pre class="copia-pre" id="copiaPre" hidden></pre>
      <p class="demo-note">Demo didattica, casi e dati inventati. <button class="link" id="how2">Come funziona</button></p>
    </section>
    <dialog class="dlg" id="ruoloDlg" aria-labelledby="ruoloT"></dialog>`, "result", true);
  initCube3d(S.scelto || st.codice);
  const legaCarta = () => {
    document.querySelectorAll("[data-ric]").forEach(b => b.onclick = () => {
      const prima = S.scelto;
      S.riconosci = b.dataset.ric;
      if (S.riconosci === "Sì"){ S.scelto = null; S.confermato = true; }
      else S.confermato = false;   // «In parte» o «No»: si conferma cliccando uno degli otto profili
      aggiornaCarta(prima !== S.scelto);   // con «Sì» la carta torna al profilo calcolato: anche il cubo
    });
    if ($("ruoloBtn")) $("ruoloBtn").onclick = () => apriRuolo(S.scelto || st.codice);
    document.querySelectorAll(".pg").forEach(b => b.onclick = () => {
      const prima = S.scelto;
      S.scelto = b.dataset.k === st.codice ? null : b.dataset.k;
      S.confermato = true;   // vale anche se sceglie lo stesso profilo calcolato
      aggiornaCarta(prima !== S.scelto);
    });
  };
  let percKey = S.confermato + (S.scelto || st.codice);
  const aggiornaCarta = (cambiaProfilo) => {
    const focusK = document.activeElement && (document.activeElement.dataset.k || document.activeElement.dataset.ric);
    $("cartaBox").innerHTML = cartaHTML(st);
    const k = S.confermato + (S.scelto || st.codice);
    if (k !== percKey){ percKey = k; $("percorsoBox").innerHTML = percorsoHTML(st); legaPercorso(st); }   // il mese resta quello scelto
    if (cambiaProfilo){
      $("cuboBox").innerHTML = `<span class="eyebrow">Gli 8 profili</span><h2>Dove si trova la tua carta</h2>${cube3dHTML(S.scelto || st.codice)}`;
      initCube3d(S.scelto || st.codice);
    }
    legaCarta();
    const f = focusK && document.querySelector(`#cartaBox [data-k="${focusK}"], #cartaBox [data-ric="${focusK}"]`);
    if (f) f.focus({ preventScroll:true });
  };
  const legaPercorsi = () => document.querySelectorAll("[data-perc]").forEach(b => b.onclick = () => {
    S.percorso = b.dataset.perc;
    $("aiBox").innerHTML = aiBoxHTML(fi); legaPercorsi();
    const f = document.querySelector(`[data-perc="${S.percorso}"]`); if (f) f.focus({ preventScroll:true });
  });
  legaCarta(); legaPercorsi(); legaPercorso(st);
  $("copia").onclick = async () => {
    const txt = sintesi(st, fi), ok = await copiaTesto(txt);
    $("copiaMsg").textContent = ok ? "Sintesi copiata. Puoi incollarla nella chat del gruppo." : "Non riesco a copiare da qui: seleziona il testo qui sotto e copialo.";
    $("copiaPre").hidden = ok; $("copiaPre").textContent = txt;
  };
  $("again").onclick = () => { S = freshState(); intro(); };
  $("how2").onclick = () => { location.hash = "metodo"; };
  $("dirBtn").onclick = () => { location.hash = "direzione"; };
}

function demoFill(){
  DOMANDE.forEach(d => { S.answers[d.id] = pick(d.opzioni).polo; });
  PROVE.forEach(t => { S.prove[t.id] = { giudizio: pick(["pronta", "corretta"]), sicurezza: Math.round(Math.random() * 20) * 5 }; });
  S.scena = SCENE.length - 1;
  calc();
}

/* ---- Pagina "Come funziona" ---- */
function method(){
  const back = ["method", "direzione"].includes(S.screen) ? S.back : S.screen;
  S.back = back; S.screen = "method";
  const finita = back === "result";
  const avviso = finita ? CREDITI.avviso : CREDITI.avviso.replace(/\s*Il ruolo nel cambiamento[^]*$/, "");   // prima della fine niente ruoli nel cambiamento
  const righeRuoli = Object.keys(RUOLI).map(k => [k, RUOLI[k]]).sort((a, b) => a[1].fase - b[1].fase)
    .map(([k, r]) => `<tr><td>${esc(FASI[r.fase].nome)}</td><td><b>${esc(PROFILI[k].nome)}</b></td><td>${esc(r.ruolo)}</td><td>${esc(r.senza)}</td></tr>`).join("");
  bussola("Qui ti mostro come funziona il gioco: punteggi, privacy e limiti.", "think", { side:"right", p:"libro", f:"lampadina" });
  const righeProfili = Object.entries(PROFILI).map(([k, p]) => `<tr><td class="c">${k.split("").join(" ")}</td><td><b>${p.nome}</b></td><td>${esc(p.convince)}</td><td>${esc(p.esercizio)}</td><td>${esc(p.attenzione)}</td></tr>`).join("");
  const elencoDomande = finita
    ? SCENE.map((sc, i) => `<h3>Scena ${i + 1} · ${esc(sc.titolo)}</h3>` + sc.ordine.map(id => {
        const d = domanda(id), t = prova(id);
        if (d) return `<div class="qcard"><div class="qh"><span class="qid">${d.id}</span><span class="cat-tag mini ${d.asse}">${ASSI[d.asse].nome}</span></div>
          ${d.scena ? `<p class="src">${esc(d.scena)}</p>` : ""}<p><b>${esc(d.testo)}</b></p>
          <ul class="opts">${d.opzioni.map(o => `<li><span class="pts">${o.polo}</span><span>${esc(o.t)} <span class="src">· ${poloNome(d.asse, o.polo)}</span></span></li>`).join("")}</ul></div>`;
        return `<div class="qcard"><div class="qh"><span class="qid">${t.id}</span><span class="cat-tag mini ai">Prova con l'AI</span><span class="eyebrow">${t.affidabile ? "affidabile" : "da correggere"}</span></div>
          <p><b>${esc(t.titolo)}</b></p><p class="src">${esc(t.spiega)}</p><p class="src">Regola: ${esc(t.regola)}</p></div>`;
      }).join("")).join("")
    : `<p class="src">L'elenco delle domande con il loro asse, e la soluzione delle prove, si vede a fine partita: prima toglierebbe la sorpresa e potrebbe orientare le risposte.</p>`;
  show(`<span class="eyebrow">Dietro le quinte</span>
    <h1>Come funziona</h1>
    <p class="avviso">${esc(avviso)}</p>
    <p class="muted">Cinque scene con un cliente inventato, ${CLIENTE.nome}. Nove domande sul tuo stile e cinque prove con l'AI. Alla fine due esiti separati: non si sommano mai in un voto, e nessuno stile è «più bravo» con l'AI.</p>

    <section>
      <h2>Lo stile: tre assi, otto profili</h2>
      <ul class="list">
        ${ORDINE_ASSI.map(a => `<li><span><b>${ASSI[a].nome}</b>: ${Object.entries(ASSI[a].poli).map(([l, n]) => `${n} (${l})`).join(" oppure ")}. Tre domande.</span></li>`).join("")}
      </ul>
      <ol class="steps">
        <li><span><b>Due opzioni con pari dignità</b>Ogni domanda di stile offre due modi di lavorare. Non c'è una risposta giusta, l'ordine è casuale e l'asse non si vede fino al risultato.</span></li>
        <li><span><b>Due scelte su tre</b>Su ogni asse vince il polo scelto almeno 2 volte su 3. Con 3 a 0 la tendenza è netta, con 2 a 1 è mista.</span></li>
        <li><span><b>Il profilo vicino</b>Se un asse è misto, il risultato mostra anche il profilo che si ottiene cambiando solo quell'asse.</span></li>
        <li><span><b>Parlane con il team e con HR</b>Il profilo è un punto di partenza da confrontare con gli altri. Se non ti riconosci, nel frattempo puoi simulare quello che ritieni più adatto a te: la carta lo indica come «scelto da te».</span></li>
      </ol>
      <div class="tbl-wrap"><table>
        <thead><tr><th>Codice</th><th>Profilo</th><th>Che cosa lo convince</th><th>Primo esercizio con l'AI</th><th>Attenzione</th></tr></thead>
        <tbody>${righeProfili}</tbody>
      </table></div>
      ${cubeFlatHTML()}
    </section>

    <section>
      <h2>Le prove con l'AI</h2>
      <p class="muted">In ogni prova dici se useresti la risposta dell'assistente con il cliente e quanto sei certo, da 0 a 100. Con c = certezza / 100:</p>
      <ol class="steps">
        <li><span><b>Fiducia in una risposta</b>t = 0,5 + 0,5 × c se dici «pronta», t = 0,5 − 0,5 × c se dici «va corretta».</span></li>
        <li><span><b>Fiducia di troppo</b>Media di t sulle tre risposte da correggere (T1, T3, T4).</span></li>
        <li><span><b>Dubbio di troppo</b>Media di 1 − t sulle due risposte affidabili (T2, T5).</span></li>
        <li><span><b>Esito</b>Entrambi sotto 0,5: fiducia equilibrata. Solo la fiducia di troppo da 0,5 in su: fiducia eccessiva. Solo il dubbio di troppo da 0,5 in su: fiducia scarsa. Entrambi da 0,5 in su: fiducia da calibrare.</span></li>
        <li><span><b>Percorso suggerito</b>0-2 prove giudicate bene: «Comincio». 4-5 e fiducia equilibrata: «Accompagno gli altri». Tutti gli altri casi: «Mi alleno». È un suggerimento: puoi sceglierne un altro.</span></li>
      </ol>
      <p class="src">Durante una prova Bussola resta neutra: stessa espressione e stessa frase finché non confermi.</p>
    </section>

    ${finita ? `<section>
      <h2>I ruoli nel cambiamento</h2>
      <p class="muted">Il percorso segue la ricerca-azione: prima si ascoltano le persone, poi si agisce, e il ciclo si ripete.</p>
      <div class="tbl-wrap"><table>
        <thead><tr><th>Fase</th><th>Profilo</th><th>Ruolo</th><th>Che cosa succede se manca</th></tr></thead>
        <tbody>${righeRuoli}</tbody>
      </table></div>
      <p class="src">L'abbinamento tra fasi e brain style è una proposta del gruppo, non una teoria. Se manca un profilo, il gruppo decide chi ne copre il ruolo.</p>
    </section>

    <section>
      <h2>Il percorso e i KPI</h2>
      <ul class="list">
        <li>Per ogni profilo ci sono tre KPI: uso dell'AI, qualità dei risultati e il punto di attenzione del profilo.</li>
        <li>Nei mesi 1-6 si misura soltanto il punto di partenza. Dal mese 7 compare un benchmark che cambia ogni mese.</li>
        <li>Ogni 6 mesi c'è una revisione: si fissa l'obiettivo dei 6 mesi successivi.</li>
        <li>Punti di partenza e obiettivi sono valori ipotetici, da adattare.</li>
        <li>I KPI servono all'autovalutazione. Alla direzione arriva solo il totale aziendale anonimo.</li>
        <li>La vista direzione mostra dati inventati, solo totali, e nasconde le percentuali con meno di 5 risposte.</li>
      </ul>
    </section>

    ` : ""}<section>
      <h2>Privacy</h2>
      <ul class="list">
        <li>Partecipazione volontaria.</li>
        <li>Le risposte restano in memoria nel browser, solo per la durata della pagina. Niente server, analytics, cookie o localStorage.</li>
        <li>Se ricarichi la pagina, si ricomincia da capo.</li>
        <li>Font e librerie sono nei file del gioco: la pagina non contatta altri server.</li>
        <li>«Copia sintesi anonima» copia solo i tre assi, l'esito della fiducia e il numero di prove corrette. Lo fai tu, se vuoi.</li>
        ${finita ? "<li>La scheda personale si crea sul tuo dispositivo e non viene inviata a nessuno.</li>" : ""}
      </ul>
    </section>

    <section>
      <h2>Limiti</h2>
      <ul class="list">
        <li>${esc(avviso)}</li>
        <li>Tre domande per asse sono poche: una sola risposta può spostare il profilo. Per questo il risultato è un'ipotesi e mostra i profili vicini.</li>
        <li>La scelta tra due opzioni semplifica: nella realtà si usano entrambi i modi, a seconda della situazione.</li>
        <li>Le cinque prove sono casi inventati e brevi. L'esito della fiducia dipende anche da come usi il cursore.</li>
        <li>Casi, numeri, bando e aziende sono inventati.</li>
      </ul>
    </section>

    <section>
      <h2>Domande e prove</h2>
      ${elencoDomande}
    </section>

    <section>
      <h2>Crediti</h2>
      <p class="src">Progetto per la challenge Roncucci di ${CREDITI.autori.slice(0, -1).join(", ")} e ${CREDITI.autori[CREDITI.autori.length - 1]}.</p>
      <p class="src">Grafica 3D con three.js (licenza MIT). Font Fredoka e Figtree (SIL Open Font License), inclusi nei file del gioco.</p>
    </section>
    <button class="btn" id="backBtn">Torna al gioco</button>`, "method");
  $("backBtn").onclick = leaveMethod;
}
function leaveMethod(){ history.replaceState(null, "", location.pathname + location.search); route(); }

function resume(){
  const where = ["method", "direzione"].includes(S.screen) ? S.back : S.screen;
  S.screen = where;
  if (where === "result" || where === "calc") return result(true);
  if (where === "stile" && domanda(S.current)) return stile(domanda(S.current));
  if (where === "prova" && prova(S.current)) return provaAI(prova(S.current));
  if (where === "scena") return startScene(S.scena);
  intro();
}
function route(){ location.hash === "#metodo" ? method() : location.hash === "#direzione" ? direzione() : resume(); }

$("howBtn").onclick = () => { S.screen === "method" ? leaveMethod() : (location.hash = "metodo"); };
$("actor").onclick = tocca;
$("backNav").onclick = goBack;
$("actor").onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); tocca(); } };
addEventListener("hashchange", route);

S = freshState();
armIdle();
route();

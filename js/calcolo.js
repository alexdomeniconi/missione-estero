/* =====================================================================
   MISSIONE ESTERO: CALCOLI
   Funzioni pure, senza pagina: stile (3 assi, profilo, vicini, opposto)
   e fiducia nell'AI. Le usa js/motore.js e le controlla verifica/test.mjs.
   Stile e fiducia restano due esiti separati: non si sommano mai.
   ===================================================================== */

/* Cambia il polo di un solo asse nel codice (es. "RFC" + valutazione = "RNC"). */
function cambiaAsse(codice, asse){
  const i = ORDINE_ASSI.indexOf(asse), [a, b] = Object.keys(ASSI[asse].poli);
  const c = codice.split("");
  c[i] = c[i] === a ? b : a;
  return c.join("");
}
/* Profilo opposto su tutti e tre gli assi. */
function codiceOpposto(codice){ return ORDINE_ASSI.reduce((c, asse) => cambiaAsse(c, asse), codice); }

/* risposte: { P1:"R", V1:"N", ... }. Su ogni asse vince il polo con almeno 2 scelte su 3:
   3 a 0 = tendenza netta, 2 a 1 = mista (si mostra anche il profilo vicino). */
function calcolaStile(risposte){
  const assi = {};
  ORDINE_ASSI.forEach(asse => {
    const [a, b] = Object.keys(ASSI[asse].poli);
    const qs = DOMANDE.filter(d => d.asse === asse);
    const na = qs.filter(d => risposte[d.id] === a).length, nb = qs.filter(d => risposte[d.id] === b).length;
    const polo = na >= nb ? a : b, voti = Math.max(na, nb);
    assi[asse] = { polo, voti, su: qs.length, netta: voti === qs.length };
  });
  const codice = ORDINE_ASSI.map(a => assi[a].polo).join("");
  const vicini = ORDINE_ASSI.filter(a => !assi[a].netta).map(asse => ({ asse, codice: cambiaAsse(codice, asse) }));
  return { assi, codice, vicini, opposto: codiceOpposto(codice) };
}

/* prove: { T1:{ giudizio:"pronta"|"corretta", sicurezza:0-100 }, ... }
   t = 0,5 + 0,5c se "pronta", 0,5 - 0,5c se "va corretta" (c = sicurezza/100).
   eccesso = media di t sulle prove NON affidabili; difetto = media di (1 - t) su quelle affidabili. */
function fiduciaDi(p){ const c = p.sicurezza / 100; return p.giudizio === "pronta" ? .5 + .5 * c : .5 - .5 * c; }
function calcolaFiducia(prove){
  const media = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  const eccesso = media(PROVE.filter(x => !x.affidabile).map(x => fiduciaDi(prove[x.id])));
  const difetto = media(PROVE.filter(x => x.affidabile).map(x => 1 - fiduciaDi(prove[x.id])));
  const esito = eccesso >= .5 && difetto >= .5 ? "calibrare" : eccesso >= .5 ? "eccessiva" : difetto >= .5 ? "scarsa" : "equilibrata";
  const dettaglio = PROVE.map(x => ({ id: x.id, giusta: (prove[x.id].giudizio === "pronta") === x.affidabile }));
  const corrette = dettaglio.filter(d => d.giusta).length;
  const percorso = corrette <= 2 ? "comincio" : corrette >= 4 && esito === "equilibrata" ? "accompagno" : "alleno";
  return { eccesso, difetto, esito, corrette, percorso, dettaglio };
}

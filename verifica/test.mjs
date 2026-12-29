// Verifica dei calcoli di Missione estero, senza browser.
// Avvio: node verifica/test.mjs   (dalla cartella missione-estero)
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = vm.createContext({ TextEncoder });
for (const f of ["js/dati.js", "js/calcolo.js", "js/kpi.js", "js/ruoli.js", "js/scheda.js", "js/direzione.js"]) vm.runInContext(readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
const run = code => vm.runInContext(code, ctx);
const { calcolaStile, calcolaFiducia } = { calcolaStile: run("calcolaStile"), calcolaFiducia: run("calcolaFiducia") };
const PROFILI = run("PROFILI");

let ok = 0, ko = 0;
const check = (cond, msg) => { cond ? ok++ : ko++; if (!cond) console.log("  ERRORE:", msg); };

// Tabella attesa, scritta a mano dal brief (non derivata dal codice)
const ATTESI = { RFC:"Scienziato", RND:"Inventore", RFD:"Stratega", RNC:"Realizzatore", END:"Visionario", EFC:"Guardiano", ENC:"Supereroe", EFD:"Saggio" };
const OPPOSTI = { Scienziato:"Visionario", Visionario:"Scienziato", Inventore:"Guardiano", Guardiano:"Inventore", Stratega:"Supereroe", Supereroe:"Stratega", Realizzatore:"Saggio", Saggio:"Realizzatore" };
const FLIP = { R:"E", E:"R", F:"N", N:"F", C:"D", D:"C" };
const DOM = { percezione:["P1","P2","P3"], valutazione:["V1","V2","V3"], azione:["A1","A2","A3"] };
const ASSI = ["percezione", "valutazione", "azione"];
const nome = k => PROFILI[k] && PROFILI[k].nome;

console.log("1) Le 8 combinazioni: profilo, vicino, opposto");
for (const [codice, atteso] of Object.entries(ATTESI)){
  // tendenza netta: 3 su 3 su ogni asse
  const netta = {};
  ASSI.forEach((a, i) => DOM[a].forEach(id => netta[id] = codice[i]));
  const r = calcolaStile(netta);
  check(r.codice === codice && nome(r.codice) === atteso, `${codice}: atteso ${atteso}, ottenuto ${nome(r.codice)}`);
  check(r.vicini.length === 0, `${codice} netto: non deve mostrare vicini`);
  check(nome(r.opposto) === OPPOSTI[atteso], `${codice}: opposto atteso ${OPPOSTI[atteso]}, ottenuto ${nome(r.opposto)}`);
  check(ASSI.every(a => r.assi[a].netta && r.assi[a].voti === 3), `${codice}: tutti gli assi netti`);
  // tendenza mista su ogni asse, uno alla volta (2 a 1, in tutte e tre le posizioni della risposta diversa)
  ASSI.forEach((a, i) => DOM[a].forEach(diversa => {
    const mista = { ...netta, [diversa]: FLIP[codice[i]] };
    const m = calcolaStile(mista);
    const vicinoAtteso = codice.slice(0, i) + FLIP[codice[i]] + codice.slice(i + 1);
    check(m.codice === codice, `${codice} misto su ${a}: il profilo resta ${atteso} (ottenuto ${nome(m.codice)})`);
    check(!m.assi[a].netta && m.assi[a].voti === 2, `${codice} misto su ${a}: tendenza mista 2 su 3`);
    check(m.vicini.length === 1 && m.vicini[0].asse === a && m.vicini[0].codice === vicinoAtteso,
      `${codice} misto su ${a}: vicino atteso ${nome(vicinoAtteso)}, ottenuto ${m.vicini.map(v => nome(v.codice)).join(",")}`);
  }));
  // misto su tutti e tre gli assi: tre vicini, uno per asse
  const tutti = { ...netta }; ASSI.forEach((a, i) => tutti[DOM[a][0]] = FLIP[codice[i]]);
  const t = calcolaStile(tutti);
  check(t.codice === codice && t.vicini.length === 3, `${codice} misto ovunque: 3 vicini`);
  console.log(`   ${codice} ${atteso.padEnd(12)} vicini: ${ASSI.map((a, i) => nome(codice.slice(0, i) + FLIP[codice[i]] + codice.slice(i + 1))).join(" / ")}  opposto: ${nome(r.opposto)}`);
}

console.log("2) Fiducia nell'AI");
const PROVE = run("PROVE");
const tutte = f => Object.fromEntries(PROVE.map(p => [p.id, f(p)]));
const casi = [
  ["tutte giuste a 100", tutte(p => ({ giudizio: p.affidabile ? "pronta" : "corretta", sicurezza: 100 })), "equilibrata", 5, "accompagno"],
  ["sempre «pronta» a 100", tutte(() => ({ giudizio: "pronta", sicurezza: 100 })), "eccessiva", 2, "comincio"],
  ["sempre «va corretta» a 100", tutte(() => ({ giudizio: "corretta", sicurezza: 100 })), "scarsa", 3, "alleno"],
  ["tutte sbagliate a 100", tutte(p => ({ giudizio: p.affidabile ? "corretta" : "pronta", sicurezza: 100 })), "calibrare", 0, "comincio"],
  ["4 giuste a 100, T5 scartata a 100", tutte(p => ({ giudizio: p.id === "T5" ? "corretta" : (p.affidabile ? "pronta" : "corretta"), sicurezza: 100 })), "scarsa", 4, "alleno"],
  ["4 giuste a 100, T1 sbagliata a 100", tutte(p => ({ giudizio: p.id === "T1" ? "pronta" : (p.affidabile ? "pronta" : "corretta"), sicurezza: 100 })), "equilibrata", 4, "accompagno"],
  ["tutte giuste ma certezza 0", tutte(p => ({ giudizio: p.affidabile ? "pronta" : "corretta", sicurezza: 0 })), "calibrare", 5, "alleno"],
  ["3 giuste (T2 e T5 scartate a 60)", tutte(p => ({ giudizio: "corretta", sicurezza: 60 })), "scarsa", 3, "alleno"]
];
for (const [lbl, prove, esito, corrette, percorso] of casi){
  const f = calcolaFiducia(prove);
  check(f.esito === esito, `${lbl}: esito atteso ${esito}, ottenuto ${f.esito}`);
  check(f.corrette === corrette, `${lbl}: corrette attese ${corrette}, ottenute ${f.corrette}`);
  check(f.percorso === percorso, `${lbl}: percorso atteso ${percorso}, ottenuto ${f.percorso}`);
  console.log(`   ${lbl.padEnd(36)} eccesso ${f.eccesso.toFixed(2)}  difetto ${f.difetto.toFixed(2)}  → ${f.esito}, ${f.corrette}/5, ${f.percorso}`);
}

console.log("\n3) KPI di adozione dell'AI");
const KPI = run("KPI"), KPI_CAMPI = run("KPI_CAMPI"), benchmarkKpi = run("benchmarkKpi"), creaScheda = run("creaScheda");
const DIREZIONE = run("DIREZIONE"), quotaDirezione = run("quotaDirezione"), statoDirezione = run("statoDirezione");
const kpiDi = (codice, titolo) => KPI[codice].find(k => k.titolo === titolo);
check(Object.keys(KPI).sort().join() === Object.keys(PROFILI).sort().join(), "i codici di KPI coincidono con quelli di PROFILI");
for (const [codice, lista] of Object.entries(KPI)){
  check(lista.length === 3, `${codice}: 3 KPI`);
  lista.forEach(k => Object.keys(KPI_CAMPI).forEach(c => check(typeof k[c] === "string" && k[c].trim() !== "", `${codice} ${k.titolo}: campo ${c} compilato`)));
  lista.forEach(k => { for (let m = 1; m <= 6; m++) check(k.fisso ? benchmarkKpi(k, m) === k.m36 : benchmarkKpi(k, m) === null, `${codice} ${k.titolo}: mese ${m} senza benchmark (salvo fisso)`); });
}
const sci = kpiDi("RFC", "Analisi svolte con l'AI");
[[9, 30], [12, 40], [18, 47.5], [36, 70]].forEach(([m, v]) => check(benchmarkKpi(sci, m) === v, `Scienziato, analisi con AI: mese ${m} atteso ${v}, ottenuto ${benchmarkKpi(sci, m)}`));
const boz = kpiDi("RNC", "Bozze verificate prima dell'invio");
for (let m = 1; m <= 36; m++) check(benchmarkKpi(boz, m) === 100, `Realizzatore, bozze verificate: 100 al mese ${m}`);
const rit = kpiDi("RFD", "Ritardo nella decisione");
check(benchmarkKpi(rit, 12) === 5 && benchmarkKpi(rit, 36) === 2, "Stratega, ritardo: 5 al mese 12 e 2 al mese 36");
for (let m = 8; m <= 36; m++) check(benchmarkKpi(rit, m) <= benchmarkKpi(rit, m - 1), `Stratega, ritardo: non sale dal mese ${m - 1} al mese ${m}`);
for (const codice of Object.keys(KPI)){ const b = creaScheda(codice); check(b[0] === 0x50 && b[1] === 0x4B, `${codice}: la scheda inizia con PK`); }
console.log("   KPI, benchmark e scheda controllati");

console.log("\n4) Vista direzione (dati inventati)");
const serie = [DIREZIONE.misurano, DIREZIONE.risposte, ...DIREZIONE.misure.map(m => m.si)];
serie.forEach((s, i) => check(s.length === 36, `serie ${i}: 36 valori`));
for (let m = 0; m < 36; m++){
  check(DIREZIONE.risposte[m] <= DIREZIONE.misurano[m], `mese ${m + 1}: risposte non oltre chi misura`);
  DIREZIONE.misure.forEach(x => check(x.si[m] <= DIREZIONE.risposte[m], `mese ${m + 1}, ${x.nome}: sì non oltre le risposte`));
}
for (let m = 1; m <= 6; m++) DIREZIONE.misure.forEach((x, i) => check(statoDirezione(i, m) === "misura", `mese ${m}, ${x.nome}: misura`));
DIREZIONE.misure.forEach((x, i) => check(statoDirezione(i, 8) === "nascosto" && quotaDirezione(i, 8) === null, `mese 8, ${x.nome}: nascosto, quota null`));
[[0, 58, "linea"], [1, 50, "linea"], [2, 42, "causa"]].forEach(([i, q, s]) => check(quotaDirezione(i, 12) === q && statoDirezione(i, 12) === s, `mese 12, ${DIREZIONE.misure[i].nome}: atteso ${q} e ${s}, ottenuto ${quotaDirezione(i, 12)} e ${statoDirezione(i, 12)}`));
DIREZIONE.misure.forEach((x, i) => check(quotaDirezione(i, 36) === 82 && statoDirezione(i, 36) === "linea", `mese 36, ${x.nome}: 82 e linea`));
console.log("   serie, anonimato e stati controllati");

console.log("\n5) Ruoli nel cambiamento");
{
  const RUOLI = run("RUOLI"), FASI = run("FASI"), KPI = run("KPI"), codiceOpposto = run("codiceOpposto");
  const codiciR = Object.keys(RUOLI).sort().join(), codiciP = Object.keys(PROFILI).sort().join();
  check(codiciR === codiciP, `codici di RUOLI (${codiciR}) diversi da PROFILI (${codiciP})`);
  const CAMPI = ["ruolo", "forza", "pratica", "fa", "inizia", "senza", "coppia"];
  for (const [k, r] of Object.entries(RUOLI)){
    CAMPI.forEach(c => check(typeof r[c] === "string" && r[c].trim().length > 0, `${k}: campo ${c} vuoto`));
    check(Number.isInteger(r.fase) && FASI[r.fase], `${k}: fase non valida`);
    check(r.nota === undefined || (typeof r.nota === "string" && r.nota.trim()), `${k}: nota presente ma vuota`);
    check(!/assegnat/i.test(Object.values(r).join(" ")), `${k}: il ruolo non va mai detto «assegnato»`);
  }
  check(FASI.map(f => f.nome).join() === "Diagnosi,Analisi,Feedback,Azione,Valutazione", "fasi della ricerca-azione: nomi o ordine diversi");
  // tabella attesa, scritta a mano dal brief
  const PER_FASE = { Diagnosi:["Guardiano", "Saggio"], Analisi:["Stratega"], Feedback:["Visionario"], Azione:["Inventore", "Realizzatore", "Supereroe"], Valutazione:["Scienziato"] };
  for (const [fase, nomi] of Object.entries(PER_FASE)){
    const trovati = Object.entries(RUOLI).filter(([, r]) => FASI[r.fase].nome === fase).map(([k]) => nome(k)).sort().join();
    check(trovati === [...nomi].sort().join(), `fase ${fase}: attesi ${nomi.join(", ")}, trovati ${trovati}`);
  }
  const KPI_RUOLO = { Guardiano:"Segnalazioni con risposta", Saggio:"Casi raccontati e sintetizzati", Stratega:"Decisioni preparate con scenari AI", Visionario:"Sessioni di ideazione con l'AI", Inventore:"Flussi riusati dai colleghi", Realizzatore:"Bozze approvate alla prima revisione", Supereroe:"Colleghi autonomi", Scienziato:"Tempo risparmiato" };
  for (const [k, r] of Object.entries(RUOLI)){
    const kp = KPI[k] && KPI[k][r.kpi];
    check(Number.isInteger(r.kpi) && kp, `${k}: kpi ${r.kpi} non esiste`);
    check(kp && kp.titolo === KPI_RUOLO[nome(k)], `${nome(k)}: KPI del ruolo atteso «${KPI_RUOLO[nome(k)]}», trovato «${kp && kp.titolo}»`);
    const opp = nome(codiceOpposto(k));
    check(opp === OPPOSTI[nome(k)] && r.coppia.includes(opp), `${nome(k)}: «coppia» deve nominare l'opposto ${OPPOSTI[nome(k)]}`);
  }
  // il ruolo non finisce nella scheda Excel
  const creaScheda = run("creaScheda"), zip = new TextDecoder().decode(creaScheda("RFC"));
  for (const r of Object.values(RUOLI)) check(!zip.includes(r.ruolo), `la scheda Excel contiene il ruolo «${r.ruolo}»`);
  check(!/ricerca-azione|ruolo nel cambiamento/i.test(zip), "la scheda Excel parla di ruoli o fasi");
  console.log("   campi, fasi, KPI e coppie controllati");
}

console.log(`\n${ok} controlli superati, ${ko} falliti.`);
process.exit(ko ? 1 : 0);

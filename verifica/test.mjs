// Verifica dei calcoli di Missione estero, senza browser.
// Avvio: node verifica/test.mjs   (dalla cartella missione-estero)
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = vm.createContext({});
for (const f of ["js/dati.js", "js/calcolo.js"]) vm.runInContext(readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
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

console.log(`\n${ok} controlli superati, ${ko} falliti.`);
process.exit(ko ? 1 : 0);

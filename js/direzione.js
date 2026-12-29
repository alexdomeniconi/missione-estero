/* =====================================================================
   MISSIONE ESTERO: VISTA DIREZIONE (DATI INVENTATI)
   Totali aziendali di esempio per 25 persone, mese per mese (1-36).
   Nessun dato per profilo o per persona, nessuna risposta di chi gioca.
   ===================================================================== */
const DIREZIONE = {
  persone:25,
  minimo:5,   // sotto 5 risposte la percentuale non si mostra
  /* persone che hanno iniziato: gruppi al mese 1 (5), 4 (10) e 7 (10) */
  misurano:[5,5,5,15,15,15,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25],
  /* moduli anonimi di chi ha superato il sesto mese personale */
  risposte:[0,0,0,0,0,0,5,4,5,13,14,12,22,21,23,20,22,23,21,19,20,22,21,23,22,20,21,22,23,21,22,23,20,22,23,22],
  /* quanti hanno risposto "obiettivo raggiunto" */
  misure:[
    { nome:"Uso", domanda:"Quanti raggiungono il proprio obiettivo sull'uso dell'AI?",
      azione:"Controlla se le persone hanno tempo e accesso agli strumenti.",
      si:[0,0,0,0,0,0,2,2,3,7,7,7,13,13,14,12,13,14,14,13,14,15,14,16,16,15,16,17,17,16,17,19,17,19,19,18] },
    { nome:"Qualità", domanda:"Quanti raggiungono il proprio obiettivo sulla qualità dei risultati?",
      azione:"Organizza un confronto tra junior e senior su casi reali.",
      si:[0,0,0,0,0,0,2,2,2,5,6,6,10,10,12,11,12,12,13,12,12,14,14,15,14,14,16,16,17,17,18,18,16,19,20,18] },
    { nome:"Attenzione", domanda:"Quanti tengono sotto controllo il proprio punto di attenzione?",
      azione:"Chiedi al gruppo che cosa ostacola i controlli e semplifica le regole.",
      si:[0,0,0,0,0,0,2,1,2,5,6,5,9,10,10,9,11,11,11,11,11,13,13,14,15,13,14,16,16,15,17,17,16,17,18,18] }
  ],
  /* Benchmark aziendale: quota di persone in linea. Valori ipotetici, stessa regola dei KPI personali. */
  benchmark:{ unita:"%", p:40, m12:50, m36:80 }
};
/* Percentuale del mese; null se le risposte sono meno del minimo. */
function quotaDirezione(i, mese){
  const n = DIREZIONE.risposte[mese - 1];
  return n < DIREZIONE.minimo ? null : Math.round(100 * DIREZIONE.misure[i].si[mese - 1] / n);
}
/* "misura" (mesi 1-6), "nascosto" (poche risposte), "linea", "sotto", "causa" (sotto da almeno 3 mesi di fila). */
function statoDirezione(i, mese){
  if (mese <= 6) return "misura";
  if (quotaDirezione(i, mese) === null) return "nascosto";
  const sotto = m => m > 6 && quotaDirezione(i, m) !== null && quotaDirezione(i, m) < benchmarkKpi(DIREZIONE.benchmark, m);
  if (!sotto(mese)) return "linea";
  return sotto(mese - 1) && sotto(mese - 2) ? "causa" : "sotto";
}

/* =====================================================================
   MISSIONE ESTERO: KPI DI ADOZIONE DELL'AI
   Tre KPI per profilo (uso, qualità, attenzione) e benchmark del mese.
   I valori di partenza sono esempi. I valori ai mesi 12 e 36 sono ipotesi.
   ===================================================================== */

/* tipo: rapporto = a / b in %, media = a / b, somma3 = somma di a negli ultimi 3 mesi,
         media3 = media mensile di a negli ultimi 3 mesi.
   p = partenza di esempio, m12 e m36 = obiettivi, giu = meglio se basso,
   intero = conteggio, fisso = stesso valore dal mese 1. */
const KPI_TIPI = ["Uso", "Qualità", "Attenzione"];
const KPI_CAMPI = { obiettivo:"Obiettivo", titolo:"Titolo", descrizione:"Descrizione", metrica:"Metriche [unità]", raccolta:"Come raccoglierlo" };
const KPI = {
  RFC:[
    { titolo:"Analisi svolte con l'AI", obiettivo:"Portare l'AI nelle analisi abituali",
      descrizione:"Quota di analisi in cui l'AI ha dato un contributo", metrica:"Analisi con AI / analisi totali [%]",
      raccolta:"Scheda personale", tipo:"rapporto", unita:"%", a:"Analisi con AI", b:"Analisi totali", p:20, m12:40, m36:70 },
    { titolo:"Tempo risparmiato", obiettivo:"Ottenere un vantaggio misurabile a parità di qualità",
      descrizione:"Differenza di tempo, revisione compresa, tra la stessa analisi senza e con l'AI", metrica:"(Minuti senza AI − minuti con AI) / minuti senza AI [%]",
      raccolta:"Un confronto al mese cronometrato", tipo:"rapporto", unita:"%", a:"Minuti risparmiati", b:"Minuti senza AI", p:5, m12:15, m36:30 },
    { titolo:"Confronti chiusi in tempo", obiettivo:"Decidere anche con prove sufficienti, non perfette",
      descrizione:"Confronti con e senza AI che finiscono con una decisione: adotto o scarto", metrica:"Confronti decisi entro 10 giorni lavorativi / confronti avviati [%]",
      raccolta:"Data di avvio e di decisione sulla scheda", tipo:"rapporto", unita:"%", a:"Confronti decisi in tempo", b:"Confronti avviati", p:50, m12:70, m36:90 } ],
  RND:[
    { titolo:"Nuovi flussi provati", obiettivo:"Sperimentare nuovi modi di lavorare con l'AI",
      descrizione:"Nuovi procedimenti con l'AI provati su un lavoro reale", metrica:"Flussi provati negli ultimi 3 mesi [n.]",
      raccolta:"Scheda personale", tipo:"somma3", unita:"in 3 mesi", intero:true, a:"Flussi provati", p:1, m12:2, m36:3 },
    { titolo:"Flussi riusati dai colleghi", obiettivo:"Creare soluzioni utili anche agli altri",
      descrizione:"Flussi adottati da almeno un collega", metrica:"Flussi riusati entro 60 giorni / flussi provati [%]",
      raccolta:"Conferma del collega che lo riusa", tipo:"rapporto", unita:"%", a:"Flussi riusati", b:"Flussi provati", p:10, m12:30, m36:50 },
    { titolo:"Flussi documentati", obiettivo:"Rendere ripetibile ciò che funziona",
      descrizione:"Flussi con una pagina su scopo, passaggi, limiti e dati ammessi", metrica:"Flussi documentati / flussi provati [%]",
      raccolta:"Cartella condivisa delle pagine, circa 20 minuti a flusso", tipo:"rapporto", unita:"%", a:"Flussi documentati", b:"Flussi provati", p:40, m12:80, m36:100 } ],
  RFD:[
    { titolo:"Decisioni preparate con scenari AI", obiettivo:"Usare l'AI per ragionare sul lungo periodo",
      descrizione:"Decisioni di mercato o di progetto precedute da almeno due scenari costruiti con l'AI", metrica:"Decisioni con scenari AI / decisioni totali [%]",
      raccolta:"Scheda personale", tipo:"rapporto", unita:"%", a:"Decisioni con scenari AI", b:"Decisioni totali", p:15, m12:40, m36:70 },
    { titolo:"Ipotesi con fonte verificata", obiettivo:"Basare gli scenari su informazioni affidabili",
      descrizione:"Ipotesi degli scenari controllate sulla fonte originale", metrica:"Ipotesi verificate / ipotesi usate [%]",
      raccolta:"Elenco delle fonti in fondo allo scenario", tipo:"rapporto", unita:"%", a:"Ipotesi verificate", b:"Ipotesi usate", p:60, m12:85, m36:95 },
    { titolo:"Ritardo nella decisione", obiettivo:"Arrivare alla decisione nei tempi previsti",
      descrizione:"Giorni tra la data fissata per decidere e quella effettiva", metrica:"Media dei giorni di ritardo [giorni]",
      raccolta:"Data prevista e data effettiva sulla scheda", tipo:"media", unita:"giorni", giu:true, a:"Giorni di ritardo totali", b:"Decisioni prese", p:12, m12:5, m36:2 } ],
  RNC:[
    { titolo:"Offerte preparate con l'AI", obiettivo:"Preparare le offerte più in fretta",
      descrizione:"Offerte la cui prima bozza nasce con l'AI", metrica:"Offerte con bozza AI / offerte totali [%]",
      raccolta:"Scheda personale", tipo:"rapporto", unita:"%", a:"Offerte con bozza AI", b:"Offerte totali", p:20, m12:50, m36:80 },
    { titolo:"Bozze approvate alla prima revisione", obiettivo:"Essere veloci senza abbassare la qualità",
      descrizione:"Bozze che il senior approva con sole correzioni minori", metrica:"Bozze approvate alla prima revisione / bozze riviste [%]",
      raccolta:"Esito della revisione del senior, già prevista", tipo:"rapporto", unita:"%", a:"Bozze approvate subito", b:"Bozze riviste", p:40, m12:60, m36:80 },
    { titolo:"Bozze verificate prima dell'invio", obiettivo:"Non far arrivare errori dell'AI al cliente",
      descrizione:"Bozze controllate su numeri, fonti e impegni presi", metrica:"Bozze verificate / bozze inviate [%]",
      raccolta:"Lista di tre controlli, circa 10 minuti a bozza", tipo:"rapporto", unita:"%", fisso:true, a:"Bozze verificate", b:"Bozze inviate", p:100, m12:100, m36:100 } ],
  END:[
    { titolo:"Sessioni di ideazione con l'AI", obiettivo:"Usare l'AI per immaginare servizi insieme agli altri",
      descrizione:"Incontri con almeno un collega in cui l'AI aiuta a generare idee", metrica:"Sessioni al mese [n.]",
      raccolta:"Scheda personale, circa un'ora a sessione", tipo:"media3", unita:"al mese", intero:true, a:"Sessioni", p:0, m12:1, m36:2 },
    { titolo:"Idee portate alla prova", obiettivo:"Trasformare le idee in prove concrete",
      descrizione:"Idee provate su un progetto o con un cliente", metrica:"Idee provate entro 90 giorni / idee proposte [%]",
      raccolta:"Elenco delle idee con data ed esito", tipo:"rapporto", unita:"%", a:"Idee provate", b:"Idee proposte", p:5, m12:20, m36:35 },
    { titolo:"Idee sostenute da dati", obiettivo:"Dare una base di dati alle idee",
      descrizione:"Idee accompagnate da almeno due dati controllati sulla fonte", metrica:"Idee con due dati verificati / idee proposte [%]",
      raccolta:"Dati e fonti nell'elenco delle idee", tipo:"rapporto", unita:"%", a:"Idee con due dati", b:"Idee proposte", p:40, m12:70, m36:90 } ],
  EFC:[
    { titolo:"Attività ricorrenti con l'AI", obiettivo:"Adottare l'AI un passo alla volta, su casi sicuri",
      descrizione:"Attività abituali svolte con l'AI seguendo una procedura scritta", metrica:"Attività ricorrenti con AI / attività ricorrenti elencate all'inizio [%]",
      raccolta:"Elenco iniziale delle attività, poi scheda", tipo:"rapporto", unita:"%", a:"Attività con AI", b:"Attività in elenco", p:10, m12:30, m36:60 },
    { titolo:"Dati classificati bene", obiettivo:"Proteggere clienti e colleghi",
      descrizione:"Richieste all'AI con il colore giusto del semaforo dei dati", metrica:"Richieste classificate bene / richieste controllate [%]",
      raccolta:"Un collega scelto da te ne controlla 5 al mese, circa 15 minuti", tipo:"rapporto", unita:"%", a:"Richieste classificate bene", b:"Richieste controllate", p:75, m12:90, m36:98 },
    { titolo:"Segnalazioni con risposta", obiettivo:"Trasformare i dubbi in regole utili a tutti",
      descrizione:"Rischi segnalati che ricevono una risposta scritta o cambiano una regola", metrica:"Segnalazioni con risposta entro 30 giorni / segnalazioni [%]",
      raccolta:"Registro condiviso delle segnalazioni", tipo:"rapporto", unita:"%", a:"Segnalazioni con risposta", b:"Segnalazioni", p:40, m12:70, m36:90,
      nota:"Dipende anche dal referente AI, che deve rispondere." } ],
  ENC:[
    { titolo:"Colleghi aiutati", obiettivo:"Diffondere l'AI aiutando i colleghi",
      descrizione:"Colleghi affiancati su un problema reale risolto con l'AI", metrica:"Colleghi aiutati al mese [n.]",
      raccolta:"Scheda personale", tipo:"media3", unita:"al mese", intero:true, a:"Colleghi aiutati", p:1, m12:2, m36:3 },
    { titolo:"Colleghi autonomi", obiettivo:"Rendere gli altri autonomi",
      descrizione:"Colleghi che ripetono l'attività da soli", metrica:"Colleghi autonomi entro 30 giorni / colleghi aiutati [%]",
      raccolta:"Una domanda al collega dopo 30 giorni", tipo:"rapporto", unita:"%", a:"Colleghi autonomi", b:"Colleghi aiutati", p:25, m12:50, m36:75 },
    { titolo:"Ore di supporto", obiettivo:"Aiutare senza trascurare il proprio lavoro",
      descrizione:"Tempo dedicato ad aiutare gli altri con l'AI", metrica:"Ore di supporto al mese [ore]",
      raccolta:"Scheda personale", tipo:"media3", unita:"ore al mese", giu:true, a:"Ore di supporto", p:10, m12:6, m36:4 } ],
  EFD:[
    { titolo:"Casi raccontati e sintetizzati", obiettivo:"Trasmettere l'esperienza dei progetti passati",
      descrizione:"Progetti chiusi raccontati da te e sintetizzati dall'AI", metrica:"Casi sintetizzati negli ultimi 3 mesi [n.]",
      raccolta:"Archivio dell'AI locale, circa un'ora a caso", tipo:"somma3", unita:"in 3 mesi", intero:true, a:"Casi sintetizzati", p:1, m12:2, m36:3,
      nota:"Solo con l'AI locale. Finché non è attiva, usa casi resi anonimi." },
    { titolo:"Schede giudicate utili", obiettivo:"Rendere l'esperienza chiara e fedele ai fatti",
      descrizione:"Giudizio dei colleghi sulle schede ricavate dai casi", metrica:"Voti 4 o 5 su 5 / voti ricevuti [%]",
      raccolta:"Voto da 1 a 5 a fine lettura", tipo:"rapporto", unita:"%", a:"Voti 4 o 5", b:"Voti ricevuti", p:50, m12:70, m36:85 },
    { titolo:"Lezioni applicate", obiettivo:"Far entrare l'esperienza nei progetti attivi",
      descrizione:"Casi la cui lezione viene usata in un progetto attivo", metrica:"Casi usati entro 60 giorni / casi sintetizzati [%]",
      raccolta:"Nota nel progetto che usa il caso", tipo:"rapporto", unita:"%", a:"Casi usati", b:"Casi sintetizzati", p:15, m12:40, m36:60 } ]
};

/* Benchmark del mese, se ogni obiettivo semestrale viene raggiunto. null = mesi 1-6, si misura e basta. */
function benchmarkKpi(k, mese){
  if (k.fisso) return k.m36;
  if (mese <= 6) return null;
  const v = mese <= 12 ? k.p + (k.m12 - k.p) * (mese - 6) / 6 : k.m12 + (k.m36 - k.m12) * (mese - 12) / 24;
  return k.intero ? Math.max(1, Math.round(v)) : Math.round(v * 10) / 10;
}
/* "47,5%", "massimo 5 giorni", "2 in 3 mesi". */
function testoBenchmark(k, v){
  const n = String(v).replace(".", ",");
  return (k.giu ? "massimo " : "") + (k.unita === "%" ? n + "%" : n + " " + k.unita);
}
/* Prossima revisione semestrale: 6, 12, 18, 24, 30, 36. */
function prossimaRevisione(mese){ return Math.min(36, Math.max(6, Math.ceil(mese / 6) * 6)); }

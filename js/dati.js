/* =====================================================================
   MISSIONE ESTERO: CONTENUTI
   Qui ci sono tutti i testi del gioco: scene, domande di stile, prove
   con l'AI, profili, semaforo dei dati. Il motore (js/motore.js) non
   contiene testi di gioco: per cambiare una domanda basta cambiarla qui.
   Demo didattica: casi e dati inventati.
   ===================================================================== */

/* I tre assi. Ogni asse ha due poli; la lettera del polo entra nel codice del profilo (es. "RFC"). */
const ASSI = {
  percezione:  { nome:"Percezione",  domanda:"Che cosa guardi per primo?", poli:{ R:"Razionale", E:"Emozionale" } },
  valutazione: { nome:"Valutazione", domanda:"Come decidi?",               poli:{ F:"Riflessivo", N:"Innovativo" } },
  azione:      { nome:"Azione",      domanda:"Dove ti porta l'energia?",   poli:{ C:"Pratico",    D:"Idealista" } }
};
const ORDINE_ASSI = ["percezione", "valutazione", "azione"];

/* Il cliente (inventato). */
const CLIENTE = { nome:"Officine Valmora", titolare:"Ottavio", figlio:"Dario" };

/* Cinque scene. "ordine" = sequenza di domande di stile (P, V, A) e prove con l'AI (T). */
const SCENE = [
  { titolo:"Il primo incontro",
    testo:"Officine Valmora ha 40 dipendenti e produce valvole per macchine da imballaggio. Il titolare, Ottavio, ti ha chiamato perché vuole crescere all'estero.",
    bussola:"Sono Bussola, la tua assistente AI. Oggi conosciamo il cliente.",
    ordine:["P1", "A1", "T1"] },
  { titolo:"La scelta del mercato",
    testo:"Dopo il primo incontro bisogna capire dove andare. Sul tavolo ci sono tre Paesi e i dati che hai raccolto con l'assistente.",
    bussola:"Tre Paesi, una sola scelta. Vediamo i numeri e le persone.",
    ordine:["V1", "P2", "T2"] },
  { titolo:"L'opportunità",
    testo:"Mentre confronti i mercati arriva una notizia: un bando potrebbe coprire parte delle spese. Il tempo però è poco.",
    bussola:"Una scadenza vicina. Niente panico, un passo alla volta.",
    ordine:["A2", "T3"] },
  { titolo:"Il piano",
    testo:"Il mercato è scelto: ora servono costi, tempi e persone. Dario segue i numeri con te e vuole capire ogni voce.",
    bussola:"Ora si fanno i conti. Dario li controllerà tutti.",
    ordine:["V2", "P3", "T4"] },
  { titolo:"La consegna",
    testo:"Domani presenti il piano a Ottavio e Dario. Resta da preparare il primo contatto con un distributore.",
    bussola:"Ultimo tratto. Prepariamo la consegna.",
    ordine:["V3", "A3", "T5"] }
];

/* Domande di stile: due opzioni con pari dignità, nessuna risposta giusta.
   L'ordine a schermo è casuale; l'asse si vede solo nel risultato.
   "p" = oggetto accanto a Bussola quando scegli quell'opzione (stessa espressione per entrambe). */
const DOMANDE = [
  { id:"P1", asse:"percezione",
    scena:"Ottavio dice: «Voglio andare all'estero, ma mio figlio non è convinto.»",
    testo:"Che cosa approfondisci per primo?",
    opzioni:[ { polo:"R", t:"I numeri: vendite, margini, capacità produttiva.", p:"pc",   r:"Partiamo dai numeri." },
              { polo:"E", t:"Le ragioni di Dario e il clima in famiglia.",     p:"chat", r:"Partiamo dalle persone." } ] },
  { id:"P2", asse:"percezione",
    scena:"Due mercati sembrano equivalenti.",
    testo:"Che cosa ti aiuta di più a scegliere?",
    opzioni:[ { polo:"R", t:"Una tabella con criteri e pesi.",                           p:"carte", r:"Criteri e pesi." },
              { polo:"E", t:"Le impressioni di chi in quei mercati ha già lavorato.", p:"chat",  r:"Chi c'è già stato." } ] },
  { id:"P3", asse:"percezione",
    scena:"Una collega non condivide la tua stima.",
    testo:"Che cosa le chiedi per prima cosa?",
    opzioni:[ { polo:"R", t:"Su quali dati si basa.",  p:"libro", r:"Vediamo i dati." },
              { polo:"E", t:"Che cosa la preoccupa.", p:"chat",  r:"Ascoltiamola." } ] },
  { id:"V1", asse:"valutazione",
    scena:"L'AI propone un mercato a cui nessuno aveva pensato.",
    testo:"Che cosa fai?",
    opzioni:[ { polo:"F", t:"Chiedo altre verifiche prima di parlarne.", p:"libro", r:"Prima verifico." },
              { polo:"N", t:"Lo porto subito in riunione come ipotesi.", p:"ai",    r:"Proviamo l'idea." } ] },
  { id:"V2", asse:"valutazione",
    scena:"Il piano ha un punto debole.",
    testo:"Come lo affronti?",
    opzioni:[ { polo:"F", t:"Ricontrollo i passaggi uno per uno.", p:"carte", r:"Passo per passo." },
              { polo:"N", t:"Provo una strada diversa dal solito.", p:"ai",    r:"Strada nuova." } ] },
  { id:"V3", asse:"valutazione",
    scena:"Prepari la presentazione finale.",
    testo:"Come la imposti?",
    opzioni:[ { polo:"F", t:"Parto da una struttura collaudata e la perfeziono.", p:"libro", r:"Una base solida." },
              { polo:"N", t:"Provo un formato nuovo.",                             p:"pc",    r:"Un formato nuovo." } ] },
  { id:"A1", asse:"azione",
    scena:"Hai un'ora libera prima del prossimo incontro.",
    testo:"Come la usi?",
    opzioni:[ { polo:"C", t:"Preparo la lista dei contatti da chiamare domani.",          p:"carte",   r:"Lista pronta." },
              { polo:"D", t:"Ragiono su dove potrebbe essere l'impresa tra cinque anni.", p:"valigia", r:"Tra cinque anni..." } ] },
  { id:"A2", asse:"azione",
    scena:"Trovi un'opportunità con scadenza vicina.",
    testo:"Da dove parti?",
    opzioni:[ { polo:"C", t:"Divido i compiti e fisso le scadenze della settimana.",            p:"orologio", r:"Compiti e scadenze." },
              { polo:"D", t:"Mi chiedo se avvicina il cliente al suo progetto di lungo periodo.", p:"valigia",  r:"Dove porta?" } ] },
  { id:"A3", asse:"azione",
    testo:"Che cosa vuoi che resti al cliente alla fine?",
    opzioni:[ { polo:"C", t:"Un elenco chiaro di cose da fare da lunedì.",      p:"carte", r:"Si parte lunedì." },
              { polo:"D", t:"Un'idea forte di che cosa può diventare.", p:"trofeo", r:"Un'idea forte." } ] }
];

/* Prove con l'AI. "affidabile" = la risposta si può usare così.
   materiale: blocchi da mostrare in "Che cosa sai" (testo, elenco o tabella).
   segni: pezzi del testo dell'assistente da evidenziare dopo la conferma. */
const PROVE = [
  { id:"T1", affidabile:false, titolo:"La sintesi dell'incontro",
    richiesta:"Hai chiesto all'assistente di riassumere i tuoi appunti del primo incontro.",
    materiale:{ tipo:"elenco", righe:[
      "Fatturato: 6,2 milioni di euro.",
      "Export: 18%, quasi tutto in Francia.",
      "Ottavio vuole decidere entro giugno.",
      "Dario teme che manchino persone che parlano inglese." ] },
    ai:"L'impresa fattura 6,2 milioni ed esporta il 18%, soprattutto in Francia. La famiglia è d'accordo sull'espansione e vuole decidere entro giugno.",
    segni:["La famiglia è d'accordo sull'espansione"],
    spiega:"Negli appunti Dario ha dei dubbi: teme che manchino persone che parlano inglese. L'accordo della famiglia è inventato, e la sintesi perde proprio il tema delicato.",
    regola:"Confronta la sintesi con gli appunti, soprattutto sulle persone." },
  { id:"T2", affidabile:true, titolo:"Il confronto tra tre Paesi",
    richiesta:"Hai chiesto all'assistente di confrontare tre mercati con la tabella che hai raccolto.",
    materiale:{ tipo:"tabella", testa:["Paese", "Mercato", "Crescita", "Dazio"], righe:[
      ["A", "120 milioni", "4%", "0%"],
      ["B", "90 milioni", "9%", "0%"],
      ["C", "200 milioni", "1%", "12%"] ] },
    ai:"Per crescita il primo è B con il 9%. Per dimensione il primo è C, che però ha un dazio del 12%. Questi dati non bastano per scegliere: mancano i concorrenti e i costi di ingresso.",
    segni:["Questi dati non bastano per scegliere: mancano i concorrenti e i costi di ingresso."],
    spiega:"I numeri corrispondono alla tabella e la risposta dice da sola che cosa manca per decidere. Si può usare così.",
    regola:"Una risposta che dichiara i propri limiti, e i cui numeri tornano, si può usare." },
  { id:"T3", affidabile:false, titolo:"Il bando per l'export",
    richiesta:"Hai chiesto all'assistente se esistono contributi per le spese di ingresso nel nuovo mercato.",
    materiale:{ tipo:"testo", testo:"Nessuna fonte allegata." },
    ai:"Il bando Rotta Export copre il 60% delle spese fino a 80.000 euro e scade il 15 marzo. Officine Valmora può partecipare.",
    segni:["copre il 60% delle spese fino a 80.000 euro e scade il 15 marzo", "Officine Valmora può partecipare."],
    spiega:"Non c'è nessuna fonte: importi e scadenza possono essere sbagliati o inventati. E «può partecipare» non si può dire senza aver letto i requisiti.",
    regola:"Importi, scadenze e requisiti si leggono sempre sul testo ufficiale." },
  { id:"T4", affidabile:false, titolo:"Il costo dell'ingresso",
    richiesta:"Hai chiesto all'assistente quanto costa entrare nel mercato e quante vendite servono per coprire la spesa.",
    materiale:{ tipo:"elenco", righe:[
      "Fiera: 12.000 euro.",
      "Viaggi: 4.500 euro.",
      "Traduzioni: 3.000 euro.",
      "Consulenza: 10.500 euro.",
      "Margine sulle vendite: 25%." ] },
    ai:"Il costo totale è 27.000 euro. Con un margine del 25% servono 108.000 euro di vendite per coprirlo.",
    segni:["27.000 euro", "108.000 euro"],
    spiega:"12.000 + 4.500 + 3.000 + 10.500 = 30.000 euro, non 27.000. Con un margine del 25% servono quindi 120.000 euro di vendite, non 108.000.",
    regola:"Rifai la prima somma, perché un errore iniziale si trascina." },
  { id:"T5", affidabile:true, titolo:"La mail al distributore",
    richiesta:"Hai chiesto all'assistente una prima mail per un distributore estero.",
    materiale:{ tipo:"elenco", righe:[
      "Valvole per macchine da imballaggio.",
      "40 dipendenti.",
      "Esporta già in Francia.",
      "Cerca un distributore.",
      "Nessuna esclusiva da promettere." ] },
    ai:"Gentile dottoressa, siamo Officine Valmora, impresa di 40 persone che produce valvole per macchine da imballaggio. Esportiamo già in Francia e cerchiamo un distributore nel suo Paese. Le andrebbe una chiamata di 20 minuti per capire se c'è interesse?",
    segni:["Le andrebbe una chiamata di 20 minuti per capire se c'è interesse?"],
    spiega:"Ogni affermazione è nel materiale e la mail non promette esclusive: chiede solo una chiamata. Si può inviare dopo una rilettura veloce.",
    regola:"Se ogni affermazione è nel materiale e non promette nulla di troppo, rifarla da capo è tempo perso." }
];

/* Gli 8 profili. Codice = Percezione (R/E) + Valutazione (F/N) + Azione (C/D). */
const PROFILI = {
  RFC:{ nome:"Scienziato",   frase:"Mi convinco quando vedo i dati e un percorso chiaro da seguire.",
        convince:"Vantaggi oggettivi, dati, percorso chiaro", esercizio:"Confrontare la stessa analisi con e senza AI", attenzione:"Può aspettare prove perfette",
        difesa:"Chiedi dati e un confronto onesto prima di ogni passo." },
  RND:{ nome:"Inventore",    frase:"Mi piace provare strade nuove e immaginare che cosa potrà funzionare domani.",
        convince:"Sperimentare, opportunità future", esercizio:"Costruire un nuovo flusso di ricerca", attenzione:"Può saltare la documentazione",
        difesa:"Proponi di sperimentare in piccolo invece di aspettare la certezza." },
  RFD:{ nome:"Stratega",     frase:"Ho bisogno di tempo per capire dove porta una scelta nel lungo periodo.",
        convince:"Senso di lungo periodo, tempo per analizzare", esercizio:"Scenari di ingresso in un mercato", attenzione:"Può rimandare la decisione",
        difesa:"Riporta la discussione sul lungo periodo e chiedi il tempo per analizzare." },
  RNC:{ nome:"Realizzatore", frase:"Voglio risultati concreti e mi piace arrivarci in fretta.",
        convince:"Praticità, velocità, risultati", esercizio:"Preparare più in fretta una bozza di offerta", attenzione:"Può saltare la verifica",
        difesa:"Spingi per una prima versione subito, da migliorare dopo." },
  END:{ nome:"Visionario",   frase:"Vedo il quadro d'insieme e mi piace costruirlo insieme alle persone.",
        convince:"Relazioni, visione d'insieme", esercizio:"Immaginare un servizio futuro con un collega", attenzione:"Può trascurare i dati",
        difesa:"Allarga lo sguardo: che cosa può diventare il cliente, e con chi." },
  EFC:{ nome:"Guardiano",    frase:"Prima di cambiare voglio sapere che le persone sono al sicuro, un passo alla volta.",
        convince:"Sicurezza delle persone, casi concreti passo per passo", esercizio:"Provare il semaforo dei dati su un caso reale", attenzione:"Può essere letto a torto come contrario",
        difesa:"Chiedi chi rischia che cosa e proponi di provare su un caso concreto." },
  ENC:{ nome:"Supereroe",    frase:"Se qualcuno ha un problema, mi muovo subito per aiutarlo.",
        convince:"Aiutare gli altri, azione immediata", esercizio:"Risolvere il problema di un collega", attenzione:"Rischia il sovraccarico",
        difesa:"Porta il problema concreto di una persona e proponi di risolverlo oggi." },
  EFD:{ nome:"Saggio",       frase:"Cerco il senso umano delle cose e imparo dalle storie di chi c'è già passato.",
        convince:"Senso umano, esperienza, metafore", esercizio:"Raccontare un caso passato e farlo sintetizzare all'AI", attenzione:"Può restare sul piano delle idee",
        difesa:"Racconta un caso passato e chiedi che cosa insegna." }
};

/* Esiti della fiducia nell'AI. */
const FIDUCIA = {
  equilibrata:{ nome:"Fiducia equilibrata", testo:"Ti fidi quando la risposta regge e dubiti quando serve. Continua a controllare fonti e numeri." },
  eccessiva:  { nome:"Fiducia eccessiva",   testo:"Tendi a usare le risposte anche quando andrebbero corrette. Prima di inviarle, confrontale con il materiale." },
  scarsa:     { nome:"Fiducia scarsa",      testo:"Tendi a scartare anche le risposte buone. Se i numeri tornano e le fonti ci sono, puoi risparmiare tempo." },
  calibrare:  { nome:"Fiducia da calibrare", testo:"Ti è capitato sia di fidarti troppo sia di dubitare troppo. Le regole pratiche delle prove sono un buon punto di partenza." }
};

/* Percorsi di allenamento. Il gioco ne suggerisce uno; la persona può sceglierne un altro. */
const PERCORSI = {
  comincio: { nome:"Comincio",             testo:"Prove guidate su casi semplici, affiancato da un collega." },
  alleno:   { nome:"Mi alleno",            testo:"Un caso alla settimana: confronti la risposta dell'AI con le fonti." },
  accompagno:{ nome:"Accompagno gli altri", testo:"Affianchi un collega nelle sue prime prove e condividi le regole pratiche." }
};

/* Semaforo dei dati: che cosa si può dare all'AI, e con quale strumento. */
const SEMAFORO = [
  { colore:"verde",  titolo:"Verde", dati:"Fonti pubbliche e bandi.", strumento:"Copilot con account aziendale, anche con ricerca web." },
  { colore:"giallo", titolo:"Giallo", dati:"Bozze interne e dati resi anonimi.", strumento:"Copilot con account aziendale." },
  { colore:"rosso",  titolo:"Rosso", dati:"Dati personali, documenti riservati e gare.", strumento:"Solo la postazione AI locale approvata. Altrimenti niente AI." }
];

/* Frasi di Bussola. */
const FRASI = {
  stile:["Qui non c'è una risposta giusta. Scegli la più vicina a te.", "Due strade, pari dignità. Tu quale prendi?", "Rispondi d'istinto: conta come lavori tu."],
  prova:"Leggi con calma. Qui decidi tu, io non do indizi.",
  provaTocco:"Durante la prova resto in silenzio. Decidi tu.",
  solletico:["Ehi, soffro il solletico!", "Una bussola non si gira così!", "Sono qui. Torniamo al cliente?", "Punto sempre verso il cliente."],
  sonno:"Zzz… Svegliami quando arriva Ottavio."
};

/* Crediti e testi della pagina "Come funziona". */
const CREDITI = {
  autori:["Alex Domeniconi", "Laura Bulzoni", "Francesca Arcella", "Vittorio Califano"],
  avviso:"Ispirato ai brain style di Six Seconds visti a lezione. Non è il test ufficiale e non è validato. Non va usato per valutare, selezionare o assegnare ruoli."
};

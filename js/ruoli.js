/* =====================================================================
   MISSIONE ESTERO: IL CONTRIBUTO DI OGNI PROFILO AL CAMBIAMENTO
   Le cinque fasi sono quelle della ricerca-azione. L'abbinamento tra fasi
   e profili è una proposta del gruppo: un suggerimento, non un incarico.
   ===================================================================== */
const FASI = [
  { nome:"Diagnosi",    testo:"Si ascoltano le persone: bisogni, dubbi, esperienze." },
  { nome:"Analisi",     testo:"Si scelgono i problemi principali e le azioni possibili." },
  { nome:"Feedback",    testo:"Si condivide con tutti che cosa è emerso." },
  { nome:"Azione",      testo:"Si provano le azioni scelte su lavori veri." },
  { nome:"Valutazione", testo:"Si confronta il prima con il dopo e si riparte." }
];
/* forza = che cosa ha di prezioso; fa = il contributo; pratica = che cosa fa in quella fase.
   fase = indice in FASI; kpi = indice in KPI[codice] del KPI in cui il contributo si vede. */
const RUOLI = {
  EFC:{ ruolo:"Dai voce ai dubbi", fase:0, kpi:2,
        forza:"Noti i rischi prima degli altri e ti sta a cuore la sicurezza delle persone.",
        pratica:"Fai brevi colloqui con i colleghi e raccogli dubbi e bisogni, senza riportare i nomi.",
        fa:"Raccogli le preoccupazioni dei colleghi e aiuti a trasformarle in regole utili.", inizia:"Prova il semaforo dei dati su un caso reale e segnala che cosa non è chiaro.",
        senza:"I dubbi restano nascosti e diventano resistenza.", coppia:"Tu fai emergere i rischi, l'Inventore cerca nuove soluzioni." },
  EFD:{ ruolo:"Porti l'esperienza", fase:0, kpi:0,
        forza:"Hai memoria, ascolto e senso umano: sai leggere le situazioni.",
        pratica:"Racconti casi passati e aiuti a capire che cosa conservare del modo di lavorare di oggi.",
        fa:"Racconti come si è lavorato finora e che cosa vale la pena conservare.", inizia:"Racconta a un collega un progetto passato: che cosa ha funzionato e che cosa no.",
        senza:"Si riparte da zero e si ripetono errori già visti.", coppia:"Tu porti le lezioni del passato, il Realizzatore le usa nei lavori di oggi." },
  RFD:{ ruolo:"Scegli le priorità", fase:1, kpi:0,
        forza:"Vedi lontano e sai collegare una scelta alle sue conseguenze.",
        pratica:"Guidi l'incontro in cui si scelgono al massimo due problemi da affrontare.",
        fa:"Distingui i problemi principali da quelli secondari e colleghi le azioni al lungo periodo.", inizia:"Prendi tre problemi emersi e scrivi quale affronteresti per primo e perché.",
        senza:"Si prova a fare tutto insieme e ci si disperde.", coppia:"Tu scegli dove andare, il Supereroe aiuta le persone ad arrivarci." },
  END:{ ruolo:"Condividi e dai un senso comune", fase:2, kpi:0,
        forza:"Vedi il quadro d'insieme e sai coinvolgere le persone.",
        pratica:"Conduci l'incontro con tutti: racconti che cosa è emerso e raccogli le reazioni.",
        fa:"Riporti a tutti che cosa è emerso e coinvolgi i colleghi nelle scelte.", inizia:"Organizza un incontro breve: che cosa abbiamo capito, che cosa proviamo adesso.",
        senza:"Le persone subiscono scelte che non capiscono.", coppia:"Tu dai senso ai dati, lo Scienziato rende credibile il racconto." },
  RND:{ ruolo:"Provi strade nuove", fase:3, kpi:1,
        forza:"La curiosità ti fa trovare possibilità dove gli altri vedono abitudini.",
        pratica:"Proponi un modo nuovo di usare l'AI e lo provi su un progetto vero, in coppia con un collega.",
        fa:"Sperimenti usi dell'AI che nessuno ha ancora tentato.", inizia:"Scegli un'attività lenta, prova un modo nuovo e scrivi una pagina su com'è andata.",
        senza:"Si usa l'AI solo per fare le stesse cose di prima.", coppia:"Tu cerchi nuove soluzioni, il Guardiano fa emergere i rischi." },
  RNC:{ ruolo:"Porti a termine", fase:3, kpi:1,
        forza:"Vai al concreto, in fretta: con te le idee diventano risultati.",
        pratica:"Porti a termine un lavoro vero con l'AI, in coppia con un collega, e lo fai verificare prima di consegnarlo.",
        fa:"Trasformi una prova in un lavoro finito e verificato.", inizia:"Parti da un'offerta reale da consegnare.",
        senza:"Le prove restano prove e non cambiano il lavoro.", coppia:"Tu lavori sui progetti di oggi, il Saggio porta le lezioni del passato." },
  ENC:{ ruolo:"Rendi autonomi i colleghi", fase:3, kpi:1,
        forza:"Ti muovi subito quando qualcuno ha bisogno.",
        pratica:"Affianchi un collega alla volta su un problema vero, finché fa da solo.",
        fa:"Affianchi chi è in difficoltà finché riesce a fare da solo.", inizia:"Aiuta un collega su un problema vero e fissa prima quante ore dedicargli.",
        senza:"L'AI resta a chi la sa già usare.", coppia:"Tu aiuti le persone ad arrivare, lo Stratega sceglie dove andare." },
  RFC:{ ruolo:"Confronti prima e dopo", fase:4, kpi:1,
        forza:"La precisione è il tuo punto fermo: ti fidi dei fatti, non delle impressioni.",
        pratica:"Prepari il confronto prima e dopo e porti al gruppo i risultati, solo in totale.",
        fa:"Misuri che cosa è cambiato davvero e dici anche che cosa non ha funzionato.", inizia:"Misura oggi quanto dura un'analisi: servirà come punto di partenza.",
        senza:"Si va avanti a impressioni, senza sapere se funziona.", coppia:"Tu rendi credibile il racconto, il Visionario dà senso ai dati.",
        nota:"Guidi la valutazione, ma misuri già durante la diagnosi: senza un punto di partenza non c'è confronto." }
};

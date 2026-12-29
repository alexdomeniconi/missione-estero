# Missione estero

Demo giocabile di un trivia per consulenti: con Bussola, l'assistente AI, aiuti Officine Valmora a entrare in un mercato estero. Circa 12 minuti, 5 scene, 9 domande di stile e 5 prove con l'AI.

Demo didattica, casi e dati inventati.

**Gioca online:** https://alexdomeniconi.github.io/missione-estero/ (versione 3D) · [versione pixel art](https://alexdomeniconi.github.io/missione-estero/missione-estero-condivisibile.html)

## Avviare la versione 3D

La versione 3D ha bisogno di un server locale, perché il browser non carica i moduli JavaScript da un file aperto con doppio clic.

Su Windows, senza installare nulla:

```
powershell -ExecutionPolicy Bypass -File avvia.ps1
```

Si apre il browser su http://localhost:8000. Per fermare il server: Ctrl+C. Se la porta è occupata: `avvia.ps1 -Porta 8080`.

In alternativa va bene qualunque server statico avviato dalla cartella, per esempio `python -m http.server 8000` o `npx serve`.

Se il 3D non parte (WebGL assente o computer lento), resta la versione pixel art. Per vederla apposta: `http://localhost:8000/?3d=0`.

## Versione da mandare al gruppo

`missione-estero-condivisibile.html` è un solo file in pixel art, con font e script incorporati. Si apre con un doppio clic e non contatta nessun server.

## Dove cambiare le domande

Tutti i testi sono in `js/dati.js`: scene, domande di stile, prove con l'AI, profili, semaforo dei dati. Il motore (`js/motore.js`) e i calcoli (`js/calcolo.js`) non vanno toccati.

Dopo una modifica, rigenera il file unico:

```
powershell -ExecutionPolicy Bypass -File crea-condivisibile.ps1
```

## Dove cambiare i KPI

I tre KPI di ogni profilo (titolo, metrica, partenza di esempio, obiettivi ai mesi 12 e 36) sono in `js/kpi.js`. La scheda Excel e la sezione «Il tuo percorso» li leggono da lì. I totali inventati della vista direzione sono in `js/direzione.js`. Dopo una modifica, rigenera il file unico.

## Dove cambiare i ruoli nel cambiamento

Le cinque fasi della ricerca-azione e il ruolo suggerito a ogni profilo (forza, contributo, primo passo, profilo con cui lavorare, KPI in cui il contributo si vede) sono in `js/ruoli.js`. Dopo una modifica, rigenera il file unico.

## Struttura

- `index.html`: la pagina (versione 3D).
- `js/dati.js`: contenuti. `js/kpi.js`: KPI di adozione dell'AI per profilo e benchmark del mese. `js/ruoli.js`: fasi della ricerca-azione e ruolo suggerito per profilo. `js/scheda.js`: scheda personale in Excel (.xlsx), creata nel browser. `js/direzione.js`: dati inventati della vista direzione. `js/calcolo.js`: punteggi di stile e fiducia. `js/motore.js`: schermate, Bussola e il porto in pixel art. `js/trivia-3d.js`: solo grafica 3D (Bussola e il porto al tramonto).
- `css/`: stili. `fonts/` e `vendor/three/`: font (Fredoka e Figtree) e three.js in locale.
- `verifica/test.mjs`: controlla le 8 combinazioni (profilo, vicino, opposto), i casi della fiducia, i KPI e i loro benchmark, la scheda Excel e la vista direzione. Serve Node.js: `node verifica/test.mjs`.

## Privacy

Le risposte restano in memoria nel browser: niente server, analytics, cookie o localStorage. Se ricarichi, si ricomincia. La scheda personale si crea sul tuo dispositivo e non viene inviata a nessuno.

Ispirato ai brain style di Six Seconds visti a lezione. Non è il test ufficiale e non è validato. Non va usato per valutare, selezionare o assegnare ruoli di lavoro. Il ruolo nel cambiamento è un suggerimento e puoi cambiarlo.

Progetto per la challenge Roncucci di Alex Domeniconi, Laura Bulzoni, Francesca Arcella e Vittorio Califano.

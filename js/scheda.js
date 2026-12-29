/* =====================================================================
   MISSIONE ESTERO: SCHEDA PERSONALE (.xlsx)
   Crea il file Excel nel browser, senza librerie e senza server.
   Fogli: KPI, Mesi (dati e benchmark), Revisioni (obiettivi), Registro.
   ===================================================================== */
const SCHEDA_STILE = { base:0, testa:1, testo:2, input:3, numero:4, titolo:5 };

function xmlScheda(t){ return String(t).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c])); }
/* Cella: testo, numero o formula ("=..."); s = nome dello stile. */
function cellaScheda(rif, v, s = "base"){
  const st = ` s="${SCHEDA_STILE[s]}"`;
  if (v === "" || v == null) return `<c r="${rif}"${st}/>`;
  if (typeof v === "number") return `<c r="${rif}"${st}><v>${v}</v></c>`;
  if (v[0] === "=") return `<c r="${rif}"${st}><f>${xmlScheda(v.slice(1))}</f></c>`;
  return `<c r="${rif}"${st} t="inlineStr"><is><t xml:space="preserve">${xmlScheda(v)}</t></is></c>`;
}
function colonnaScheda(i){ return i < 26 ? String.fromCharCode(65 + i) : "A" + String.fromCharCode(39 + i); }
/* righe: array di righe, ogni riga è un array di [valore, stile]. */
function foglioScheda(righe, larghezze, blocca){
  const vista = blocca ? `<sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="${blocca}" topLeftCell="B${blocca + 1}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>` : "";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${vista}<cols>${larghezze.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${righe.map((r, y) => `<row r="${y + 1}">${r.map((c, x) => cellaScheda(colonnaScheda(x) + (y + 1), c[0], c[1])).join("")}</row>`).join("")}</sheetData></worksheet>`;
}

/* I fogli di un profilo. Nel foglio Mesi ogni KPI occupa 5 colonne: a, b, valore su 3 mesi, benchmark, raggiunto. */
function fogliScheda(codice){
  const kpi = KPI[codice], T = v => [v, "testa"], t = v => [v, "testo"];
  const campi = Object.keys(KPI_CAMPI);
  const obiettivi = k => k.fisso ? testoBenchmark(k, k.m36) + " fisso dal mese 1" : `Mese 12: ${testoBenchmark(k, k.m12)}. Mese 36: ${testoBenchmark(k, k.m36)}`;
  const uno = [
    [["Missione estero: scheda personale", "titolo"]],
    [t("Profilo: " + PROFILI[codice].nome)],
    [T("Campo"), ...KPI_TIPI.map(T)],
    ...campi.map(c => [T(KPI_CAMPI[c]), ...kpi.map(k => t(k[c]))]),
    [T("Benchmark (ipotesi)"), ...kpi.map(k => t(obiettivi(k)))],
    [T("Nota"), ...kpi.map(k => t(k.nota || ""))],
    [],
    [t("Come si usa")],
    [t("1"), t("Il mese 1 è quello in cui inizi.")],
    [t("2"), t("Ogni mese compila le celle gialle nel foglio Mesi. Scrivi 0 se non hai avuto casi.")],
    [t("3"), t("Nei mesi 1-6 misuri soltanto. Dal mese 7 compare il benchmark.")],
    [t("4"), t("Ogni 6 mesi guarda il foglio Revisioni: l'obiettivo è già calcolato, ma puoi riscriverlo.")],
    [t("5"), t("La scheda è tua: non serve a valutarti e non va consegnata.")]
  ];
  const col = i => 1 + i * 5, mesi = [
    [T(""), ...kpi.flatMap((k, i) => [T(`${KPI_TIPI[i]}: ${k.titolo}`), T(""), T(""), T(""), T("")])],
    [T("Mese"), ...kpi.flatMap(k => [T(k.a), T(k.b || "(non serve)"), T(`Valore su 3 mesi [${k.unita}]`), T("Benchmark"), T("Raggiunto")])]
  ];
  for (let m = 1; m <= 36; m++){
    const y = m + 2, da = Math.max(3, y - 2), riga = [[m, "testa"]];
    kpi.forEach((k, i) => {
      const [A, B, V, N] = [0, 1, 2, 3].map(d => colonnaScheda(col(i) + d));
      const sa = `SUM(${A}${da}:${A}${y})`, sb = `SUM(${B}${da}:${B}${y})`, P = "Revisioni!" + colonnaScheda(1 + i * 2), O = "Revisioni!" + colonnaScheda(2 + i * 2);
      const pieno = k.b ? `AND(COUNT(${A}${y}:${B}${y})=2,${sb}>0)` : `COUNT(${A}${y})=1`;
      const calcolo = k.tipo === "rapporto" ? `100*${sa}/${sb}` : k.tipo === "media" ? `${sa}/${sb}` : k.tipo === "somma3" ? sa : `${sa}/${y - da + 1}`;
      const r = Math.floor((m - 1) / 6) * 6, riv = r / 6 + 2;
      const lin = `IF(${P}${riv}${k.giu ? "<=" : ">="}${k.m36},${k.m36},${P}${riv}+(${O}${riv}-${P}${riv})*${m - r}/6)`;   // oltre l'obiettivo finale: basta mantenerlo
      const bench = k.fisso ? k.m36 : m <= 6 ? "misura" : `=IF(OR(${P}${riv}="",${O}${riv}=""),"",${k.intero ? `MAX(1,ROUND(${lin},0))` : `ROUND(${lin},1)`})`;
      riga.push(["", "input"], ["", k.b ? "input" : "base"], [`=IF(${pieno},${calcolo},"")`, "numero"], [bench, "numero"],
        [!k.fisso && m <= 6 ? "" : `=IF(OR(${V}${y}="",${N}${y}=""),"",IF(ROUND(${V}${y},1)${k.giu ? "<=" : ">="}${N}${y},"sì","no"))`, "base"]);
    });
    mesi.push(riga);
  }
  const rev = [
    [T("Revisione al mese"), ...kpi.flatMap(k => [T("Partenza: " + k.titolo), T("Obiettivo tra 6 mesi")])],
    [t(""), ...kpi.flatMap(() => [t("valore su 3 mesi"), t("calcolato, si può riscrivere")])]
  ];
  for (let r = 6; r <= 30; r += 6){
    const y = r / 6 + 2, riga = [[r, "testa"]];
    kpi.forEach((k, i) => {
      const P = colonnaScheda(1 + i * 2) + y, oltre = k.giu ? "<=" : ">=", quota = `${P}+(${k.m36}-${P})/${(36 - r) / 6}`;
      const V = `Mesi!${colonnaScheda(col(i) + 2)}${r + 2}`;
      const ob = k.fisso ? k.m36 : `=IF(${P}="","",IF(${P}${oltre}${k.m36},${k.m36},${r === 6 ? `IF(${P}${oltre}${k.m12},${quota},${k.m12})` : quota}))`;
      riga.push([`=IF(${V}="","",${V})`, "numero"], [ob, "numero"]);
    });
    rev.push(riga);
  }
  const reg = [["Data", "Attività svolta con l'AI", "Colore del semaforo", "Controlli fatti", "Esito", "Minuti"].map(T), ...Array.from({ length:200 }, () => Array(6).fill(["", "input"]))];
  return [
    { nome:"KPI", xml:foglioScheda(uno, [24, 46, 46, 46]) },
    { nome:"Mesi", xml:foglioScheda(mesi, [8, ...Array(15).fill(16)], 2) },
    { nome:"Revisioni", xml:foglioScheda(rev, [18, ...Array(6).fill(24)]) },
    { nome:"Registro", xml:foglioScheda(reg, [14, 44, 20, 34, 26, 10]) }
  ];
}

/* Zip senza compressione: basta per un .xlsx valido. */
function crcScheda(b){ let c = ~0; for (const x of b){ c ^= x; for (let i = 0; i < 8; i++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; }
function zipScheda(file){
  const enc = new TextEncoder(), parti = [], indice = []; let pos = 0;
  const n = (v, byte) => Array.from({ length:byte }, (_, i) => v >>> 8 * i & 255);
  for (const [nome, testo] of file){
    const nb = enc.encode(nome), d = enc.encode(testo);
    const com = [...n(20, 2), ...n(0x0800, 2), ...n(0, 2), ...n(0, 2), ...n(0x5A21, 2), ...n(crcScheda(d), 4), ...n(d.length, 4), ...n(d.length, 4), ...n(nb.length, 2), ...n(0, 2)];
    parti.push(Uint8Array.from([...n(0x04034b50, 4), ...com]), nb, d);
    indice.push(Uint8Array.from([...n(0x02014b50, 4), ...n(20, 2), ...com, ...n(0, 2), ...n(0, 2), ...n(0, 2), ...n(0, 4), ...n(pos, 4)]), nb);
    pos += 30 + nb.length + d.length;
  }
  const lung = indice.reduce((s, x) => s + x.length, 0);
  const tutto = [...parti, ...indice, Uint8Array.from([...n(0x06054b50, 4), ...n(0, 4), ...n(file.length, 2), ...n(file.length, 2), ...n(lung, 4), ...n(pos, 4), ...n(0, 2)])];
  const out = new Uint8Array(pos + lung + 22); let i = 0;
  for (const x of tutto){ out.set(x, i); i += x.length; }
  return out;
}

/* Byte del file .xlsx per un profilo. */
function creaScheda(codice){
  const fogli = fogliScheda(codice), testa = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
  const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", tipo = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
  return zipScheda([
    ["[Content_Types].xml", `${testa}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${tipo}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${tipo}styles+xml"/>${fogli.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${tipo}worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", `${testa}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `${testa}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${fogli.map((f, i) => `<sheet name="${f.nome}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ["xl/_rels/workbook.xml.rels", `${testa}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${fogli.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${fogli.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", `${testa}<styleSheet xmlns="${main}"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF8EADB"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF6D6"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FFE6D3C1"/></left><right style="thin"><color rgb="FFE6D3C1"/></right><top style="thin"><color rgb="FFE6D3C1"/></top><bottom style="thin"><color rgb="FFE6D3C1"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="6"><xf/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fillId="3" borderId="1" applyFill="1" applyBorder="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf fontId="2" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...fogli.map((f, i) => [`xl/worksheets/sheet${i + 1}.xml`, f.xml])
  ]);
}
/* Scarica la scheda. Il nome del file non contiene il profilo. */
function scaricaScheda(codice){
  const url = URL.createObjectURL(new Blob([creaScheda(codice)], { type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const a = document.createElement("a"); a.href = url; a.download = "missione-estero-scheda-personale.xlsx";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

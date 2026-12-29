# Crea missione-estero-condivisibile.html: un solo file, versione pixel art, con font, stili e script incorporati.
# Si apre con un doppio clic e non contatta nessun server.
# Uso (dopo aver cambiato le domande in js/dati.js):
#   powershell -ExecutionPolicy Bypass -File crea-condivisibile.ps1
$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$utf8 = New-Object System.Text.UTF8Encoding $false
function Leggi($rel){ [IO.File]::ReadAllText((Join-Path $dir $rel), $utf8) }

# Font come data URI
$fonts = Leggi "css/fonts.css"
foreach ($f in @("fredoka-latin.woff2", "figtree-latin.woff2")) {
  $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $dir "fonts/$f")))
  $fonts = $fonts.Replace("url(../fonts/$f)", "url(data:font/woff2;base64,$b64)")
}
if ($fonts -match "\.\./fonts/") { throw "Un font non e' stato incorporato" }

$css = $fonts + "`n" + (Leggi "css/trivia.css") + "`n" + (Leggi "css/trivia-3d.css")

# Corpo della pagina: lo stesso di index.html, senza gli script
$index = Leggi "index.html"
$m = [regex]::Match($index, '(?s)<body>(.*?)<script src="js/dati.js">')
if (-not $m.Success) { throw "Non trovo il corpo di index.html" }
$body = $m.Groups[1].Value

$js = @("js/dati.js", "js/calcolo.js", "js/kpi.js", "js/ruoli.js", "js/scheda.js", "js/direzione.js", "js/motore.js") | ForEach-Object { Leggi $_ }
foreach ($pezzo in $js + $css) { if ($pezzo -match "</script[\s/>]|</style[\s/>]")   # solo i tag che chiudono davvero (non </styleSheet> della scheda Excel)
   { throw "Un file contiene </script> o </style>: non si puo' incorporare cosi'" } }

$html = @"
<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<title>Missione estero</title>
<meta name="claude:search" content="Trivia a scene in pixel art: un consulente, con un'assistente AI di nome Bussola, aiuta un'impresa inventata a entrare in un mercato estero. Si risponde a domande sul proprio stile di lavoro e si giudicano risposte dell'AI, con un cursore di sicurezza. Alla fine due esiti separati: profilo di stile tra otto e fiducia nell'AI. Quiz, gioco formativo, demo didattica.">
<link rel="icon" href="data:,">
<!-- File unico condivisibile, versione pixel art. Generato da crea-condivisibile.ps1: per modificarlo, cambia i file del progetto e rigeneralo. Demo didattica, casi e dati inventati. -->
<style>
html{box-sizing:border-box}
body{margin:0; padding:0}
[hidden]:not([hidden=until-found i]){display:none!important}
</style>
<style>
$css
</style>
</head>
<body>$body$(($js | ForEach-Object { "<script>`n" + $_ + "`n</script>" }) -join "`n")
</body>
</html>
"@
$out = Join-Path $dir "missione-estero-condivisibile.html"
if ($args.Count -gt 0) { $out = $args[0] }
[IO.File]::WriteAllText($out, $html, $utf8)
Write-Host ("Creato: " + $out + " (" + [math]::Round((Get-Item $out).Length / 1KB) + " KB)")

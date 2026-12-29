# Avvia Missione estero (versione 3D) con un piccolo server locale, senza installare nulla.
# Uso: tasto destro > "Esegui con PowerShell", oppure da terminale:
#   powershell -ExecutionPolicy Bypass -File avvia.ps1
# Poi apri http://localhost:8000 . Per fermarlo: Ctrl+C o chiudi la finestra.
# Il server risponde solo a questo computer (localhost) e non salva nulla.
param([int]$Porta = 8000, [switch]$SenzaBrowser)
$cartella = Split-Path -Parent $MyInvocation.MyCommand.Path
$tipi = @{ ".html"="text/html; charset=utf-8"; ".js"="text/javascript; charset=utf-8"; ".mjs"="text/javascript; charset=utf-8";
           ".css"="text/css; charset=utf-8"; ".woff2"="font/woff2"; ".json"="application/json"; ".svg"="image/svg+xml"; ".png"="image/png"; ".md"="text/plain; charset=utf-8" }
$server = New-Object System.Net.HttpListener
$server.Prefixes.Add("http://localhost:$Porta/")
try { $server.Start() } catch { Write-Host "Non riesco ad aprire la porta $Porta. Prova: avvia.ps1 -Porta 8080"; exit 1 }
Write-Host "Missione estero e' pronta: apri http://localhost:$Porta  (Ctrl+C per fermare)"
if (-not $SenzaBrowser) { try { Start-Process "http://localhost:$Porta/" } catch {} }
while ($server.IsListening) {
  $ctx = $server.GetContext()
  $percorso = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart("/")
  if ($percorso -eq "") { $percorso = "index.html" }
  $file = [IO.Path]::GetFullPath((Join-Path $cartella $percorso))
  $res = $ctx.Response
  if ($file.StartsWith($cartella) -and (Test-Path $file -PathType Leaf)) {
    $ext = [IO.Path]::GetExtension($file).ToLower()
    $res.ContentType = if ($tipi.ContainsKey($ext)) { $tipi[$ext] } else { "application/octet-stream" }
    $byte = [IO.File]::ReadAllBytes($file)
    $res.ContentLength64 = $byte.Length
    $res.OutputStream.Write($byte, 0, $byte.Length)
  } else { $res.StatusCode = 404 }
  $res.Close()
}

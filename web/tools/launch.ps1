param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
function Get-AlgebraState {
  try {
    $req=[System.Net.HttpWebRequest]::Create('http://127.0.0.1:43173/')
    $req.Method='HEAD'
    $req.Timeout=1200
    $req.Proxy=$null
    $req.AllowAutoRedirect=$false
    $resp=$req.GetResponse()
    try { if($resp.Headers['X-Algebra-Reader'] -eq 'part3'){return 'ready'}; return 'busy' } finally { $resp.Close() }
  } catch { if($_.Exception.InnerException.Response){ return 'busy' };return 'absent' }
}
try {
 if(-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot '../../dist/offline/index.html'))){throw 'خروجی آفلاین پیدا نشد. ابتدا نسخهٔ وب را بسازید.'}
 $state=Get-AlgebraState
 if($state -eq 'absent'){
   $node=(Get-Command node.exe -ErrorAction Stop).Source
   $server=Start-Process -FilePath $node -ArgumentList 'launch.mjs' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru
   for($i=0;$i -lt 24;$i++){
     Start-Sleep -Milliseconds 160
     $state=Get-AlgebraState
     if($state -ne 'absent' -or $server.HasExited){break}
   }
 }
 if($state -ne 'ready'){throw 'درگاه ۴۳۱۷۳ در دسترس نیست. برنامهٔ دیگری را که از این درگاه استفاده می‌کند ببندید و دوباره تلاش کنید.'}
 if($CheckOnly){Write-Output $state;exit 0}
 Start-Process -FilePath 'http://127.0.0.1:43173/'
} catch {
 if($CheckOnly){throw}
 [void][System.Windows.Forms.MessageBox]::Show($_.Exception.Message,'مبانی جبر')
 exit 1
}

$ErrorActionPreference='Stop'
$dest=Join-Path ([Environment]::GetFolderPath('Desktop')) 'مبانی جبر.lnk'
$script=Join-Path $PSScriptRoot 'launch.ps1'
$shell=New-Object -ComObject WScript.Shell
$link=$shell.CreateShortcut($dest)
if((Test-Path -LiteralPath $dest) -and -not $link.Arguments.Contains($script)){throw 'میان‌بر دیگری با همین نام وجود دارد.'}
$link.TargetPath=(Get-Command powershell.exe).Source
$link.Arguments='-NoLogo -NoProfile -WindowStyle Hidden -ExecutionPolicy RemoteSigned -File "'+$script+'"'
$link.WorkingDirectory=$PSScriptRoot
$link.Description='مبانی جبر | بخش سوم'
$link.IconLocation=(Join-Path $PSScriptRoot '../assets/algebra.ico')+',0'
$link.Save()
Write-Output $dest

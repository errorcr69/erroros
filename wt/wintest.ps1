# temporary test: runs pc/run.ps1 for real in Windows PowerShell 5.1 with stand-ins (no keys, no real addresses)
$ErrorActionPreference='Continue'; $W=Split-Path $PSScriptRoot; $T=Join-Path $env:TEMP 'e2e'; $null=mkdir $T,"$T\home","$T\bin" -Force
"PowerShell $($PSVersionTable.PSVersion) | $((& "$env:SystemRoot\System32\curl.exe" --version)[0]) | $(git --version) | $(python --version)"
$mock=Start-Process python -ArgumentList "`"$W\wt\mock.py`"" -WorkingDirectory $T -PassThru -WindowStyle Hidden -RedirectStandardError "$T\mock.err"; Start-Sleep 3
# ---- part 1: the functions
$ast=[Management.Automation.Language.Parser]::ParseFile("$W\pc\run.ps1",[ref]$null,[ref]$null)
foreach($f in $ast.FindAll({$args[0] -is [Management.Automation.Language.FunctionDefinitionAst]},$true)){ Invoke-Expression ($f.Extent.Text -replace '\$script:','$global:') }
function Write-BackupLog($t){ Write-Host "   log: $t" }
$real=${function:Protect-File}; function Protect-File { $true }; function Get-EncryptedKey { 'ENCKEY==' }
$Curl="$env:SystemRoot\System32\curl.exe"; $GitExe=(Get-Command git -CommandType Application|select -First 1).Source; $Api='http://127.0.0.1:18600/x'; $WorkerUrl='http://127.0.0.1:18600'; $WorkerKey='key"q\k'; $Port=18600; $GhToken='TOK'; $StepFile="$T\step"; $LinksFile="$T\links"; $TopicFile="$T\topic"
$global:MainDead=''; $global:Server=$null; $global:bad=0
function Is($n,$a,$b){ $ok="$a" -ceq "$b"; if(-not $ok){$global:bad++}; Write-Host ('{0} {1}: {2}' -f $(if($ok){'OK '}else{'BAD'}),$n,$a) }
function Timed($n,$max,[scriptblock]$s){ $w=[Diagnostics.Stopwatch]::StartNew(); $r=& $s; $t=$w.Elapsed.TotalSeconds; if($t -gt $max){$global:bad++}; Write-Host ('{0} {1}: {2:n1} s, answer {3}' -f $(if($t -le $max){'OK '}else{'BAD'}),$n,$t,$(if($r -is [hashtable]){$r.Code}else{"$r"})) }
Is 'idle' (Test-Idle) $true
foreach($c in 401,404,409,422,500){ Is "status $c" (Invoke-Web "http://127.0.0.1:18600/c/$c" 5).Code $c }
Is 'save, sha looked up' (Save-TunnelFile 'backup.txt' "https://a.b`nENC`n") ''
Is 'save, someone else newer' (Save-TunnelFile 'tunnel.txt' "x`n" 'other') '409'
Is 'publish' (Publish-Link 'https://new-link.trycloudflare.com') $true
[IO.File]::WriteAllLines($LinksFile,[string[]]@('https://old-link.trycloudflare.com')); Update-MainLink 'https://new-link.trycloudflare.com'
Is 'topic' (Update-Topic) $true; Is 'topic saved' ([IO.File]::ReadAllText($TopicFile)) 'ev-0123456789abcdef01234567'
$null=Invoke-Web 'http://127.0.0.1:18600/ntfy' 5 @{Title='Title "x" \ y';Click='https://c'} 'POST' "line 1`nline `"2`" \ end"
Is 'link up' (Test-Link 'http://127.0.0.1:18600') 'yes'
Is 'link of a tunnel that does not exist' (Test-Link 'https://this-name-does-not-exist-ed-test.trycloudflare.com') 'no'
Is 'a real secure page' (Invoke-Web 'https://www.cloudflare.com/cdn-cgi/trace' 15).Code 200
Is 'github answers' (Invoke-Web 'https://api.github.com/zen' 15 @{'User-Agent'='test'}).Code 200
Is 'no such port' (Invoke-Web 'http://127.0.0.1:1/' 5).Code 0
Is 'no such program' ("[$(Invoke-Limited 'C:\nope.exe' '' 3)] $global:LimitedCode") '[] -1'
Is 'half answer counts as none' (Invoke-Web 'http://127.0.0.1:18600/half' 2).Code 0
Timed 'server never answers' 6 { Invoke-Web 'http://127.0.0.1:18600/hang' 3 }
Timed 'answer drips' 6 { Invoke-Web 'http://127.0.0.1:18600/drip' 3 }
Timed 'secure line hangs' 6 { Invoke-Web 'https://127.0.0.1:18601/' 3 }
Timed 'program that never ends' 9 { Invoke-Limited 'ping.exe' '-n 60 127.0.0.1' 3 }
Is 'and it is gone' @(Get-Process ping -ErrorAction SilentlyContinue).Count 0
Timed 'program leaves a helper behind' 10 { Invoke-Limited 'cmd.exe' '/c "start /b ping.exe -n 40 127.0.0.1 & echo hi"' 3 }
Get-Process ping -ErrorAction SilentlyContinue | Stop-Process -Force
$big=Invoke-Limited 'python.exe' '-c "print(''a''*3000000,end='''')"' 20; Is 'long answer' $big.Length 3000000
$Repo="$T\rep"; git clone -q $W $Repo; git -C $Repo remote set-url origin https://127.0.0.1:18601/x.git; Timed 'git hangs' 12 { Invoke-Fetch 4 }
Is 'git helpers gone' @(Get-Process git,git-remote-https -ErrorAction SilentlyContinue).Count 0
git -C $Repo remote set-url origin https://github.com/errorcr69/errordownloads; Is 'git works' (Invoke-Fetch 60) $true
$env:X='1'; $l=Get-GitLogin; Is 'sign-in helper without a sign-in' $l ''
Write-Host "functions bad: $global:bad"
# ---- part 2: the whole script
Add-Type -OutputType ConsoleApplication -OutputAssembly "$T\bin\cloudflared.exe" -TypeDefinition 'class P{static void Main(){System.Console.Error.WriteLine("INF https://made-up-"+System.Diagnostics.Process.GetCurrentProcess().Id+"-link.trycloudflare.com Registered tunnel connection");System.Threading.Thread.Sleep(600000);}}'
git config --global user.name t; git config --global user.email t@t; git config --global init.defaultBranch main; git config --global core.autocrlf true
git init -q --bare "$T\origin.git"; git clone -q "$T\origin.git" "$T\w" 2>$null; cd "$T\w"; git checkout -q -b main 2>$null; $null=mkdir pc,phone -Force; copy "$W\wt\ed_pub.pem" phone\; copy "$W\wt\server.py" .
$src=[IO.File]::ReadAllText("$W\pc\run.ps1").Replace('https://errordownloads.uhackederror.workers.dev','http://127.0.0.1:18600').Replace('https://api.github.com/repos/errorcr69/errordownloads/contents','http://127.0.0.1:18600/x').Replace('https://ntfy.sh/','http://127.0.0.1:18600/ntfy/').Replace('AddMinutes(10)','AddSeconds(8)').Replace('{ 2 } else { 10 }','{ 0.05 } else { 0.12 }').Replace("'Local\ErrorDownloadsPcBackup'","'Local\EdTest'")
function Ship($msg){ git add -A 2>$null; git commit -qm $msg; git push -q origin HEAD:main 2>$null }
function Srv($a,$b){ [IO.File]::WriteAllText("$PWD\server.py",[IO.File]::ReadAllText("$PWD\server.py").Replace($a,$b)) }
[IO.File]::WriteAllText("$PWD\pc\run.ps1",$src.Replace('PC) starting ==','PC) OLDEST ==')); Ship 'v0'; git clone -q "$T\origin.git" "$T\home\errordownloads"
[IO.File]::WriteAllText("$PWD\pc\run.ps1",$src); Ship 'v1: newer than the one on disk'
[IO.File]::WriteAllText("$T\home\.errordownloads.env","GH_TOKEN=github_pat_x`nPORT=18655`n")
$up=$env:USERPROFILE; $path=$env:Path; $env:USERPROFILE="$T\home"
$pyDir=Split-Path (Get-Command python).Source; [Environment]::SetEnvironmentVariable('Path',"$T\bin;$pyDir;"+[Environment]::GetEnvironmentVariable('Path','User'),'User')
$run=Start-Process powershell.exe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$T\home\errordownloads\pc\run.ps1`"" -PassThru -WindowStyle Hidden
$env:USERPROFILE=$up
function See($want,$max,$what){ for($i=0;$i -lt $max;$i++){ $h=(Invoke-Web 'http://127.0.0.1:18655/health' 3).Text; if($h -like "*$want*"){break}; Start-Sleep 1 }; Is $what ($h -like "*$want*") $true; Write-Host "      after $i s: $h" }
See 'ok v1' 60 'starts'; Start-Sleep 6
Srv 'ok v1' 'ok v2'; Ship 'v2 website only'; See 'ok v2' 45 'website change taken'
[IO.File]::AppendAllText("$PWD\pc\run.ps1","`nfunction broken( {`n"); Srv 'ok v2' 'ok v3'; Ship 'v3 broken script'; See 'ok v3' 45 'broken script not taken, website goes on'
[IO.File]::WriteAllText("$PWD\pc\run.ps1",$src.Replace("WORK_SLOTS = '3'","WORK_SLOTS = '4'").Replace('PC) starting ==','PC) NEW SCRIPT ==')); Srv 'ok v3' 'ok v4'; Ship 'v4 new script'; See 'v4 busy=0/0 active=0 slots=4' 60 'new script took over'
Start-Sleep 5; Is 'one website, one tunnel' "$(@(Get-CimInstance Win32_Process | ? { $_.CommandLine -like '*home\errordownloads\server.py*' }).Count) $(@(Get-Process cloudflared -EA SilentlyContinue).Count)" '1 1'
Is 'script still the same process' $run.HasExited $false
Write-Host '---- its log'; Get-Content "$T\home\errordownloads-pc.log" | % { $_.Replace("$T",'T') }; Get-Content "$T\home\.ed_pc_step"
# a crashed website comes back; then stop.ps1's way of stopping
Get-CimInstance Win32_Process | ? { $_.CommandLine -like '*home\errordownloads\server.py*' } | % { Stop-Process -Id $_.ProcessId -Force }; Start-Sleep 2; See 'ok v4' 45 'crashed website comes back'
Stop-Process -Id $run.Id -Force; Get-Process cloudflared,python -EA SilentlyContinue | Stop-Process -Force
Write-Host "ALL BAD: $global:bad"; exit $(if($global:bad){1}else{0})

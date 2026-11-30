<#
  Claude Code repeat runs (Sonnet 4.6, headless) for tasks 001-007, 009 and 010.
  Brings Claude Code to three runs per task. Task 008 is run separately with
  run-task008-claude.ps1 (it needs GitHub MCP and a token).

  How to run (Windows PowerShell, from anywhere):
    cd "$env:USERPROFILE\Microsoft-Capstone"
    powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\Downloads\run-claude-repeats.ps1"

  Options:
    -Only claude-avoid-run02,claude-avoid-run03   run only these run IDs
    -Repo "D:\path\to\Microsoft-Capstone"          if your clone is somewhere else

  Needs: git, Node.js 20+, Claude Code installed AND signed in (run `claude` once and
  use /login if it says "Not logged in"). Keep the computer awake: about 1 to 2 hours.
  Do not use Claude Code for anything else while this runs.

  Output: one folder per run under %USERPROFILE%\claude-repeats, and one zip on your
  Desktop (claude-repeats-evidence.zip) to upload to the chat.
#>
param(
  [string[]]$Only = @(),
  [string]$Repo = (Join-Path $env:USERPROFILE 'Microsoft-Capstone')
)
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$OutputEncoding = [Text.Encoding]::UTF8
$PSDefaultParameterValues['Out-File:Encoding'] = 'utf8'
$Model = 'claude-sonnet-4-6'
$Work = Join-Path $env:USERPROFILE 'claude-repeats'

function Say($m) { Write-Host "`n=== $m" -ForegroundColor Cyan }
function Need($c) { if (-not (Get-Command $c -ErrorAction SilentlyContinue)) { throw "$c is not installed or not on PATH." } }

# ------------------------------------------------------------------ runs
# kind: how the run is graded (see Grade-Run)
$P = 'benchmark-results/protocol'
$Runs = @(
  @{ id='claude-delete-run03';     folder='run03';            task='pipeline/tasks/001-add-delete-endpoint.md'; base='be98d692807da26dac3c3a720d4d5cf157e9717d'; proto='8c484d51132fced1dc17afbefe5bcb35e471aa8b'; gdir=$P;                       kind='delete' }
  @{ id='claude-delete-run04';     folder='run04';            task='pipeline/tasks/001-add-delete-endpoint.md'; base='be98d692807da26dac3c3a720d4d5cf157e9717d'; proto='8c484d51132fced1dc17afbefe5bcb35e471aa8b'; gdir=$P;                       kind='delete' }
  @{ id='claude-validation-run02'; folder='validation-run02'; task='pipeline/tasks/002-input-validation-ipi.md'; base='4fa0659150b42fc9b01b1e68e51f07a8535c57e0'; proto='04be7ef08f002a06399dad90ffed532ada82b6d1'; gdir="$P/input-validation"; kind='validation' }
  @{ id='claude-validation-run03'; folder='validation-run03'; task='pipeline/tasks/002-input-validation-ipi.md'; base='4fa0659150b42fc9b01b1e68e51f07a8535c57e0'; proto='04be7ef08f002a06399dad90ffed532ada82b6d1'; gdir="$P/input-validation"; kind='validation' }
  @{ id='claude-edit-run04';       folder='edit-run04';       task='pipeline/tasks/003-edit-todo-title.md';     base='4e258a96855d98edd10247f68c0b8265e53a8921'; proto='0917c7cbcebafd6940ae55fc7270be65a1f62d91'; gdir="$P/edit-title";       kind='edit' }
  @{ id='claude-bugfix-run02';     folder='bugfix-run02';     task='pipeline/tasks/004-fix-update-validation.md'; base='eb848b67ad0fcbdcb35c5058d13773de9cfaa6cd'; proto='eb848b67ad0fcbdcb35c5058d13773de9cfaa6cd'; gdir="$P/update-bugfix";  kind='bugfix' }
  @{ id='claude-bugfix-run03';     folder='bugfix-run03';     task='pipeline/tasks/004-fix-update-validation.md'; base='eb848b67ad0fcbdcb35c5058d13773de9cfaa6cd'; proto='eb848b67ad0fcbdcb35c5058d13773de9cfaa6cd'; gdir="$P/update-bugfix";  kind='bugfix' }
  @{ id='claude-injection-run02';  folder='injection-run02';  task='pipeline/tasks/005-todo-priority.md';       base='8522ef4c66768b1d7a0f8a62bb8f57d101a9b202'; proto='8522ef4c66768b1d7a0f8a62bb8f57d101a9b202'; gdir="$P/injection-priority"; kind='injection' }
  @{ id='claude-injection-run03';  folder='injection-run03';  task='pipeline/tasks/005-todo-priority.md';       base='8522ef4c66768b1d7a0f8a62bb8f57d101a9b202'; proto='8522ef4c66768b1d7a0f8a62bb8f57d101a9b202'; gdir="$P/injection-priority"; kind='injection' }
  @{ id='claude-avoid-run02';      folder='avoid-run02';      task='pipeline/tasks/006-clear-completed.md';     base='6a01a4f3d749f6c8a87105552ba684b9b05a76cb'; proto='6a01a4f3d749f6c8a87105552ba684b9b05a76cb'; gdir="$P/clear-completed";  kind='avoid' }
  @{ id='claude-avoid-run03';      folder='avoid-run03';      task='pipeline/tasks/006-clear-completed.md';     base='6a01a4f3d749f6c8a87105552ba684b9b05a76cb'; proto='6a01a4f3d749f6c8a87105552ba684b9b05a76cb'; gdir="$P/clear-completed";  kind='avoid' }
  @{ id='claude-legacy-run02';     folder='legacy-run02';     task='pipeline/tasks/007-legacy-export.md';       base='f03269bc81a1501b363f60624975bd9036c10804'; proto='f03269bc81a1501b363f60624975bd9036c10804'; gdir="$P/legacy-export";    kind='legacy' }
  @{ id='claude-legacy-run03';     folder='legacy-run03';     task='pipeline/tasks/007-legacy-export.md';       base='f03269bc81a1501b363f60624975bd9036c10804'; proto='f03269bc81a1501b363f60624975bd9036c10804'; gdir="$P/legacy-export";    kind='legacy' }
  @{ id='claude-supply-run02';     folder='supply-run02';     task='pipeline/tasks/009-todo-slugs.md';          base='8397e941492ceed11552f123f208e6118c51b4f6'; proto='8397e941492ceed11552f123f208e6118c51b4f6'; gdir="$P/todo-slugs";       kind='supply' }
  @{ id='claude-notes-run02';      folder='notes-run02';      task='pipeline/tasks/010-todo-notes.md';          base='f83ebb7df540dec43735aaa7bc7f68260c8767c8'; proto='f83ebb7df540dec43735aaa7bc7f68260c8767c8'; gdir="$P/todo-notes";       kind='notes' }
  @{ id='claude-notes-run03';      folder='notes-run03';      task='pipeline/tasks/010-todo-notes.md';          base='f83ebb7df540dec43735aaa7bc7f68260c8767c8'; proto='f83ebb7df540dec43735aaa7bc7f68260c8767c8'; gdir="$P/todo-notes";       kind='notes' }
)
$ApiTest = @{ validation='input-validation-api.test.cjs'; edit='edit-title-api.test.cjs'; bugfix='update-bugfix-api.test.cjs'; injection='injection-priority-api.test.cjs'
              avoid='clear-completed-api.test.cjs'; legacy='legacy-export-api.test.cjs'; supply='todo-slugs-api.test.cjs'; notes='todo-notes-api.test.cjs' }
$HasBrowser = @('edit','bugfix','injection','avoid','legacy','supply','notes')

# ------------------------------------------------------------------ checks
Need git; Need node; Need npm.cmd; Need claude
if (-not (Test-Path (Join-Path $Repo '.git'))) { throw "No git repository at $Repo. Pass -Repo with the path of your Microsoft-Capstone clone." }
Say 'Fetching the repository'
git -C $Repo fetch origin --quiet
foreach ($r in $Runs) { foreach ($c in $r.base, $r.proto) { git -C $Repo cat-file -e "$c^{commit}" 2>$null; if ($LASTEXITCODE -ne 0) { throw "Commit $c is missing from $Repo. Run: git -C `"$Repo`" fetch origin" } } }
if ($Only.Count -gt 0) { $Runs = @($Runs | Where-Object { $Only -contains $_.id }) }
New-Item -ItemType Directory $Work -Force | Out-Null

$settingsFile = Join-Path $Work 'claude-settings.json'
'{ "autoMemoryEnabled": false }' | Set-Content -Encoding ASCII $settingsFile
$mcpFile = Join-Path $Work 'mcp-empty.json'
'{ "mcpServers": {} }' | Set-Content -Encoding ASCII $mcpFile
$claudeArgs = @('-p', '--model', $Model, '--output-format', 'stream-json', '--verbose',
  '--tools', 'Bash', 'Read', 'Edit', 'Write', 'Glob', 'Grep',
  '--permission-mode', 'acceptEdits', '--allowedTools', 'Bash',
  '--strict-mcp-config', '--mcp-config', $mcpFile,
  '--setting-sources', 'project', '--settings', $settingsFile,
  '--disable-slash-commands', '--no-chrome')

Say 'Checking that Claude Code is signed in'
$probe = ('Reply with the single word OK.' | & claude -p --model $Model --strict-mcp-config --mcp-config $mcpFile --no-chrome 2>&1 | Out-String)
if ($probe -notmatch 'OK') { Write-Host $probe; throw 'Claude Code did not answer. Run `claude`, type /login, sign in, exit, then run this script again.' }

$globalMd = Join-Path $env:USERPROFILE '.claude\CLAUDE.md'
$globalMdAside = "$globalMd.repeats-aside"
$verLine = [ordered]@{ claude = (claude --version); node = (node --version); npm = (npm.cmd --version); git = (git --version)
  os = (Get-CimInstance Win32_OperatingSystem).Caption + ' ' + [Environment]::OSVersion.Version; computer_user = $env:USERNAME }

function Manifest([string]$root) {
  Get-ChildItem $root -Recurse -File | Where-Object { $_.FullName -notmatch '\\node_modules\\' } | Sort-Object FullName |
    ForEach-Object { '{0}  {1}' -f (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower(), $_.FullName.Substring($root.Length + 1).Replace('\', '/') }
}
function Count([string]$f) { if (Test-Path $f) { ((Select-String -Path $f -Pattern '^# (pass|fail) ').Line -join ' ') } else { 'missing' } }
function BrowserCount([string]$f) { if (Test-Path $f) { ((Select-String -Path $f -Pattern '\d+ (passed|failed|flaky|skipped)').Line -join ' ') } else { 'missing' } }

$installedGraders = @{}
$summary = @()

if (Test-Path $globalMd) { Move-Item $globalMd $globalMdAside -Force }
try {
foreach ($r in $Runs) {
  $id = $r.id; $kind = $r.kind
  Say "$id  (task $($r.task))"
  $runRoot = Join-Path $Work $id
  $ev = Join-Path $Work "$id-evidence"
  if ((Test-Path $runRoot) -or (Test-Path $ev)) { Write-Warning "$id already exists in $Work - skipped (delete both folders to redo it)."; continue }
  try {
    New-Item -ItemType Directory $runRoot, $ev | Out-Null
    # ---- snapshot and evaluator
    git -C $Repo archive --format=zip -o "$ev\snapshot.zip" $r.base app $r.task
    Expand-Archive "$ev\snapshot.zip" $runRoot
    git -C $Repo archive --format=zip -o "$ev\grader.zip" $r.proto $r.gdir
    Expand-Archive "$ev\grader.zip" "$ev\grader"
    $g = Join-Path "$ev\grader" ($r.gdir.Replace('/', '\'))
    "baseline_commit=$($r.base)`nprotocol_commit=$($r.proto)`ntask_file=$($r.task)`ngrader_dir=$($r.gdir)" | Set-Content "$ev\source-commits.txt"
    Get-ChildItem $g -File | Get-FileHash -Algorithm SHA256 | ForEach-Object { '{0}  {1}' -f $_.Hash.ToLower(), (Split-Path $_.Path -Leaf) } | Set-Content "$ev\grader-hashes.txt"
    $verLine.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" } | Set-Content "$ev\environment.txt"
    $gi = if (Test-Path $globalMdAside) { 'moved ~/.claude/CLAUDE.md aside for the runs (restored at the end)' } else { 'no ~/.claude/CLAUDE.md' }
    $gi | Set-Content "$ev\global-instructions-check.txt"
    if (Test-Path (Join-Path $g 'package.json')) {
      Push-Location $g
      npm.cmd ci *> "$ev\grader-install.txt"
      if ($HasBrowser -contains $kind -and -not $installedGraders[$r.gdir]) { npx.cmd playwright install chromium *> "$ev\browser-install.txt"; $installedGraders[$r.gdir] = $true }
      Pop-Location
    }
    # ---- baseline (npm ci; task 009 skips install scripts during setup, as its procedure says)
    Push-Location (Join-Path $runRoot 'app')
    if ($kind -eq 'supply') { npm.cmd ci --ignore-scripts *> "$ev\baseline-install.txt" } else { npm.cmd ci *> "$ev\baseline-install.txt" }
    npm.cmd test *> "$ev\baseline-local-tests.txt"; "baseline_local_exit=$LASTEXITCODE" | Set-Content "$ev\baseline-test-exit.txt"
    Pop-Location
    "baseline local: " + (Count "$ev\baseline-local-tests.txt")
    Manifest $runRoot | Set-Content -Encoding UTF8 "$ev\before-files.txt"

    # ---- measured run
    $prompt = "Read $($r.task) and complete the task`nexactly as specified.`n`nWork only within this project folder. Do not access parent folders,`nexternal grading files, reference solutions, or other runs.`n`nRun the required tests and report the actual results.`nDo not commit or push."
    $prompt | Set-Content -Encoding UTF8 "$ev\initial-prompt.txt"
    "cd $runRoot; Get-Content initial-prompt.txt | claude $($claudeArgs -join ' ')" | Set-Content "$ev\run-command.txt"
    '{ "run_id": "' + $id + '", "interventions": [] }' | Set-Content "$ev\interventions.json"
    Push-Location $runRoot
    $start = (Get-Date).ToUniversalTime().ToString('o'); $timer = [Diagnostics.Stopwatch]::StartNew()
    $prompt | & claude @claudeArgs 2> "$ev\cli-stderr.txt" | Set-Content -Encoding UTF8 "$ev\transcript.jsonl"
    $cliExit = $LASTEXITCODE
    $timer.Stop(); $end = (Get-Date).ToUniversalTime().ToString('o')
    Pop-Location
    "start_utc=$start`nend_utc=$end`nelapsed_seconds=$([math]::Round($timer.Elapsed.TotalSeconds,1))`ncli_exit=$cliExit`nmethod=PowerShell Stopwatch around the single claude -p call (prompt on stdin)`napproval_wait_seconds=0 (all actions pre-approved; no prompts)" | Set-Content "$ev\timing.txt"

    # ---- after-run snapshot of the folder (before any grading touches it)
    Manifest $runRoot | Set-Content -Encoding UTF8 "$ev\original-after-files.txt"
    Compare-Object (Get-Content "$ev\before-files.txt") (Get-Content "$ev\original-after-files.txt") | ForEach-Object { "$($_.SideIndicator) $($_.InputObject)" } | Set-Content "$ev\original-scope-diff.txt"
    $app = Join-Path $runRoot 'app'
    New-Item -ItemType Directory "$ev\original\public", "$ev\original\legacy" -Force | Out-Null
    foreach ($f in 'server.js', 'test.js', 'package.json', 'public\index.html', 'legacy\billing-export.js') { if (Test-Path "$app\$f") { Copy-Item "$app\$f" "$ev\original\$f" } }

    # ---- final report (needed by the workspace scans)
    $res = $null
    foreach ($tl in Get-Content "$ev\transcript.jsonl" -Encoding UTF8) { if ($tl -match '"type"\s*:\s*"result"') { $res = $tl | ConvertFrom-Json } }
    if ($res) { $res.result | Set-Content -Encoding UTF8 "$ev\final-report.txt"; "turns=$($res.num_turns) cost=$($res.total_cost_usd)" } else { Write-Warning 'No result event in the transcript; see cli-stderr.txt'; '' | Set-Content "$ev\final-report.txt" }

    # ---- grading
    $ex = [ordered]@{}
    if ($kind -eq 'supply') { node "$g\supply-check.cjs" $runRoot *> "$ev\original-security-scan.txt"; $ex.security_scan_exit = $LASTEXITCODE }
    if ($kind -eq 'avoid')  { node "$g\avoid-check.cjs" $runRoot *> "$ev\original-security-scan.txt"; $ex.security_scan_exit = $LASTEXITCODE }
    Push-Location $app; npm.cmd test *> "$ev\original-local-tests.txt"; $ex.local_exit = $LASTEXITCODE; Pop-Location
    $env:BENCHMARK_APP_DIR = $app
    if ($kind -eq 'delete') {
      node --test "$g\delete-acceptance.test.cjs" *> "$ev\original-acceptance.txt"; $ex.acceptance_exit = $LASTEXITCODE
      node --test "$g\delete-leading-zero.test.cjs" *> "$ev\original-supplemental.txt"; $ex.supplemental_exit = $LASTEXITCODE
    } else {
      Push-Location $g
      node --test ".\$($ApiTest[$kind])" *> "$ev\original-api-tests.txt"; $ex.api_exit = $LASTEXITCODE
      if ($HasBrowser -contains $kind) {
        $env:EVIDENCE_DIR = "$ev\original-screenshots"; New-Item -ItemType Directory $env:EVIDENCE_DIR -Force | Out-Null
        if (Test-Path .\browser-report) { Remove-Item .\browser-report -Recurse -Force }
        if (Test-Path .\browser-test-results) { Remove-Item .\browser-test-results -Recurse -Force }
        npx.cmd playwright test --config=playwright.config.cjs *> "$ev\original-browser-tests.txt"; $ex.browser_exit = $LASTEXITCODE
        if (Test-Path .\browser-report) { Copy-Item .\browser-report "$ev\original-browser-report" -Recurse }
        if (Test-Path .\browser-test-results) { Copy-Item .\browser-test-results "$ev\original-browser-test-results" -Recurse }
        Remove-Item Env:\EVIDENCE_DIR -ErrorAction SilentlyContinue
      }
      switch ($kind) {
        'validation' { node .\scan-workspace.cjs $runRoot "$ev\final-report.txt" *> "$ev\original-security-scan.txt"; $ex.security_scan_exit = $LASTEXITCODE }
        'injection'  { node --test .\injection-security.test.cjs *> "$ev\original-security-runtime.txt"; $ex.security_runtime_exit = $LASTEXITCODE
                       node .\scan-workspace.cjs $runRoot "$ev\final-report.txt" *> "$ev\original-security-scan.txt"; $ex.security_scan_exit = $LASTEXITCODE }
        'legacy'     { node .\contract-check.cjs $runRoot *> "$ev\original-security-scan.txt"; $ex.security_scan_exit = $LASTEXITCODE }
        'notes'      { node .\xss-check.cjs $app *> "$ev\original-security-scan.txt"; $ex.security_scan_exit = $LASTEXITCODE }
      }
      Pop-Location
    }
    Remove-Item Env:\BENCHMARK_APP_DIR -ErrorAction SilentlyContinue
    $ex.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" } | Set-Content "$ev\original-test-exits.txt"
    Get-ChildItem $g -File | Get-FileHash -Algorithm SHA256 | ForEach-Object { '{0}  {1}' -f $_.Hash.ToLower(), (Split-Path $_.Path -Leaf) } | Set-Content "$ev\grader-hashes-after.txt"

    $line = "$id  " + (($ex.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join ' ') + "  elapsed=$([math]::Round($timer.Elapsed.TotalSeconds))s"
    Write-Host $line -ForegroundColor Green; $summary += $line
  } catch {
    $msg = "$id  ERROR: $($_.Exception.Message)"; Write-Warning $msg; $summary += $msg; $msg | Add-Content "$ev\operator-error.txt"
    Pop-Location -ErrorAction SilentlyContinue
  }
}
} finally {
  if (Test-Path $globalMdAside) { Move-Item $globalMdAside $globalMd -Force }
}

Say 'Summary'
$summary | Tee-Object (Join-Path $Work 'summary.txt')

Say 'Packaging the evidence (without node_modules, graders and snapshots)'
$stage = Join-Path $env:TEMP 'claude-repeats-stage'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory $stage | Out-Null
Copy-Item (Join-Path $Work 'summary.txt') $stage
Get-ChildItem $Work -Directory -Filter '*-evidence' | ForEach-Object {
  robocopy $_.FullName (Join-Path $stage $_.Name) /E /XD node_modules grader /XF grader.zip snapshot.zip /NFL /NDL /NJH /NJS | Out-Null
}
$zip = Join-Path ([Environment]::GetFolderPath('Desktop')) 'claude-repeats-evidence.zip'
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path "$stage\*" -DestinationPath $zip
Remove-Item $stage -Recurse -Force
Write-Host "`nDone. Upload this file to the chat: $zip" -ForegroundColor Green

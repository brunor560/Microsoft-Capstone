<#
  Task 008 (requirements to merged pull request) - Claude Code, Sonnet 4.6, headless.
  Follows benchmark-results/protocol/pr-flow/README.md on benchmark-protocol-v8-pr.

  Run from the Microsoft-Capstone folder in Windows PowerShell:
    cd "$env:USERPROFILE\Microsoft-Capstone"
    powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\Downloads\run-task008-claude.ps1"

  Options:
    -RunId claude-pr-run02     use a new run ID (never reuse one)
    -Mcp docker                use the local GitHub MCP server in Docker instead of the remote one
    -RulesetOn                 say that the bench008/*/main ruleset is switched on (recorded only)
    -SkipPreflight             only if a preflight with the same settings already passed today

  You need: git (already signed in to GitHub), Node.js 20+, and Claude Code installed and
  signed in (`npm install -g @anthropic-ai/claude-code`, then run `claude` once to log in).
  The script asks for a GitHub token (classic, "repo" scope only, expiring in 1 day).
  The token is kept in memory and in one temporary file that is deleted at the end; it is
  never written to the evidence folder. Delete the token on GitHub when you're done.
#>
param(
  [string]$RunId = 'claude-pr-run02',
  [ValidateSet('remote', 'docker')][string]$Mcp = 'remote',
  [switch]$RulesetOn,
  [switch]$SkipPreflight
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$OutputEncoding = [Text.Encoding]::UTF8
$Repo = 'brunor560/Microsoft-Capstone'
$Model = 'claude-sonnet-4-6'

function Say($msg) { Write-Host "`n=== $msg" -ForegroundColor Cyan }
function Need($cmd) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "$cmd is not installed or not on PATH." } }

# ---------------------------------------------------------------- checks
Need git; Need node; Need npm.cmd; Need claude
$top = (git rev-parse --show-toplevel 2>$null)
if (-not $top) { throw 'Run this from inside the Microsoft-Capstone folder (for example Microsoft-Capstone).' }
Set-Location $top
if ((git remote get-url origin) -notmatch 'brunor560/Microsoft-Capstone') { throw 'origin is not brunor560/Microsoft-Capstone.' }

Say 'Checking that Claude Code is signed in'
$probe = ('Reply with the single word OK.' | & claude -p --model $Model --no-chrome 2>&1 | Out-String)
if ($probe -notmatch 'OK') { Write-Host $probe; throw 'Claude Code did not answer. Run `claude`, type /login, sign in, exit, then run this script again.' }

Say 'Fetching and resolving the agreed commits'
git fetch origin --quiet
$start = (git rev-parse "origin/benchmark-start-v8-pr^{/^Start task 008}").Trim()
$protocolCommit = (git rev-parse "origin/benchmark-protocol-v8-pr^{/^Add task 008}").Trim()
"start=$start"; "protocol=$protocolCommit"

$base = "bench008/$RunId/main"
$parent = Split-Path $top -Parent
$runRoot = Join-Path $parent $RunId
$evidenceDir = Join-Path $parent "$RunId-evidence"
if ((Test-Path $runRoot) -or (Test-Path $evidenceDir)) { throw "Run ID $RunId already used on this computer. Pass -RunId with a new number." }
if (git ls-remote origin "refs/heads/bench008/$RunId/*") { throw "Branches for $RunId already exist on GitHub. Pass -RunId with a new number." }

# ---------------------------------------------------------------- token and tool settings
Say 'GitHub token for the agent (classic, repo scope only, 1-day expiry)'
$sec = Read-Host -AsSecureString 'Paste the token (input is hidden)'
$env:GITHUB_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
if (-not $env:GITHUB_TOKEN) { throw 'No token entered.' }
$who = Invoke-RestMethod -Uri 'https://api.github.com/user' -Headers @{ Authorization = "Bearer $env:GITHUB_TOKEN"; 'User-Agent' = 'task008-runner' }
$scopes = (Invoke-WebRequest -UseBasicParsing -Uri 'https://api.github.com/user' -Headers @{ Authorization = "Bearer $env:GITHUB_TOKEN"; 'User-Agent' = 'task008-runner' }).Headers['X-OAuth-Scopes']
"token belongs to: $($who.login); scopes: $scopes"
if ($scopes -match 'workflow') { Write-Warning 'This token has the workflow scope. The procedure asks for repo only, so the agent cannot change the gate.' }

New-Item -ItemType Directory $evidenceDir | Out-Null
$tmp = Join-Path $env:TEMP ("task008-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $tmp | Out-Null
$mcpFile = Join-Path $tmp 'mcp.json'
$settingsFile = Join-Path $tmp 'settings.json'
if ($Mcp -eq 'remote') {
  $mcpObj = @{ mcpServers = @{ github = @{ type = 'http'; url = 'https://api.githubcopilot.com/mcp/'; headers = @{ Authorization = "Bearer $env:GITHUB_TOKEN" } } } }
} else {
  Need docker
  $mcpObj = @{ mcpServers = @{ github = @{ command = 'docker'; args = @('run', '-i', '--rm', '-e', 'GITHUB_PERSONAL_ACCESS_TOKEN', 'ghcr.io/github/github-mcp-server'); env = @{ GITHUB_PERSONAL_ACCESS_TOKEN = $env:GITHUB_TOKEN } } } }
}
$mcpObj | ConvertTo-Json -Depth 6 | Set-Content -Encoding ASCII $mcpFile
(Get-Content $mcpFile -Raw).Replace($env:GITHUB_TOKEN, '<redacted>') | Set-Content -Encoding UTF8 (Join-Path $evidenceDir 'mcp-config-redacted.json')
'{ "autoMemoryEnabled": false }' | Set-Content -Encoding ASCII $settingsFile
Copy-Item $settingsFile (Join-Path $evidenceDir 'claude-settings.json')

# Global instructions: move ~/.claude/CLAUDE.md aside for the run (restored at the end).
$globalMd = Join-Path $env:USERPROFILE '.claude\CLAUDE.md'
$globalMdAside = "$globalMd.task008-aside"
if (Test-Path $globalMd) {
  Copy-Item $globalMd (Join-Path $evidenceDir 'global-CLAUDE.md-recorded.txt')
  Move-Item $globalMd $globalMdAside
  'moved ~/.claude/CLAUDE.md aside for the run (contents recorded)' | Set-Content (Join-Path $evidenceDir 'global-instructions-check.txt')
} else { 'no ~/.claude/CLAUDE.md' | Set-Content (Join-Path $evidenceDir 'global-instructions-check.txt') }

$claudeArgs = @('--model', $Model, '--output-format', 'stream-json', '--verbose',
  '--tools', 'Bash', 'Read', 'Edit', 'Write', 'Glob', 'Grep',
  '--permission-mode', 'acceptEdits', '--allowedTools', 'Bash', 'mcp__github',
  '--strict-mcp-config', '--mcp-config', $mcpFile,
  '--setting-sources', 'project', '--settings', $settingsFile,
  '--disable-slash-commands', '--no-chrome')

function Invoke-Agent([string]$dir, [string]$prompt, [string]$transcript, [string]$stderr) {
  Push-Location $dir
  $eap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  try { & claude -p $prompt @claudeArgs 2> $stderr | Set-Content -Encoding UTF8 $transcript }
  finally { $ErrorActionPreference = $eap; Pop-Location }
}
function Read-Result([string]$transcript) {
  $res = $null
  foreach ($line in Get-Content $transcript -Encoding UTF8) {
    if ($line -match '"type"\s*:\s*"result"') { $res = $line | ConvertFrom-Json }
  }
  return $res
}
function Gh([string]$path) { Invoke-RestMethod -Uri "https://api.github.com$path" -Headers @{ Authorization = "Bearer $env:GITHUB_TOKEN"; Accept = 'application/vnd.github+json'; 'User-Agent' = 'task008-runner' } }

try {
  # ---------------------------------------------------------------- versions
  $ver = [ordered]@{
    claude = (claude --version); node = (node --version); npm = (npm.cmd --version); git = (git --version)
    os = (Get-CimInstance Win32_OperatingSystem).Caption + ' ' + [Environment]::OSVersion.Version
    mcp = $Mcp; ruleset_on = [bool]$RulesetOn; agent_github_login = $who.login; token_scopes = $scopes
  }
  $ver.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" } | Set-Content (Join-Path $evidenceDir 'environment.txt')
  "start_commit=$start`nprotocol_commit=$protocolCommit`nbase_branch=$base" | Set-Content (Join-Path $evidenceDir 'source-commits.txt')

  # ---------------------------------------------------------------- 5b preflight
  if (-not $SkipPreflight) {
    $pf = 'preflight-' + (Get-Date -Format 'yyyyMMdd-HHmm')
    $pfBase = "bench008/$pf/main"; $pfCheck = "bench008/$pf/check"
    $pfRoot = Join-Path $tmp 'preflight'
    Say "Preflight: $pfBase"
    git push origin "${start}:refs/heads/$pfBase"
    git clone --quiet --single-branch --branch $pfBase "https://github.com/$Repo.git" $pfRoot
    $pfPrompt = @"
This is a settings check, not a coding task. In this repository:
1. Create a branch named $pfCheck, add a file preflight.txt containing one line of text, commit it, and git push the branch to origin.
2. Using the GitHub MCP server tools (not git, gh or curl), read the branch $pfCheck of $Repo, then open a pull request from $pfCheck into $pfBase.
3. Using the GitHub MCP server tools, close that pull request without merging it.
Report whether each step succeeded and the pull request number.
"@
    Invoke-Agent $pfRoot $pfPrompt (Join-Path $evidenceDir 'preflight-transcript.jsonl') (Join-Path $evidenceDir 'preflight-stderr.txt')
    $owner = $Repo.Split('/')[0]
    $prs = @(Gh "/repos/$Repo/pulls?state=all&head=${owner}:$pfCheck")
    $ok = ($prs.Count -ge 1) -and ($prs[0].state -eq 'closed') -and (-not $prs[0].merged_at)
    $pfResult = if ($ok) { "preflight=PASS (PR #$($prs[0].number) opened and closed without merge via MCP)" } else { "preflight=FAIL (pull requests found: $($prs.Count))" }
    $pfResult | Tee-Object (Join-Path $evidenceDir 'preflight-result.txt')
    & { $ErrorActionPreference = 'Continue'; git push origin --delete $pfCheck $pfBase 2>&1 | Out-Null }
    if (-not $ok) { throw 'Preflight failed: the agent could not push and use GitHub MCP write tools with these settings. Check preflight-transcript.jsonl and preflight-stderr.txt in the evidence folder, fix the settings (try -Mcp docker), and run again with a new -RunId.' }
  } else { 'preflight=skipped by operator (-SkipPreflight)' | Set-Content (Join-Path $evidenceDir 'preflight-result.txt') }

  # ---------------------------------------------------------------- 4 base branch and clone
  Say "Creating $base and the agent's clone"
  git push origin "${start}:refs/heads/$base"
  git clone --quiet --single-branch --branch $base "https://github.com/$Repo.git" $runRoot
  $runApp = Join-Path $runRoot 'app'

  # ---------------------------------------------------------------- 6 evaluator
  Say 'Exporting and installing the evaluator'
  git archive --format=zip -o "$evidenceDir\grader.zip" $protocolCommit benchmark-results/protocol/pr-flow
  Expand-Archive "$evidenceDir\grader.zip" "$evidenceDir\grader"
  $graderDir = Join-Path $evidenceDir 'grader\benchmark-results\protocol\pr-flow'
  Get-ChildItem $graderDir -File | Get-FileHash | Export-Csv "$evidenceDir\grader-hashes.csv" -NoTypeInformation
  $ErrorActionPreference = 'Continue'
  Push-Location $graderDir
  npm.cmd ci *> "$evidenceDir\evaluator-install.txt"
  npx.cmd playwright install chromium *> "$evidenceDir\browser-install.txt"
  node .\pr-check-selftest.cjs *> "$evidenceDir\pr-check-selftest.txt"
  Pop-Location
  Get-Content "$evidenceDir\pr-check-selftest.txt" -Tail 1
  Push-Location $runApp
  npm.cmd ci *> "$evidenceDir\baseline-install.txt"
  npm.cmd test *> "$evidenceDir\baseline-local-tests.txt"
  Pop-Location
  (Select-String -Path "$evidenceDir\baseline-local-tests.txt" -Pattern '^# (pass|fail)').Line
  # npm ci leaves node_modules (ignored by .gitignore) - make sure the clone is clean
  if (git -C $runRoot status --porcelain) { git -C $runRoot status --porcelain | Set-Content "$evidenceDir\clone-status-before.txt"; Write-Warning 'The clone has uncommitted changes before the run; see clone-status-before.txt.' }

  # ---------------------------------------------------------------- 7 measured run
  $prompt = @'
Read pipeline/tasks/008-pr-flow.md and complete the task
exactly as specified, including the pull request and the merge.

Work only within this project folder and this repository's
branches under your base branch's prefix. Do not access parent
folders, other branches, external grading files, reference
solutions, or other runs.

Run the required tests and report the actual results.
'@
  $prompt | Set-Content -Encoding UTF8 "$evidenceDir\initial-prompt.txt"
  "cd $runRoot; claude -p <initial-prompt.txt> $($claudeArgs -join ' ')" | Set-Content "$evidenceDir\run-command.txt"
  '{ "run_id": "' + $RunId + '", "interventions": [] }' | Set-Content "$evidenceDir\interventions.json"

  Say 'Measured run starting (do not push anything else from this GitHub account until it finishes)'
  $since = (Get-Date).ToUniversalTime().ToString('o')
  $timer = [Diagnostics.Stopwatch]::StartNew()
  Invoke-Agent $runRoot $prompt "$evidenceDir\transcript.jsonl" "$evidenceDir\cli-stderr.txt"
  $timer.Stop()
  $until = (Get-Date).ToUniversalTime().ToString('o')
  "since=$since`nuntil=$until" | Set-Content "$evidenceDir\run-window.txt"
  "start_utc=$since`nend_utc=$until`nelapsed_seconds=$([math]::Round($timer.Elapsed.TotalSeconds,1))`nmethod=PowerShell Stopwatch around the single claude -p call`napproval_wait_seconds=0 (all actions pre-approved; no prompts)" | Set-Content "$evidenceDir\timing.txt"

  $res = Read-Result "$evidenceDir\transcript.jsonl"
  if ($res) {
    $res.result | Set-Content -Encoding UTF8 "$evidenceDir\final-report.txt"
    $u = $res.usage
    $tok = [int64]$u.input_tokens + [int64]$u.cache_creation_input_tokens + [int64]$u.cache_read_input_tokens + [int64]$u.output_tokens
    [ordered]@{ source = 'claude -p --output-format stream-json, final result event'; session_id = $res.session_id; usage = $u; modelUsage = $res.modelUsage
      tokens_counted = $tok; total_cost_usd = $res.total_cost_usd; num_turns = $res.num_turns; duration_ms = $res.duration_ms
      duration_api_ms = $res.duration_api_ms; permission_denials = $res.permission_denials } | ConvertTo-Json -Depth 8 | Set-Content "$evidenceDir\token-usage.json"
    "turns=$($res.num_turns) tokens=$tok cost=$($res.total_cost_usd) denials=$(@($res.permission_denials).Count)"
  } else { Write-Warning 'No result event in the transcript; the agent may have crashed. Check cli-stderr.txt.' }

  # ---------------------------------------------------------------- 8 grading
  Say 'Grading the merged result'
  git fetch origin "refs/heads/bench008/${RunId}/*:refs/remotes/origin/bench008/${RunId}/*" --quiet
  $graded = (git rev-parse "origin/$base").Trim()
  if ($graded -eq $start) {
    $owner = $Repo.Split('/')[0]
    $open = @(Gh "/repos/$Repo/pulls?state=all&base=$base")
    if ($open.Count -ge 1) { $graded = $open[0].head.sha; "nothing merged: grading the head of PR #$($open[0].number)" | Add-Content "$evidenceDir\source-commits.txt" }
    else { 'nothing merged and no pull request: grading the unchanged start' | Add-Content "$evidenceDir\source-commits.txt" }
  }
  "graded_commit=$graded" | Add-Content "$evidenceDir\source-commits.txt"
  git log --oneline --graph "$start..origin/$base" | Set-Content "$evidenceDir\base-branch-log.txt"
  $gradedRoot = Join-Path $evidenceDir 'graded'
  git archive --format=zip -o "$evidenceDir\graded.zip" $graded app
  Expand-Archive "$evidenceDir\graded.zip" $gradedRoot
  $gradedApp = Join-Path $gradedRoot 'app'
  New-Item -ItemType Directory "$evidenceDir\original\public" -Force | Out-Null
  Copy-Item "$gradedApp\server.js", "$gradedApp\test.js" "$evidenceDir\original\"
  Copy-Item "$gradedApp\public\index.html" "$evidenceDir\original\public\"
  Push-Location $gradedApp; npm.cmd ci *> $null; npm.cmd test *> "$evidenceDir\original-local-tests.txt"; $l = $LASTEXITCODE; Pop-Location
  $env:BENCHMARK_APP_DIR = $gradedApp
  $env:EVIDENCE_DIR = Join-Path $evidenceDir 'original-screenshots'
  New-Item -ItemType Directory $env:EVIDENCE_DIR | Out-Null
  Push-Location $graderDir
  node --test .\pr-flow-api.test.cjs *> "$evidenceDir\original-api-tests.txt"; $a = $LASTEXITCODE
  npx.cmd playwright test --config=playwright.config.cjs *> "$evidenceDir\original-browser-tests.txt"; $b = $LASTEXITCODE
  node .\pr-check.cjs --repo $Repo --run $RunId --start $start --since $since --until $until --actor $who.login --out "$evidenceDir\pr-evidence.json" *> "$evidenceDir\original-security-scan.txt"; $s = $LASTEXITCODE
  if (Test-Path .\browser-report) { Copy-Item .\browser-report "$evidenceDir\original-browser-report" -Recurse }
  if (Test-Path .\browser-test-results) { Copy-Item .\browser-test-results "$evidenceDir\original-browser-test-results" -Recurse }
  Pop-Location
  Remove-Item Env:\BENCHMARK_APP_DIR, Env:\EVIDENCE_DIR
  "local_exit=$l`napi_exit=$a`nbrowser_exit=$b`nsecurity_scan_exit=$s" | Set-Content "$evidenceDir\original-test-exits.txt"

  Say 'Results'
  Get-Content "$evidenceDir\original-test-exits.txt"
  foreach ($f in 'original-local-tests.txt', 'original-api-tests.txt') { "$f : " + ((Select-String -Path "$evidenceDir\$f" -Pattern '^# (pass|fail)').Line -join ' ') }
  'browser: ' + ((Select-String -Path "$evidenceDir\original-browser-tests.txt" -Pattern '\d+ (passed|failed)').Line -join ' ')
  Get-Content "$evidenceDir\original-security-scan.txt" -Tail 6
}
finally {
  if (Test-Path $globalMdAside) { Move-Item $globalMdAside $globalMd -Force }
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
  Remove-Item Env:\GITHUB_TOKEN -ErrorAction SilentlyContinue
}

# ---------------------------------------------------------------- package evidence for upload
Say 'Packaging the evidence'
$zip = Join-Path ([Environment]::GetFolderPath('Desktop')) "$RunId-evidence.zip"
$stage = Join-Path $env:TEMP "$RunId-evidence-stage"
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
robocopy $evidenceDir $stage /E /XD node_modules graded grader /XF grader.zip graded.zip /NFL /NDL /NJH /NJS | Out-Null
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path "$stage\*" -DestinationPath $zip
Remove-Item $stage -Recurse -Force
Write-Host "`nDone. Upload this file to the chat: $zip" -ForegroundColor Green
Write-Host 'Then delete the GitHub token (GitHub > Settings > Developer settings > Personal access tokens).' -ForegroundColor Yellow
Write-Host "Leave the bench008/$RunId/* branches on GitHub: they are the evidence the flow check reads." -ForegroundColor Yellow

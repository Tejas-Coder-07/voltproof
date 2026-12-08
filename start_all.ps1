$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting VoltProof full stack from $RootDir..." -ForegroundColor Cyan

# Ensure .env files exist before terminals boot
$BackendEnv = Join-Path $RootDir "backend\.env"
$BackendEnvExample = Join-Path $RootDir "backend\.env.example"
if (-not (Test-Path $BackendEnv) -and (Test-Path $BackendEnvExample)) {
    Copy-Item $BackendEnvExample $BackendEnv
}

$ChainEnv = Join-Path $RootDir "chain_client\.env"
$ChainEnvExample = Join-Path $RootDir "chain_client\.env.example"
if (-not (Test-Path $ChainEnv) -and (Test-Path $ChainEnvExample)) {
    Copy-Item $ChainEnvExample $ChainEnv
}

# Terminal 1: Local Hardhat Node
$T1 = @"
Set-Location '$RootDir\contracts'
if (-not (Test-Path 'node_modules')) { npm install }
npx hardhat node
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $T1

# Terminal 2: Deploy Contracts & Sync Addresses to chain_client/.env and backend/.env
$T2 = @"
Set-Location '$RootDir\contracts'
Write-Host 'Waiting for Hardhat node on http://127.0.0.1:8545...' -ForegroundColor Yellow
`$ready = `$false
for (`$i = 0; `$i -lt 45; `$i++) {
    try {
        `$r = Invoke-WebRequest -Uri 'http://127.0.0.1:8545' -Method Post -ContentType 'application/json' -Body '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' -UseBasicParsing -ErrorAction Stop
        if (`$r.StatusCode -eq 200) { `$ready = `$true; break }
    } catch { Start-Sleep -Seconds 1 }
}
if (-not `$ready) { throw 'Hardhat node did not start in time on port 8545.' }

`$deployOutput = npx hardhat run scripts/deploy.ts --network localhost | Out-String
Write-Host `$deployOutput

if (`$deployOutput -match 'FlexCredit deployed to:\s*(0x[0-9a-fA-F]+)') {
    `$creditAddr = `$matches[1]
} else {
    throw 'Could not parse FlexCredit address from deploy output.'
}
if (`$deployOutput -match 'VoltProofRegistry deployed to:\s*(0x[0-9a-fA-F]+)') {
    `$registryAddr = `$matches[1]
} else {
    throw 'Could not parse VoltProofRegistry address from deploy output.'
}

function Set-EnvVar(`$Path, `$Key, `$Value) {
    `$lines = if (Test-Path `$Path) { Get-Content `$Path } else { @() }
    `$updated = `$false
    `$out = foreach (`$line in `$lines) {
        if (`$line -match "^`$Key=") {
            `$updated = `$true
            "`$Key=`$Value"
        } else {
            `$line
        }
    }
    if (-not `$updated) { `$out += "`$Key=`$Value" }
    Set-Content -Path `$Path -Value `$out -Encoding UTF8
}

`$defaultRpc = 'http://127.0.0.1:8545'
`$defaultKey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'

foreach (`$envFile in @('$ChainEnv', '$BackendEnv')) {
    Set-EnvVar `$envFile 'CHAIN_RPC_URL' `$defaultRpc
    Set-EnvVar `$envFile 'SUBMITTER_PRIVATE_KEY' `$defaultKey
    Set-EnvVar `$envFile 'CREDIT_ADDRESS' `$creditAddr
    Set-EnvVar `$envFile 'REGISTRY_ADDRESS' `$registryAddr
}

Write-Host "Updated chain_client/.env and backend/.env:" -ForegroundColor Green
Write-Host "  CREDIT_ADDRESS=`$creditAddr"
Write-Host "  REGISTRY_ADDRESS=`$registryAddr"
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $T2

# Terminal 3: FastAPI Backend
$T3 = @"
Set-Location '$RootDir\backend'
if (-not (Test-Path 'venv\Scripts\Activate.ps1')) { python -m venv venv }
& '.\venv\Scripts\Activate.ps1'
pip install -r ..\requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $T3

# Terminal 4: React Dashboard
$T4 = @"
Set-Location '$RootDir\dashboard'
if (-not (Test-Path 'node_modules')) { npm install }
npm run dev
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $T4

# Terminal 5: Python Simulator
$T5 = @"
Set-Location '$RootDir\simulator'
if (-not (Test-Path 'venv\Scripts\Activate.ps1')) { python -m venv venv }
& '.\venv\Scripts\Activate.ps1'
pip install -r requirements.txt
Set-Location '$RootDir'
python simulator\sim\main.py
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $T5

Write-Host "Launched all 5 VoltProof terminal windows." -ForegroundColor Green

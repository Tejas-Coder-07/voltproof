$ErrorActionPreference = 'Stop'
$repoRoot = $PSScriptRoot

function Start-HiddenPowerShell {
    param(
        [Parameter(Mandatory = $true)][string]$WorkingDirectory,
        [Parameter(Mandatory = $true)][string]$Command
    )

    $safeDirectory = $WorkingDirectory.Replace("'", "''")
    $innerCommand = "Set-Location -LiteralPath '$safeDirectory'; $Command"
    $arguments = "-NoProfile -ExecutionPolicy Bypass -NoExit -Command `"$innerCommand`""
    Start-Process -FilePath 'powershell.exe' -ArgumentList $arguments -WindowStyle Hidden
}

$contractsDir = Join-Path $repoRoot 'contracts'
$backendDir = Join-Path $repoRoot 'backend'
$dashboardDir = Join-Path $repoRoot 'dashboard'

Write-Host 'Starting Hardhat node...'
Start-HiddenPowerShell -WorkingDirectory $contractsDir -Command 'npx hardhat node'

$rpcReady = $false
for ($attempt = 0; $attempt -lt 30; $attempt++) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $result = $client.BeginConnect('127.0.0.1', 8545, $null, $null)
        if ($result.AsyncWaitHandle.WaitOne(1000, $false)) {
            $client.EndConnect($result)
            $rpcReady = $true
            break
        }
    }
    catch {
        # Hardhat may still be starting.
    }
    finally {
        $client.Close()
    }
    Start-Sleep -Seconds 1
}

if (-not $rpcReady) {
    throw 'Hardhat node did not become ready on 127.0.0.1:8545.'
}

Write-Host 'Starting FastAPI backend...'
Start-HiddenPowerShell `
    -WorkingDirectory $backendDir `
    -Command "& '.\venv\Scripts\Activate.ps1'; uvicorn app.main:app --reload"

Write-Host 'Starting React dashboard...'
Start-HiddenPowerShell -WorkingDirectory $dashboardDir -Command 'npm run dev'

Start-Sleep -Seconds 5
Start-Process 'http://localhost:5173'

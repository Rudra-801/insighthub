param([switch]$Seed)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$localData = Join-Path $env:LOCALAPPDATA 'InsightHub'
$mongo = Join-Path $localData 'mongod.exe'
$configuration = Join-Path $root 'backend/.env'

if (!(Test-Path -LiteralPath $configuration)) {
    throw 'Create backend/.env using the setup instructions in README.md.'
}

$configuredForLocalMongo = Select-String -LiteralPath $configuration -Quiet -Pattern '^MONGODB_URI=mongodb://127\.0\.0\.1:27018/insighthub\s*$'
if ($configuredForLocalMongo -and !(Get-NetTCPConnection -LocalPort 27018 -State Listen -ErrorAction SilentlyContinue)) {
    if (!(Test-Path -LiteralPath $mongo)) {
        throw 'Start your MongoDB server, or update MONGODB_URI using README.md.'
    }
    New-Item -Path (Join-Path $localData 'mongo-data') -ItemType Directory -Force | Out-Null
    Start-Process -FilePath $mongo -WorkingDirectory $localData -WindowStyle Hidden -ArgumentList @(
        '--bind_ip', '127.0.0.1', '--port', '27018', '--dbpath', 'mongo-data', '--logpath', 'mongo.log', '--logappend'
    )
}

Push-Location $root
try {
    if ($Seed) {
        npm --prefix backend run seed
        if ($LASTEXITCODE -ne 0) { throw 'The seed command failed.' }
    }
    npm run dev
    if ($LASTEXITCODE -ne 0) { throw 'The development server exited with an error.' }
} finally {
    Pop-Location
}

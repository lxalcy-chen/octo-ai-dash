param(
  [int]$WebPort = 8080,
  [int]$LottiePort = 3000
)

$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$LogDir = Join-Path $Root "logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Test-PortListening {
  param([int]$Port)

  $connections = @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
  return $connections.Count -gt 0
}

function Start-NpmService {
  param(
    [string]$Name,
    [string[]]$Arguments,
    [int]$Port
  )

  if (Test-PortListening -Port $Port) {
    Write-Output "$Name already listening on port $Port."
    return
  }

  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $stdout = Join-Path $LogDir "$Name-$Port-$stamp.out.log"
  $stderr = Join-Path $LogDir "$Name-$Port-$stamp.err.log"

  $process = Start-Process `
    -FilePath "npm.cmd" `
    -ArgumentList $Arguments `
    -WorkingDirectory $Root `
    -WindowStyle Hidden `
    -RedirectStandardOutput $stdout `
    -RedirectStandardError $stderr `
    -PassThru

  Start-Sleep -Seconds 5

  if (Test-PortListening -Port $Port) {
    Write-Output "$Name started on port $Port. PID: $($process.Id). Logs: $stdout"
  } else {
    Write-Warning "$Name has not opened port $Port yet. Check logs: $stdout and $stderr"
  }
}

Start-NpmService -Name "web-backend" -Arguments @("run", "dev") -Port $WebPort
Start-NpmService -Name "lottie-preview" -Arguments @("run", "lottie:preview:serve") -Port $LottiePort

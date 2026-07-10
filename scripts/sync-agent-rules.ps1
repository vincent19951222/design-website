$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root 'CLAUDE.md'
$target = Join-Path $root 'AGENTS.md'

Copy-Item -LiteralPath $source -Destination $target -Force

$sourceHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $source).Hash
$targetHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $target).Hash
if ($sourceHash -ne $targetHash) {
  throw 'AGENTS.md does not match CLAUDE.md'
}

Write-Output 'AGENTS.md synchronized from CLAUDE.md'

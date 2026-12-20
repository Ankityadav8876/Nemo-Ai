$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
node .\scripts\preview.cjs
if ($LASTEXITCODE -ne 0) { throw 'Nemo could not start. Review the terminal output.' }

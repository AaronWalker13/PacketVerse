param([switch]$Export, [switch]$ExportOnly)

$ErrorActionPreference = "Stop"
Push-Location -LiteralPath $PSScriptRoot
try {
    if (!$ExportOnly) {
        New-Item -ItemType Directory -Path build -Force | Out-Null
        $flags = @("-std=c++17", "-Wall", "-Wextra", "src/router.cpp", "-o", "build/router.exe")
        if (Get-Command g++ -ErrorAction SilentlyContinue) {
            & g++ @flags
        } elseif (Get-Command clang++ -ErrorAction SilentlyContinue) {
            & clang++ @flags
        } elseif (Get-Command zig -ErrorAction SilentlyContinue) {
            & zig c++ @flags
        } else {
            throw "Install g++, clang++ or Zig on PATH."
        }
        if ($LASTEXITCODE -ne 0) { throw "Build failed" }
    }
    if ($Export -or $ExportOnly) {
        # The classic simulator writes routes.js in its working directory.
        Set-Location -LiteralPath js
        & ..\build\router.exe --export
        if ($LASTEXITCODE -ne 0) { throw "Replay export failed" }
    }
} finally {
    Pop-Location
}

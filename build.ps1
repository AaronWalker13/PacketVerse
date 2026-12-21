$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$flags = @("-std=c++17", "-Wall", "-Wextra", "router.cpp", "-o", "router.exe")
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

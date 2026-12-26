param([string]$Destination = (Join-Path $PSScriptRoot '..\PacketVerse.zip'))

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression,System.IO.Compression.FileSystem
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$target = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Destination)
if ([IO.Path]::GetExtension($target) -ne '.zip') { throw 'Choose a .zip destination.' }
$files = @('index.html','replay.html','certificate.html','README.md','GUIDE.md','build.ps1','scripts/package.ps1')
foreach ($folder in 'assets/images','css','js','src','tests','vendor') {
    foreach ($file in Get-ChildItem -LiteralPath (Join-Path $root $folder) -File) {
        if ($file.Name -in 'mobile3d.png','preview.png') { continue }
        $files += "$folder/$($file.Name)"
    }
}

# Use slash-separated entries on Windows so extraction works across platforms.
$temp = "$target.$([guid]::NewGuid()).tmp"
$zip = [IO.Compression.ZipFile]::Open($temp, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($name in $files) {
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, (Join-Path $root $name), $name) | Out-Null
    }
} finally {
    $zip.Dispose()
}
Move-Item -LiteralPath $temp -Destination $target -Force
Write-Output "Packaged $($files.Count) files in $target"

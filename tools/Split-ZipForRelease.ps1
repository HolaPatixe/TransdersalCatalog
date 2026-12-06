param(
    [Parameter(Mandatory = $true)]
    [string]$ZipPath,

    [string]$OutputDirectory,

    [ValidateRange(100, 1900)]
    [int]$PartSizeMB = 1800
)

$ErrorActionPreference = 'Stop'
$sourcePath = (Resolve-Path -LiteralPath $ZipPath).Path
$sourceInfo = Get-Item -LiteralPath $sourcePath
if ($sourceInfo.PSIsContainer) { throw 'ZipPath must point to a ZIP file.' }

if ([string]::IsNullOrWhiteSpace($OutputDirectory)) {
    $OutputDirectory = Join-Path $sourceInfo.DirectoryName ($sourceInfo.BaseName + '-release-parts')
}
if (Test-Path -LiteralPath $OutputDirectory) {
    if ((Get-ChildItem -LiteralPath $OutputDirectory -Force | Measure-Object).Count -gt 0) {
        throw 'OutputDirectory already exists and is not empty. Choose a new folder.'
    }
} else {
    New-Item -ItemType Directory -Path $OutputDirectory | Out-Null
}

$partLimit = [int64]$PartSizeMB * 1MB
$buffer = New-Object byte[] (1MB)
$parts = [System.Collections.Generic.List[object]]::new()
$sourceStream = [System.IO.File]::OpenRead($sourcePath)
try {
    $partNumber = 1
    while ($sourceStream.Position -lt $sourceStream.Length) {
        $partName = $sourceInfo.Name + '.' + $partNumber.ToString('000')
        $partPath = Join-Path $OutputDirectory $partName
        $output = [System.IO.File]::Open($partPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write)
        $hasher = [System.Security.Cryptography.IncrementalHash]::CreateHash([System.Security.Cryptography.HashAlgorithmName]::SHA256)
        [int64]$partSize = 0
        try {
            while ($partSize -lt $partLimit -and $sourceStream.Position -lt $sourceStream.Length) {
                $wanted = [int][Math]::Min($buffer.Length, $partLimit - $partSize)
                $read = $sourceStream.Read($buffer, 0, $wanted)
                if ($read -le 0) { break }
                $output.Write($buffer, 0, $read)
                $hasher.AppendData($buffer, 0, $read)
                $partSize += $read
            }
        } finally {
            $output.Dispose()
        }
        $hash = [BitConverter]::ToString($hasher.GetHashAndReset()).Replace('-', '').ToLowerInvariant()
        $hasher.Dispose()
        $parts.Add([ordered]@{ file_name = $partName; size_bytes = $partSize; sha256 = $hash })
        Write-Host ($partName + '  ' + $partSize + ' bytes  sha256=' + $hash)
        $partNumber++
    }
} finally {
    $sourceStream.Dispose()
}

$manifestPath = Join-Path $OutputDirectory 'parts-manifest.json'
[ordered]@{ package_mode = 'split_zip'; parts = $parts } |
    ConvertTo-Json -Depth 5 |
    Set-Content -LiteralPath $manifestPath -Encoding utf8
Write-Host ('Manifest: ' + $manifestPath)
Write-Host 'Upload each numbered part to one GitHub Release, then list their URLs in the same order in catalogo.json.'

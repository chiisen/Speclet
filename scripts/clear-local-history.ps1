param([switch]$Apply)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$targets = @('speclet/changes/archive', 'docs/superpowers')

$candidates = foreach ($target in $targets) {
    $directory = $repoRoot
    foreach ($segment in ($target -split '/')) {
        $directory = Join-Path $directory $segment
        $item = Get-Item -LiteralPath $directory -Force -ErrorAction SilentlyContinue
        if ($null -eq $item) { break }
        if (-not $item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw "清理路徑不是一般目錄：$directory"
        }
    }
    if ($null -eq $item) { continue }

    foreach ($entry in Get-ChildItem -LiteralPath $item.FullName -Force) {
        if ($entry.Name -eq '.gitkeep' -or ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            continue
        }
        if ($target -eq $targets[0] -and (-not $entry.PSIsContainer -or $entry.Name -notmatch '^\d{4}-\d{2}-\d{2}-.+$')) {
            continue
        }
        if ([IO.Path]::GetDirectoryName($entry.FullName) -ne $item.FullName) {
            throw "清理路徑超出目標目錄：$($entry.FullName)"
        }
        $entry.FullName
    }
}

if (-not $candidates) {
    Write-Output '沒有符合條件的封存或草稿。'
    return
}

foreach ($path in $candidates) {
    if ($Apply) {
        Remove-Item -LiteralPath $path -Recurse -Force
        Write-Output "已清理 $path"
    } else {
        Write-Output "預計清理 $path"
    }
}

param(
  [string]$InputDir = "frontend/public/generated/software-engineering-boomerang-seq",
  [string]$OutputDir = "frontend/public/generated/software-engineering-cutout-seq"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

if (-not (Test-Path -LiteralPath $OutputDir)) {
  New-Item -ItemType Directory -Path $OutputDir | Out-Null
}

$inputRoot = (Resolve-Path -LiteralPath $InputDir).Path
$outputRoot = (Resolve-Path -LiteralPath $OutputDir).Path

$files = Get-ChildItem -LiteralPath $inputRoot -Filter "*.png" | Sort-Object Name

foreach ($file in $files) {
  $sourceBitmap = [System.Drawing.Bitmap]::new($file.FullName)
  $bitmap = [System.Drawing.Bitmap]::new($sourceBitmap.Width, $sourceBitmap.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)

  try {
    $graphics.DrawImage($sourceBitmap, 0, 0, $sourceBitmap.Width, $sourceBitmap.Height)

    for ($y = 0; $y -lt $bitmap.Height; $y++) {
      for ($x = 0; $x -lt $bitmap.Width; $x++) {
        $pixel = $bitmap.GetPixel($x, $y)

        $r = [int]$pixel.R
        $g = [int]$pixel.G
        $b = [int]$pixel.B
        $a = [int]$pixel.A

        $channelSpread = [Math]::Max([Math]::Abs($r - $g), [Math]::Max([Math]::Abs($g - $b), [Math]::Abs($r - $b)))
        $minChannel = [Math]::Min($r, [Math]::Min($g, $b))

        if ($channelSpread -le 8 -and $minChannel -ge 248) {
          $alphaScale = (253 - $minChannel) / 5.0
          if ($alphaScale -lt 0) { $alphaScale = 0 }
          if ($alphaScale -gt 1) { $alphaScale = 1 }

          $newAlpha = [int][Math]::Round($a * $alphaScale)
          $bitmap.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($newAlpha, $r, $g, $b))
        }
      }
    }

    $outputPath = Join-Path $outputRoot $file.Name
    $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Output "Wrote $outputPath"
  }
  finally {
    $graphics.Dispose()
    $sourceBitmap.Dispose()
    $bitmap.Dispose()
  }
}

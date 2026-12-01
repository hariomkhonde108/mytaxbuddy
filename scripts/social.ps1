Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force public/og | Out-Null

$palette = [regex]::Match((Get-Content -Raw src/styles/tokens.css), '(?s):root\s*\{([^}]+)\}').Groups[1].Value
function Get-PaletteColor([string] $name) {
  $pattern = '(?m)^[ ]*--' + [regex]::Escape($name) + ':\s*(#[0-9a-fA-F]{6});'
  $match = [regex]::Match($palette, $pattern)
  if (!$match.Success) {
    $alias = [regex]::Match($palette, '(?m)^[ ]*--' + [regex]::Escape($name) + ':\s*var\(--([a-z-]+)\);')
    if ($alias.Success) { return Get-PaletteColor $alias.Groups[1].Value }
    throw "Missing brand color $name"
  }
  $match.Groups[1].Value
}
$paper = Get-PaletteColor 'paper'
$brandColor = Get-PaletteColor 'brand'
$deep = Get-PaletteColor 'deep'
$accent = Get-PaletteColor 'saffron'
$ink = Get-PaletteColor 'ink'
$heroInk = Get-PaletteColor 'hero-ink'
function Convert-Color([string] $hex) { [Drawing.ColorTranslator]::FromHtml($hex) }

$svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="' + $deep + '"/><path d="M8 10h16v11h-8l-4 3v-3H8z" fill="none" stroke="' + $heroInk + '" stroke-width="1.65" stroke-linejoin="round"/><path d="m12 15 2.5 2.5L20 12" fill="none" stroke="' + $accent + '" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>'
$svg | Set-Content -Encoding utf8 public/mark.svg
$manifest = Get-Content -Raw public/manifest.webmanifest | ConvertFrom-Json
$manifest.background_color = $paper
$manifest.theme_color = $deep
$manifest | ConvertTo-Json -Depth 5 -Compress | Set-Content -Encoding utf8 public/manifest.webmanifest

foreach ($size in 192,512) {
  $image = [Drawing.Bitmap]::new($size,$size)
  $context = [Drawing.Graphics]::FromImage($image)
  $context.SmoothingMode = 'AntiAlias'
  $context.ScaleTransform($size / 32,$size / 32)
  $context.Clear((Convert-Color $deep))
  $outline = [Drawing.Pen]::new((Convert-Color $heroInk),1.65)
  $detail = [Drawing.Pen]::new((Convert-Color $accent),1.65)
  $context.DrawPolygon($outline,[Drawing.Point[]]@([Drawing.Point]::new(8,10),[Drawing.Point]::new(24,10),[Drawing.Point]::new(24,21),[Drawing.Point]::new(16,21),[Drawing.Point]::new(12,24),[Drawing.Point]::new(12,21),[Drawing.Point]::new(8,21)))
  $context.DrawLines($detail,[Drawing.PointF[]]@([Drawing.PointF]::new(12,15),[Drawing.PointF]::new(14.5,17.5),[Drawing.PointF]::new(20,12)))
  $image.Save((Join-Path (Get-Location) "public/icon-$size.png"),[Drawing.Imaging.ImageFormat]::Png)
  $outline.Dispose(); $detail.Dispose(); $context.Dispose(); $image.Dispose()
}

$titles = @{ index='Turn a salary offer into a payslip.'; tax='Compare income tax regimes'; salary='From CTC to in-hand salary'; ctc='What is CTC?'; emi='Calculate your loan EMI'; sip='Project your SIP'; itr='Which ITR form should I file?'; hra='Estimate your HRA exemption'; ppf='Project your PPF balance'; deposit='Compare FD and RD maturity'; housing='Estimate home loan eligibility'; gst='Add or remove GST'; equity='Estimate equity capital gains tax'; gratuity='Estimate your gratuity'; nps='Project your NPS corpus'; prepay='Plan a loan prepayment'; resources='Know where to check.' }
foreach ($key in $titles.Keys) {
  $image = [Drawing.Bitmap]::new(1200,630)
  $context = [Drawing.Graphics]::FromImage($image)
  $context.TextRenderingHint = 'AntiAliasGridFit'
  $context.Clear((Convert-Color $paper))
  $highlight = [Drawing.SolidBrush]::new((Convert-Color $accent))
  $brand = [Drawing.SolidBrush]::new((Convert-Color $brandColor))
  $text = [Drawing.SolidBrush]::new((Convert-Color $ink))
  $title = [Drawing.Font]::new('Georgia',49)
  $small = [Drawing.Font]::new('Arial',24)
  $context.FillRectangle($highlight,74,80,12,470)
  $context.DrawString('MyTaxBuddy  /  India', $small, $brand, 119, 119)
  $context.DrawString($titles[$key], $title, $text, [Drawing.RectangleF]::new(119,220,980,210))
  $context.DrawString('Free personal finance tools', $small, $brand, 119, 470)
  $image.Save((Join-Path (Get-Location) ('public/og/' + $key + '.png')),[Drawing.Imaging.ImageFormat]::Png)
  $highlight.Dispose(); $brand.Dispose(); $text.Dispose(); $title.Dispose(); $small.Dispose(); $context.Dispose(); $image.Dispose()
}


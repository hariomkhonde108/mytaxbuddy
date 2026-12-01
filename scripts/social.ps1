Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force public/og | Out-Null
$titles = @{ index='Know where your money goes.'; tax='Compare income tax regimes'; salary='From CTC to in-hand salary'; ctc='What is CTC?'; emi='Calculate your loan EMI'; sip='Project your SIP'; itr='Which ITR form should I file?'; hra='Estimate your HRA exemption'; ppf='Project your PPF balance'; deposit='Compare FD and RD maturity'; housing='Estimate home loan eligibility'; gst='Add or remove GST'; equity='Estimate equity capital gains tax'; gratuity='Estimate your gratuity'; nps='Project your NPS corpus'; prepay='Plan a loan prepayment' }
foreach ($key in $titles.Keys) {
  $bitmap = [Drawing.Bitmap]::new(1200,630)
  $canvas = [Drawing.Graphics]::FromImage($bitmap)
  $canvas.TextRenderingHint = 'AntiAliasGridFit'
  $canvas.Clear([Drawing.ColorTranslator]::FromHtml('#f7f3e9'))
  $forest = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#146544'))
  $ink = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#202822'))
  $title = [Drawing.Font]::new('Georgia',49)
  $brand = [Drawing.Font]::new('Arial',24)
  $canvas.FillRectangle($forest,73,80,16,470)
  $canvas.DrawString('RUPEE LEDGER  /  INDIA', $brand, $forest, 119, 119)
  $canvas.DrawString($titles[$key], $title, $ink, [Drawing.RectangleF]::new(119,220,980,200))
  $canvas.DrawString('Free personal finance tools', $brand, $forest, 119, 470)
  $bitmap.Save((Join-Path (Get-Location) ('public/og/' + $key + '.png')), 'Png')
  $canvas.Dispose()
  $bitmap.Dispose()
}

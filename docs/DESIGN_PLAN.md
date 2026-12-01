# MyTaxBuddy design plan

## Concept

Open on a live Indian payslip, with one annual CTC input feeding a salary flow that separates money deposited in the bank, income tax, employee provident fund and other costs.

## Palette

- **Graphite** `#14161F` is the text and the salary-flow surface.
- **Cool paper** `#F7F7FA` is the light canvas.
- **Lavender** `#C9BDEB` places secondary payroll and employer bands in the same visual family.
- **Saffron** `#F2B230` highlights in-hand amounts on graphite, the main action and tax outflow.
- **Sea-blue** `#3FA9C4` marks take-home pay throughout the flow.
- **Stone** `#8E8A82` is a reference for neutral amounts and outlines. Use derived contrast-safe tones for text and UI borders.

These are colour references. The design uses no banknote artwork, denomination graphics or security patterns. In dark mode, a cool charcoal canvas and distinct slate surfaces keep the flow separate. Graphite labels sit on light accents. Light text and saffron numerals sit on the dark flow surface. Semantic labels always accompany colour.

## Type

Use **Bricolage Grotesque** for headings and the large rupee result. Its round counters and uneven proportions feel closer to a contemporary app than a financial newspaper. Use **Atkinson Hyperlegible Next** for labels, body text and tables. Its differentiated digits make amounts easier to scan. Verify the rupee glyph and tabular numbers in the browser. Pair future Hindi with **Noto Sans Devanagari** and check mixed rupee, Hindi and Latin-number layouts before release. Keep a system fallback for unsupported glyphs.

## Home wireframe

```
Desktop
┌─ MyTaxBuddy ─── Tools  Learn  Resources  My Plan ─ Search  Theme ─┐
│ ┌─ Turn a salary offer into a payslip ──────────────────────────┐ │
│ │ Annual CTC [ ₹ 15,00,000 ]     ₹1,09,061 monthly in hand     │ │
│ │ [──── slider ────]            ═══ Live salary flow ═══════  │ │
│ │ Adjust offer details          Take-home    Tax              │ │
│ │                               Employee PF  Other costs      │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ Compare tax regimes   /   Find another tool   /   Official help   │
└─────────────────────────────────────────────────────────────────┘

375 px
┌─ Mark, search, theme ───┐
│ Turn a salary offer    │
│ into a payslip         │
│ ₹1,09,061 monthly      │
│ ═ Live salary flow ═══ │
│ Take-home  Tax         │
│ PF         Other costs │
│ Annual CTC   ₹15,00,000 │
│ ─────── slider ─────── │
│ Adjust offer details   │
└────────────────────────┘
```

## Income tax wireframe

```
Desktop                              375 px
Income tax calculator                Income tax calculator
Compare regimes for the same year    ₹0 example new-regime tax
┌─ Annual salary ─┬─ Tax result ──┐  ─ New-regime bar
│ ₹12,00,000      │ ₹0            │  ━ Old-regime bar
│ Guided control  │ New / Old     │  Annual salary
│ More accurate   │ Tax breakdown │  ₹12,00,000  [slider]
└─────────────────┴───────────────┘  More accurate / tax breakdown
Source and assumptions               Source and assumptions
```

## What makes it recognisable

- Use visibly different branches to link the amount received with the cash and employer costs that account for the whole package. Label annual components and the monthly headline separately.
- Make the calculation respond beside the edited input. Preserve a worked example without JavaScript and retain a text equivalent for each branch.
- Use a single dark salary-flow surface. Calculator controls, Resources and other pages stay quiet, with selective boundaries, familiar controls and no decorative movement.
- Build the flow from original SVG geometry or lightweight CSS. Keep the branch structure meaningful in grayscale and reduced motion.

## Review against the banned defaults

The prior indigo draft repeated a dark gradient hero and a dark result card on each route. This plan removes the repeated gradient. Only the homepage salary flow gets a large dark surface. Other page titles align on cool paper. The earlier serif headline over warm paper is replaced by two sans-serif families and a cooler canvas. Secondary tools use an ordered directory with varied rhythm instead of a repeated promotional card grid. The only movement communicates a changing amount or flow. The layout uses ordinary sentence case, descriptive links and original tool glyphs. The revised plan adds explicit monthly and annual labels after reviewing the risk of a generic visual chart that hides the real payslip relationships.

Independent review tightened the mobile order. The amount and flow stay first, the annual CTC input follows immediately, and the annual legend can use two simple rows. Employer PF belongs in other costs, separate from the employee PF branch. The expanded salary breakdown explains all included amounts.

The supplied visual reference supports a stronger type scale and a clear split between the introduction and the working area. MyTaxBuddy borrows that hierarchy while keeping its own payslip flow, navigation, sentence-case typography and cool-paper palette.

The second reference clarified how fast people should be able to jump to a tool. A short icon-led Quick access strip now follows the payslip. It uses the existing four entry points, without carrying over the reference's sidebar, icons or dashboard content.

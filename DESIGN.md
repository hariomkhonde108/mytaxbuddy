# MyTaxBuddy design

The [design plan](docs/DESIGN_PLAN.md) defines the concept, typography and wireframes. The homepage opens on a working payslip. Enter annual cost to company on the left and watch the monthly bank amount and annual payroll split on the right. At phone widths, the amount and flow precede the input.

## Palette and type

All UI colours live in [tokens.css](src/styles/tokens.css). The six source colours are graphite #14161F, cool paper #F7F7FA, lavender #C9BDEB, saffron #F2B230, sea-blue #3FA9C4 and stone #8E8A82. The colours draw on banknotes without reproducing their artwork. Graphite sets off the live flow, saffron highlights the monthly amount and the primary action, and sea-blue represents take-home. Lavender tones distinguish deductions and employer costs. Text and borders use contrast-safe aliases. Dark mode has its own canvas, surfaces and text.

Bricolage Grotesque gives headings and figures a compact, confident shape. Atkinson Hyperlegible Next distinguishes digits and carries the body, labels and ledger. Amounts use tabular numerals and a self-hosted rupee glyph. Noto Sans Devanagari is the planned companion for Hindi.

Run `powershell -File scripts/social.ps1` after changing the default palette to regenerate the app icons, favicon, manifest colours and social cards. Browser share cards read active tokens. In Astro development, append `?theme=plum` for aubergine and peach or `?theme=ink-mono` for near-black and electric blue. Both are available in light and dark mode. Production ignores the query switch.

## Hierarchy and interaction

- **One focal point.** The live SVG flow is the only large dark feature on light Home. Other titles and result cards stay quiet. Quick access sits under the calculator as an icon-led strip. Resources uses a searchable, filterable directory.
- **Reconciliation.** The four annual flow amounts account for the offer. The headline is explicitly monthly. Tax alternatives use the same comparison scale on separate tracks. Loan and salary parts use stacked bars where the values are additive. Keep labels outside coloured bands.
- **Progressive disclosure.** Ask one question at a time. Keep the expanded salary ledger, detailed inputs and result options available. Preserve the server-rendered example.
- **Hierarchy and rhythm.** Use 17px body text, an 8px spacing rhythm, readable prose widths and one elevated calculator surface. Use original rounded-stroke SVG icons with one internal detail.
- **Input and motion.** Keep native keyboard controls and 44px targets. Animate amounts and bar widths on changes only. Honour reduced-motion settings and keep numeric text available independently of the diagram.
- **Trust.** Keep the financial assumptions, sources and calculator inputs on the device. Page measurements are off by default.

## Contrast and review

`npm run test:contrast` checks 474 role pairs across the three palettes in light and dark mode. Normal text must reach 4.5:1 and essential UI must reach 3:1. The lowest checked text and UI values were 5.25:1 and 3.06:1. The script checks buttons, hover and focus states, field borders, foregrounds, chart accents and alert roles. Axe checks rendered pages separately.

1. Checked the first payslip build on five pages, three widths and two modes. The result sat too low on desktop and the input was late on mobile.
2. Moved the title and input into the left column and raised the flow. Detected an implicit mobile grid column and tightened the tablet split.
3. Fixed mobile placement, added the compact Quick access strip and made Resources easier to scan. The final 30 screenshots are in [docs/screenshots/payslip](docs/screenshots/payslip). The older screenshots document prior releases.

The third round also exposed a mobile disclosure overlap and a temporary contrast drop during theme changes. The release recapture verified the corrected grid and immediate surface colours. In Edge, DevTools identified the rupee result as a self-hosted Bricolage glyph run. Four-digit probes using 0, 1, 2 and 8 all measured 96.6875 CSS pixels at the tested viewport.

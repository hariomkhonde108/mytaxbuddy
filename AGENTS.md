# Codex Brief: India Money Tools (working name, pick a better one)

Paste this whole file as your first prompt to Codex. After the first run, save it in the repo root as `AGENTS.md` so every later session follows it.

## 0. Mission

Build a fast, beautiful, **100% client-side** website of personal finance tools for people in India. Real people should find it on Google, use a tool in seconds, trust it, and come back. No backend, no database, no login, no user data ever leaves the browser. Deploys to the edge as static files.

**Do all of this yourself, end to end:** scaffold, build, test, write the README, create the GitHub repo, and push. Use every relevant skill, tool and capability you have (see section 9). Make decisions yourself and explain them briefly in the README. Only stop to ask me if something blocks you (for example GitHub auth).

## 1. Tools to ship in v1

1. **Income Tax Calculator**: salaried individuals, **new vs old regime comparison**, shows which is cheaper and by how much, with a slab-by-slab breakdown, rebate, surcharge and cess.
2. **Salary Breakdown (CTC to in-hand)**: monthly and yearly take-home from CTC. Handles basic, HRA, special allowance, employer and employee PF, gratuity, professional tax, TDS.
3. **CTC Explainer**: a visual walkthrough of what CTC is: fixed vs variable, what is employer cost, what actually reaches the bank. Include a plain-language glossary (Basic, HRA, LTA, PF, gratuity, variable pay, joining bonus, notice period buyout).
4. **EMI Calculator**: loan amount, rate, tenure. Shows amortisation schedule, interest vs principal split, and the effect of part-prepayment.
5. **SIP Calculator**: monthly SIP, step-up SIP, lumpsum, expected return, with an inflation-adjusted view and a clear "this is an illustration, not a promise" note.
6. **ITR Filing Help (guidance, not filing)**:
   - "Which ITR form do I need?" as a short decision wizard (ITR-1 vs ITR-2 vs others).
   - A document checklist (Form 16, AIS/26AS, bank interest certificates, capital gains statements, rent receipts, 80C/80D proofs).
   - Step-by-step explainer of the e-filing flow on the official portal, with links to official pages.
   - Regime-choice helper that reuses the tax calculator.
   - A "common mistakes" section.
7. **More calculators (after the above are solid):** HRA exemption, PPF, FD/RD, home loan eligibility, GST, capital gains (equity), gratuity, NPS, and a loan prepayment planner.

## 2. Hard constraints

- No server, no API routes, no database, no user accounts. Everything computes in the browser.
- No third-party trackers. If analytics is added, use only a privacy-friendly option such as Cloudflare Web Analytics, and mention it in the privacy page.
- Inputs are never sent anywhere. Optionally keep the last inputs in `localStorage` with a visible "clear my data" button.
- Shareable results: encode inputs in the URL hash/query so a result can be shared by link.
- Works offline after first load (basic service worker or PWA manifest).
- Lighthouse targets on mobile: Performance, Accessibility, Best Practices and SEO all 95+. Keep JS per page small.

## 3. Stack (recommended, deviate only with a stated reason)

- **Astro** (static output) for fast, crawlable, SEO-friendly pages, with small interactive islands using **Preact** or **Svelte**.
- **TypeScript** everywhere. Strict mode.
- **Tailwind CSS** is fine, but only with a custom theme (see section 4). No default look.
- Charts: hand-built SVG or a very small chart library. No heavy chart bundles.
- Tests: **Vitest** for all calculation logic, **Playwright** for a few end-to-end smoke tests.
- Hosting target: **Cloudflare Pages** (edge). Include a `wrangler`-free config so a plain Git integration works. Document the deploy steps in the README.

## 4. Design direction (this matters a lot)

The site must **not** look like a generic AI-generated template. Avoid: purple/blue gradient hero, glassmorphism everywhere, emoji as icons, identical rounded cards in a 3-column grid, "Revolutionize your finances" copy, stock illustrations, and the default Inter + shadcn look.

Aim for: **calm, confident, editorial fintech**, like a well-designed financial newspaper crossed with a good banking app.

- **Typography:** pick a distinctive pairing (for example a characterful serif or grotesk for headings with a clean sans for UI, and a tabular-numerals font for figures). Self-host fonts, subset them, use `font-display: swap`. Numbers must use tabular figures so columns line up.
- **Colour:** a restrained palette with one strong accent. Warm off-white background, deep ink text, and a single saturated accent used sparingly for key numbers and actions. Provide a proper **dark mode**, not just inverted colours.
- **Layout:** generous whitespace, strong grid, asymmetric hero, calculators as the hero (the tool is above the fold on every page, no marketing fluff before it).
- **Data display:** results shown big and clear. Use a live-updating breakdown (stacked bar or waterfall) with labels directly on the chart. Animate numbers subtly; respect `prefers-reduced-motion`.
- **Indian context:** format all money with the Indian digit grouping (₹12,34,567) and offer lakh/crore shorthand. Sliders and number inputs stay in sync. Keyboard friendly.
- **Microcopy:** plain, human, specific. Explain every term in one line the first time it appears.
- **Mobile first.** Most users are on phones. Thumb-friendly inputs, sticky result summary on small screens.
- **Accessibility:** WCAG AA contrast, visible focus states, labelled inputs, semantic HTML, screen-reader-friendly chart summaries.

Before building pages, create a short `DESIGN.md` with the palette, type scale, spacing, components and do/don't list, then follow it.

## 5. Accuracy rules (critical: this is money and tax)

- Tax rules change every Budget. **Do not hardcode rates in components.** Keep all slabs, rebates, standard deduction, surcharge thresholds, cess, PF ceilings and similar numbers in versioned data files (for example `src/data/tax/fy-2026-27.json`) with a `source` URL, an `asOf` date and a `lastVerified` date for each block.
- **Verify every figure against official sources** (Income Tax Department / incometax.gov.in, CBDT notifications, the Union Budget documents, EPFO). Do not rely on memory. Note that India's new Income-tax Act is replacing the 1961 Act from 1 April 2026, so check section numbering and terminology and keep user-facing wording simple and correct for the current financial year.
- Support selecting the financial year / assessment year, and show the one being used on every result.
- Cover edge cases: the rebate with marginal relief, surcharge with marginal relief, senior citizens under the old regime, standard deduction differences by regime, employer NPS contribution, and HRA with metro vs non-metro.
- Write unit tests with **hand-checked reference cases** (at least 10 for tax, 5 for salary, 5 for EMI, 5 for SIP). Document each reference case's source or working in a comment.
- Every result page shows a short, honest disclaimer: this is an estimate for information, not tax or financial advice, and users should confirm on the official portal or with a qualified professional. Do not make it scary or bury the tool.

## 6. SEO and growth (our only acquisition channel is Google)

- One page per search intent, with clean URLs, for example `/income-tax-calculator`, `/emi-calculator`, `/sip-calculator`, `/ctc-to-in-hand-salary-calculator`, `/which-itr-form-should-i-file`.
- Each page: a unique title and meta description, one H1, the tool first, then useful explanatory content (how it works, formula, worked example, FAQs with **FAQPage JSON-LD**), and internal links to related tools.
- Also add **SoftwareApplication / WebApplication** structured data, `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph images (generate them), and fast Core Web Vitals.
- Programmatic but genuinely useful pages are welcome, for example "tax on ₹X lakh salary", "EMI for ₹X lakh loan" for common values, as long as each has real unique content and not thin filler. No keyword stuffing, no fake reviews, no AI-padded text.
- Add `/about`, `/privacy`, `/methodology` (how each number is computed, with sources) and `/disclaimer`.

## 7. Repo, quality and delivery

1. Initialise git in a new project folder. Add a sensible `.gitignore`, `LICENSE` (MIT) and a clear `README.md` (what it is, how to run, how to test, how to deploy to Cloudflare Pages, how to update tax data each Budget).
2. Use small, meaningful commits (conventional commit style).
3. Set up **GitHub Actions** for lint, typecheck, unit tests and build on every push and PR.
4. **Create the GitHub repository and push**, using the GitHub CLI:
   - Check `gh auth status`. If not logged in, stop and tell me to run `gh auth login`, then continue.
   - Run `gh repo create <repo-name> --public --source=. --remote=origin --push` (pick a good short repo name).
   - Confirm the push succeeded and print the repo URL.
5. Before finishing, run: typecheck, lint, all tests, production build, and a Lighthouse pass. Fix what fails. Report results honestly, including anything not met.
6. End with a short summary: what was built, repo URL, how to deploy, what is not done yet, and the top 5 next steps.

## 8. Build order

1. Project scaffold, design tokens, `DESIGN.md`, layout, home page.
2. Shared core: Indian currency formatting, input components, URL-state sharing, result and chart components.
3. Tax data files plus the Income Tax Calculator with tests.
4. Salary Breakdown and CTC Explainer.
5. EMI and SIP calculators.
6. ITR help section.
7. SEO layer, legal and about pages, PWA/offline.
8. CI, Lighthouse tuning, README, GitHub push.
9. More calculators.

## 9. Skills to use (and create)

Use any skills available to you for frontend design, testing, accessibility review, SEO, and GitHub workflows. If you do not already have equivalents, create these two small repo-local skills (for example under `.codex/skills/` or the equivalent for your environment) and follow them:

### Skill: `distinctive-ui`
- Before any UI work, re-read `DESIGN.md`.
- Reject default-template looks: no stock gradients, no uniform card grids, no emoji icons, no generic hero copy.
- Choose type, colour and layout deliberately and justify each choice in one line in `DESIGN.md`.
- After building a page, review it at 375px and 1280px widths, in light and dark mode, and fix spacing, hierarchy and contrast issues.

### Skill: `verify-india-finance-rules`
- Never invent or recall tax or finance figures from memory.
- Fetch the official source, record the URL and date in the data file, and add or update a test that locks the value.
- If a source is ambiguous or conflicting, pick the conservative reading, flag it in `docs/OPEN_QUESTIONS.md`, and tell me in the final summary.
- Re-verify all figures whenever the financial year data file changes.

## 10. Definition of done for v1

- All six core tools work, are tested, and are visibly polished on mobile and desktop.
- Lighthouse mobile scores are 95+ across the board, or the shortfall is documented.
- No network requests to third parties on tool pages (verify and say so).
- Code pushed to a new public GitHub repo with CI green.
- README explains how to deploy to Cloudflare Pages in under 10 steps.
## Deployment update

The user selected Vercel and will deploy the site there. Use the instructions in README.md.

## Current site

The public brand is MyTaxBuddy. The rebrand includes guided inputs, device-only scenarios and checklists, a sourced calendar, answer pages and discovery endpoints. See DESIGN.md and docs/LAUNCH_PLAYBOOK.md. Production Vercel Speed Insights is authorised for performance metrics. Strip queries and fragments from its event URLs, and do not send calculator inputs or add other tracking.


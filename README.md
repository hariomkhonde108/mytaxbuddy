# MyTaxBuddy

Free India-focused tools for income tax, CTC and in-hand salary, loan EMI, SIP returns, ITR form selection, HRA, PPF, FD and RD, home loan eligibility, GST, listed equity gains, gratuity, NPS and loan prepayment. All calculations run in the browser. A shared link includes the inputs in a URL fragment. The service worker caches public files for offline access.

## Run and check

Use Node 24 LTS. Run `npm ci`, then `npm run dev`. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` for the production checks. Install the browser with `npx playwright install chromium`, then run `npm run test:e2e`. Browser tests exercise the production build.

Astro emits static HTML. Small native TypeScript modules handle the live tools without a UI runtime. CSS uses the system font stack for zero font requests. The offline service worker comes from the production build. Routes expose readable examples, FAQs and related links in static HTML.

## Deploy on Vercel

1. Import this GitHub repository in Vercel.
2. Select Astro and Node.js 24. Vercel reads the build command and `dist` output directory from `vercel.json`.
3. Set the production environment variable `SITE_URL` to the preferred public origin, such as `https://example.in`. This sets canonical URLs, social images and the sitemap.
4. Deploy from `main` and confirm the public home page and `/sitemap.xml` load at that exact origin.
5. Verify the site in Google Search Console and Bing Webmaster Tools, submit `/sitemap.xml`, and inspect the main calculator URLs.

Vercel's static Astro guidance is at https://vercel.com/docs/frameworks/frontend/astro.

## Update the tax rules

Read the applicable Finance Act, Income-tax Act and notified rules before changing a data file. Add a versioned file under `src/data/tax`, publish the dates and official source URLs, and register the file in `src/lib/calc.ts`. Update selection labels and filing guidance separately to distinguish the tax year from the assessment year. Lock each material change with an independently worked case. Record unsettled questions in [docs/OPEN_QUESTIONS.md](docs/OPEN_QUESTIONS.md).


Google uses the sitemap as a discovery hint. Use the Search Console Pages report to track indexing and the Performance report to find the actual queries, pages and click-through rates. Add deeper guides only when they answer a distinct question with an original worked example. Follow Google’s [sitemap submission guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) after deploying.

## Local features and search launch

Guided mode gives a live estimate and detailed mode exposes every input. My Plan stores scenarios locally, supports JSON import and export, and clears local preferences on request. The filing checklist stays in the browser. Tax calendar reminders download as iCalendar files. Result cards omit numbers by default. Performance measurement is off by default. Set ENABLE_SPEED_INSIGHTS=true on a production Vercel deployment to opt into Speed Insights. The integration removes URL queries and fragments from performance events and does not read calculator fields. For an opt-in deployment, enable Speed Insights in the Vercel project dashboard and then visit the production site.

To submit with IndexNow, set the same `SITE_URL` and `INDEXNOW_KEY` in Vercel and your terminal. Deploy, run `npm run build`, then run `npm run indexnow`. The command checks the deployed key and submits the public sitemap URLs only. See [launch playbook](docs/LAUNCH_PLAYBOOK.md) and [AI visibility checklist](docs/AI_VISIBILITY_CHECKLIST.md).

## Release review

Before and after screenshots are in [docs/screenshots](docs/screenshots). The resources check is advisory because some official portals block automation or intermittently time out.

Local Lighthouse mobile, 1 December 2026. Single synthetic runs using the production build. This is lab data. The Vercel Speed Insights dashboard reports field data from eligible visits.

| Page | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 100 | 100 | 100 | 100 | 0.8 s |
| Income tax | 100 | 100 | 100 | 100 | 0.9 s |
| Resources | 100 | 100 | 100 | 100 | 0.8 s |
| Salary | 100 | 100 | 100 | 100 | 0.9 s |
| EMI | 97 | 100 | 100 | 100 | 0.8 s |
| SIP | 93 | 100 | 100 | 100 | 0.8 s |
| ITR | 96 | 100 | 100 | 100 | 0.9 s |

SIP fell two points below the mobile Performance target in the final full sweep. The earlier measurement was 96. The scored run stayed below the 2.5-second LCP target. Axe reported zero WCAG 2.0/2.1 A and AA violations across nine representative routes in light and dark. The browser suite also verified static examples with JavaScript disabled and checked all tools at 375px, 768px and 1280px.

## Payslip redesign

The [design plan](docs/DESIGN_PLAN.md) records the concept and wireframes. The [design system](DESIGN.md) describes the cool-paper tokens, preview switches and interaction. The [review matrix](docs/screenshots/payslip) covers five pages at 375px, 768px and 1280px in light and dark. Run `npm run test:contrast` for the six palette/mode combinations.

Local mobile Lighthouse on the production build, 1 December 2026. These are synthetic measurements.

| Page | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 100 | 100 | 100 | 100 | 0.8 s |
| Income Tax | 99 | 100 | 100 | 100 | 0.8 s |
| Salary | 100 | 100 | 100 | 100 | 0.8 s |
| EMI | 100 | 100 | 100 | 100 | 0.8 s |
| Resources | 100 | 100 | 100 | 100 | 0.8 s |

Axe reported zero WCAG A and AA violations on nine representative pages in both themes. The two development-only palettes also passed the Home axe check in both modes.

# Kooding Studio

Kooding is a multilingual studio site built with the Next.js App Router, TypeScript, Tailwind CSS, GSAP ScrollTrigger, Lenis, next-intl, Lucide, React Hook Form and Zod. The production build produces independent HTML for each of the 44 content routes and a static 404.

## Local development

Use Node.js 22 or later with npm. Unzip the source, open the Kooding folder in a terminal and run:

```sh
npm ci
npm run dev
```

Open [the local development site](http://localhost:3000). Persian is the first-visit default at `/`. The other editions are at `/en/`, `/tr/` and `/ar/`. The switcher keeps the current page and remembers an explicit language choice on the device.

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

The static preview opens at [port 4173](http://127.0.0.1:4173). The production build is in `out/`. The build wrapper limits concurrent Windows filesystem operations and normalizes a path-separator issue in Next's exported navigation files.

For browser tests, run `npx playwright install chromium`, then build and run `npm test`. To use installed Chrome on PowerShell, set `$env:PLAYWRIGHT_CHANNEL='chrome'` first. The endpoint test is available separately with the configuration described below.

## Configure before deploying

Copy `.env.example` to `.env.local` and set your values before building. All `NEXT_PUBLIC_*` values are public build inputs.

- `NEXT_PUBLIC_SITE_URL` is the production origin, such as `https://www.example.com`, with no path. The build uses it for canonical and alternate-language URLs, social metadata, structured data and the sitemap. A build with an empty origin is marked for preview and disallows indexing.
- `NEXT_PUBLIC_BASE_PATH` is empty for a domain root. Use `/repository-name` for a GitHub Pages project subdirectory.
- `NEXT_PUBLIC_INQUIRY_ENDPOINT` is optional. Leave it empty until the endpoint is ready to receive real inquiries. The form validates locally and reports that sending is unavailable while unset.
- Set `KOODING_ENABLE_LICENSED_FONTS=1` after confirming the applicable Peyda and Dana web-use licenses and making the original WOFF2 files available to the build. The standard export uses open-source Vazirmatn for Persian. Bodoni Moda, Manrope, Space Grotesk, Noto Naskh Arabic and IBM Plex Sans Arabic are self-hosted through their Fontsource packages.

The ZIP supplied the original hero artwork, the transparent wordmark and four promotional covers. The mobile hero is a crop of the original artwork, and the About section uses a temporary CSS-rendered steel-and-copper composition because standalone About artwork was absent. The About backdrop crops the terrain from the original hero. The case studies identify covers as illustrations. There were no verified device captures, technologies, studio contact details, social links or video assets in the handoff. Confirm Arat Holding attribution before publishing. Replace the About visual with the standalone approved artwork if it becomes available.

## Inquiry endpoint

The static site sends an HTTPS JSON POST containing `name`, `email`, `brand`, `type`, `description`, `budget`, `timeframe`, `website`, `companyFax` and `locale`. Optional fields use empty strings. Project-type values come from `src/content/site.ts` or `other`. Budget values are the selected bracket's lower bound in USD, and timeframe values index the locale's published options.

Send a 2xx response with JSON `{"accepted": true}` only after the request is durably accepted. A failed or unconfirmed response preserves the form entries. Configure CORS for the site origin when the endpoint lives on another origin. Keep service credentials on the endpoint. Validate the payload server-side, reject populated `companyFax` honeypots, apply rate limits and add any bot verification needed by the delivery setup. Review the privacy page against the actual delivery, storage and retention process before launch.

To verify the frontend integration with a browser-intercepted endpoint, build with `NEXT_PUBLIC_INQUIRY_ENDPOINT=/test-inquiry`, set `PLAYWRIGHT_TEST_INQUIRY=1`, and run `npm test -- tests/endpoint.spec.ts`. Unset the test endpoint and rebuild before producing public files.

## Static deployment

### Cloudflare Pages

Connect the source repository and select the Next.js static export preset. Set the build command to `npm run build` so the font configuration runs, and set the output directory to `out`. Configure the production environment values at build time. You can also build locally and upload the contents of `out/` using direct upload. [Cloudflare Pages static Next.js guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)

### GitHub Pages

In the repository's Pages settings, use GitHub Actions as the publishing source. In the build job, run `npm ci` and `npm run build`. Set `NEXT_PUBLIC_SITE_URL` to the Pages origin and `NEXT_PUBLIC_BASE_PATH` to the repository path for a project site, or leave the base path empty for a domain-root site. Upload the complete `out/` directory using the Pages artifact action and deploy it using the Pages deployment action. Keep the generated `_next/` directory, RSC text payloads and `404.html` in the artifact. [GitHub Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Source map

- `src/app` contains static routes, metadata, typography and visual styling.
- `src/components` contains the interactive components and page sections.
- `src/content` contains locale copy and the supplied project data.
- `public` contains the served artwork.
- `licensed-fonts` contains the private font handoff.
- `tests` contains Playwright smoke tests and automated accessibility checks.


## Verification

- The production build, ESLint and strict TypeScript checks passed.
- Browser checks cover the 44 localized routes, language direction, in-place language switching, saved language preference, keyboard menus, portfolio filtering and case-study navigation, service links, contact and privacy pages, the custom 404, and overflow across all eight requested widths in all four languages.
- The English home passed the automated axe checks with reduced motion enabled. Rendered English and Persian desktop and mobile layouts were compared with the supplied hero, portfolio and About references. The portfolio views crop the stamped registration marks out of the supplied illustrations.
- All four external portfolio links returned HTTP 200. Dentora's booking fragment was present in the returned HTML.
- The inquiry integration test used a simulated endpoint. It verified loading, confirmed success, failure and preservation of user input after failure. Production delivery remains dependent on the configured endpoint.
- The static export generated 44 sitemap entries with localized alternates when configured with a test origin. The production domain and inquiry endpoint remain unset in the source.
- Playwright passed 18 site checks in Chrome. The separately configured inquiry test passed against the simulated endpoint.
- Lighthouse mobile on the local English homepage measured Performance **95**, Accessibility **100**, Best Practices **100** and SEO **100**. LCP was **2.2 s**, CLS **0.002**, and Total Blocking Time **200 ms**. These are local lab results. Field INP and deployed Core Web Vitals require production traffic.

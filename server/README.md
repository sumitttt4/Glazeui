# Glaze Pro operations

The Vite build contains the open catalog and compiled interactive demos. Browser code is inspectable. Keep editable TSX, installable registry files, starter archives and all secrets private. Deploy the Worker for accounts, Polar, private JSON and MCP. Keep the separate Pro package out of this repository and never enable public bucket access. Static-only hosting serves the free catalog without account services.

## Local setup

Use Node 22.13+ or Node 24. Run from the repository root.

```sh
npm ci
npm run build
npm run typecheck
npm test
npx wrangler d1 execute DB --local --file server/schema.sql
npx wrangler dev --local
```

For a local test, put secrets in the ignored .dev.vars file. Use isolated staging credentials and an HTTPS staging domain for OAuth and checkout. The GitHub callback is /api/callback on that domain. Only a verified primary email is stored alongside the GitHub ID. There is no newsletter subscription. Publish privacy and retention terms before opening signup.

## Provisioning

1. Create D1 database glaze and a private R2 bucket named glaze-private, binding them as DB and PRIVATE in wrangler.jsonc. Record the database_id from Cloudflare. Apply server/schema.sql using `npx wrangler d1 execute DB --remote --file server/schema.sql` against the intended environment.
2. Set GITHUB_ID and GITHUB_SECRET from a GitHub OAuth app. Use the final HTTPS origin with /api/callback as its callback URL. Keep credentials out of Vite. Use `npx wrangler secret put NAME` for each Worker secret.
3. Upload the private release files using the loop below. Each object sits at the bucket root. Verify all 103 objects before enabling checkout. Do not include the full private archive.
4. Set POLAR_TOKEN to a sandbox organization token with checkouts:write and orders:read. Set POLAR_PRODUCT to a fixed one-time $99 product ID and POLAR_FULL_RELEASE to 1. Include all previous $49 and $79 product IDs in the comma-separated POLAR_LEGACY list. Existing $49 deployments should set POLAR_LEGACY to the original product ID before switching both the price and ID together. Leaving both POLAR_FULL_RELEASE and POLAR_BATCH_2 unset with a configured product retains the $49 label. Optional POLAR_INDIA is a separate one-time ₹2,199 product ID selected using Cloudflare's IP country. Confirm INR presentment and final amounts in Polar. IP country is an estimate, with no billing-country enforcement. Keep Polar prices and the displayed copy in sync.
5. Deploy staging using `npm run build && npx wrangler deploy`. Verify GitHub consent and email, token rotation, free downloads, a Polar sandbox order, account refresh, private install, refund and loss of access. Confirm metadata.glaze_uid propagates from checkout to order. Do not use a success redirect as payment proof.
6. Only after staging QA, deploy a separate production configuration with POLAR_ENV=production, live product IDs and live token. Use separate D1 and R2 resources for staging and production. Configure Cloudflare rate limits on sign-in, checkout, downloads and MCP. Set commercial license and refund terms before selling.

```sh
for file in ../glaze-private/release/*.json ../glaze-private/release/*.zip
do
  npx wrangler r2 object put "glaze-private/$(basename "$file")" --file "$file" --remote || exit 1
done
```

## Access

The first three names in src/pro.json are included with GitHub signup. Keep their ordering stable. Sign-in cookies last seven days. A single hashed registry token per account can be replaced or revoked from /pro. Tokens cannot initiate checkout or manage accounts.

Polar orders are checked on demand. Only paid orders with matching product, account metadata and no refund grant access. A provider outage can temporarily interrupt paid downloads. Refunds also revoke access to future downloads. To change pricing, add previous product IDs to comma-separated POLAR_LEGACY, change active IDs and update site pricing together. The planned $79 and $99 milestones require release review.

Public MCP setup

```sh
claude mcp add --transport http glaze https://glazeui.xyz/api/mcp
```

For paid MCP requests set the client Authorization header to Bearer followed by the secret registry token. Use the client's secret store. The glaze tool accepts a component name or pro/yantra, and lists names when called with no arguments. HTTP POST returns JSON. GET streaming is unsupported. The tool returns code and instructions without executing shell commands.

For shadcn, set GLAZE_TOKEN in the consuming project's secret environment and merge the following into components.json. Use `npx shadcn@latest add @glaze/yantra`.

```json
{"registries":{"@glaze":{"url":"https://glazeui.xyz/api/r/{name}.json","headers":{"Authorization":"Bearer ${GLAZE_TOKEN}"}}}}
```

## Interactive collection

The Pro page loads a separate compiled preview bundle for all 100 blocks. Deep links use `/pro?block=horizon-print`. Every demo has a reset control, a mobile-width switch, six states and a material selector. Service actions run with local fixtures. The demo remains available without OAuth or Polar credentials.

Run `npm run build`, then `npm run preview:collection` for a static sandbox on port 3000. In a second terminal run `npm run test:collection`. The Playwright checks expect Chromium at /usr/bin/chromium. Use CHROME_PATH or GLAZE_TEST_URL to change the executable or origin. The tests cover interaction, mocked workflows, accessibility and mobile layout. They do not establish WCAG compliance or verify live payment behavior.

The private build generates src/generated/live.js. Keep src/collection.json and src/pro.json in the same order as the private manifest. The first three items are the free sign-in grant.

## Release validation

Run `node server/release-check.mjs` from the public repo with the private release in the sibling directory or set GLAZE_RELEASE_DIR. This checks the local registry payloads and starter archives. Verify the remote bucket separately. Set POLAR_ENV explicitly to sandbox or production and run `node server/release-check.mjs --polar` with a read-only products:read token in POLAR_TOKEN and the intended product IDs. This checks live configuration without creating a checkout or order. Never commit credentials.

The Worker also checks the selected product, one-time billing, currency, pre-tax price and HTTPS Polar destination on checkout. It rejects mismatches. The browser checks ownership again after a return and hides checkout while confirmation is pending. For a delayed payment, verify the order and account in Polar before suggesting another transaction. A redirect alone cannot unlock downloads.

For browser smoke tests start the preview with `node scripts/preview-collection.mjs` and run `node server/site-check.cjs`. Account responses in this test are simulated. Use the separate sandbox purchase and refund procedure above before production.

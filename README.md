# BlockKit Shop

A storefront that sells a BlockKit shop's catalog and takes payment with `<blockkit-checkout>`. It is a port of [vercel/commerce](https://github.com/vercel/commerce) (see `LICENSE.md`) to Next.js, running on Cloudflare Workers through [OpenNext](https://opennext.js.org/cloudflare).

## Requirements

- Node.js 20+
- A running BlockKit backend (local `npx wrangler dev` in `blockkit-backend`, or the deployed Worker)
- A Cloudflare account, for deploying

## Configuration

| Variable                     | Purpose                                                          |
| ---------------------------- | ---------------------------------------------------------------- |
| `SITE_NAME`, `COMPANY_NAME`  | Branding                                                         |
| `BLOCKKIT_API_URL`           | Origin of the BlockKit API                                       |
| `BLOCKKIT_CLIENT_ID`         | API credential ID                                                |
| `BLOCKKIT_CLIENT_SECRET`     | API credential secret. Server only; the browser never sees it    |
| `BLOCKKIT_SHOP_ID`           | Shop to sell, sent as `X-BlockKit-Shop-Id`                       |
| `BLOCKKIT_CURRENCY`          | Currency prices are shown in; products without one are hidden    |
| `BLOCKKIT_MOLLIE_PROFILE_ID` | Mollie profile ID for the checkout                               |
| `BLOCKKIT_MOLLIE_TESTMODE`   | `true` to use Mollie test mode                                   |

The defaults point at the demo shop. Use your own credentials from the dashboard for another shop.

## Development

```sh
npm install
cp .env.example .env.development.local
npm run dev
```

## Preview the Worker build locally

```sh
cp .dev.vars.example .dev.vars
npm run preview
```

## Deploy to Cloudflare Workers

Non-secret variables live in `wrangler.jsonc`. Set the secret once, then deploy:

```sh
npx wrangler login
npx wrangler secret put BLOCKKIT_CLIENT_SECRET
npm run deploy
```

`npm run deploy` runs `opennextjs-cloudflare build` and uploads the Worker named `blockkit-shop`.

## Scripts

| Script              | Does                                    |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Next.js dev server                      |
| `npm run build`     | Next.js production build                |
| `npm run preview`   | Build for Workers and run it locally    |
| `npm run deploy`    | Build for Workers and deploy            |
| `npm run typecheck` | Type-check with `tsc`                   |

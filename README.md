# Winz Delight

An online shop for custom cakes and cupcakes, bouquets, and baskets. Customers browse, choose or make their own, and order on WhatsApp. The owner manages products, photos, videos and promotions from the admin area.

## How it is built

| Part     | Tool                                                         |
| -------- | ------------------------------------------------------------ |
| Pages    | React, TypeScript, Vite, Tailwind CSS                        |
| Server   | Hono on Cloudflare Workers                                   |
| Database | Cloudflare D1 (SQLite)                                       |
| Photos   | Cloudflare Workers KV, resized on the phone before uploading |
| Videos   | Cloudinary, uploaded straight from the phone                 |
| Checks   | Zod for every input, Vitest for tests                        |

Every service has a free plan that needs no payment card.

## Folders

```text
client/       What people see
  app/          Routes and page layouts
  components/   Shared buttons, fields, cards and promotion frames
  features/     One folder per page or admin section
  lib/          Requests, uploads and photo resizing
server/       The API
  features/     One folder per subject, with routes, service and repository
  lib/          Database, security and validation helpers
  middleware/   Admin sign-in and same-website checks
shared/       Rules used by both sides, such as prices, themes and input checks
migrations/   Database structure
scripts/      Admin account and sample data
tests/        Server and rule tests
```

## Run it on your computer

You need [pnpm](https://pnpm.io). It downloads the right Node version by itself.

```sh
pnpm install
cp .dev.vars.example .dev.vars
pnpm seed:local
pnpm dev
```

Open <http://localhost:5173>. The admin area is at `/admin`. Your local sign-in is saved in `.local-admin.json`, which stays on your computer.

Put your own JPG photos in a `samples` folder before seeding if you want pictures in the sample products.

## Useful commands

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `pnpm check`        | Types, code rules, formatting and tests  |
| `pnpm admin:create` | Creates an admin, or resets the password |
| `pnpm build`        | Builds the site for release              |

## Promotions

The shop shows normal cards until a promotion is switched on in the admin area. The normal price is never changed. The offer price is worked out each time, so switching a promotion off brings the normal card straight back. If two promotions cover the same product, the one switched on last is used.

A new look needs one entry in `shared/promotion-themes.ts`.

## Put it online

1. Create a D1 database and a KV namespace in Cloudflare, and put their IDs in `wrangler.jsonc`.
2. Save the secrets named in `.dev.vars.example` with `pnpm wrangler secret put <name>`.
3. Run `pnpm db:migrate:remote`, then `pnpm admin:create --remote`.
4. Run `pnpm deploy`.

Never commit `.dev.vars`, backups or account details.

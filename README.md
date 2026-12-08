# Dibra (دِبرة) website

The website of Dibra, a Najdi made-to-measure thobe house. Bilingual (English at `/en`, Arabic at `/ar`, right to left), mobile first, installable.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000/en
npm run build && npm start
npm test           # domain unit tests (vitest)
npm run e2e        # order flow in a browser (Playwright); PW_CHROME=/path/to/chrome if browsers are not installed
```

Deployed on Vercel from `main`: every push redeploys.

## How it is built

- Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, next-intl.
- Copy lives in `messages/en.json` and `messages/ar.json`. It is taken word for word from the approved designs; change it there, not in components.
- `src/domain` is plain TypeScript with no React: order states, pricing, details, measure renewal. Tested in `src/domain/order/order.test.ts`.
- `src/data` holds the catalogue behind small repo interfaces (`ModelsRepo`, `FabricsRepo`). The mock adapters in `src/data/mock` can be swapped for a real backend without touching pages.
- `src/state/orderStore.ts` keeps the order draft, the bag and placed orders in the browser (Zustand, persisted).
- The order steps show a live 3D thobe (`src/components/order/Thobe3D.tsx`, WebGL) that follows the cut, the details and the cloth.
- Brand tokens (colours, type) are CSS variables at the top of `src/app/globals.css`.

## Pages

Home · The cuts (`/thobes`) · The cloth (`/cloth`) · The family book (`/family`) · Order: for whom, measure, phone scan, cut, details, cloth · Bag · Checkout · Received · In the making (`/orders`) · Account · Contact · About · Terms and privacy.

## Not real yet (demo only)

- Payment: checkout takes no money; "Pay" places a demo order.
- Measuring AI: the phone-scan page shows the hand-off and QR code; no photos are processed.
- Sign-in, the family book and the account show demo data.
- Contact details (phone 054 825 6495, hello@dibra.com, Hittin workshop) are placeholders.
- Cloth close-up notes: only Pearl Royal comes from the designs; the other nine are drafts.

## Static preview

`STATIC_EXPORT=1 BASE_PATH=<prefix> npx next build` writes a static copy to `out/` for design review hosting.

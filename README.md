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
- The order steps show a smooth 360° turn: 32 photos of one thobe (every 11.25°), coloured in the chosen cloth. `src/components/order/SpinThobe.tsx` is the viewer (drag with inertia, arrows, chips, arrow keys); `photoTint.ts` recolours the white thobe per pixel and keeps the photo's light and shade. The frames are `public/img/spin/f00..f31.webp`, cut out of the design thread's spin photos with U2-Net (`/mnt/project-files/dibra-site/photo3d/spin_cut.py`; the model comes from the rembg GitHub releases). Rename the frames when they change: the service worker caches `/img/`.
- Brand tokens (colours, type) are CSS variables at the top of `src/app/globals.css`.

## Pages

Home · The cuts (`/thobes`) · The cloth (`/cloth`) · The family book (`/family`) · Order: for whom, measure, phone scan, cut, details, cloth · Bag · Checkout · Received · In the making (`/orders`) · Account (and `/account/delete`) · Contact · About · Questions (`/faq`) · Returns and alterations (`/returns`) · Terms (`/terms`) · Privacy (`/privacy`).

## Not real yet (demo only)

- Payment: checkout takes no money; "Pay" places a demo order.
- Questions, returns, terms, privacy, account deletion, About and cookie texts are drafts for the client to confirm.
- Sign-in, the family book and the account show demo data.
- Contact details (phone 054 825 6495, hello@dibra.com, Hittin workshop) are placeholders.
- Cloth close-up notes: only Pearl Royal comes from the designs; the other nine are drafts.

## AI scan (Bodygram)

The phone-scan step (`/order/scan`) is real when two server values are set (in Vercel: Settings → Environment Variables), then redeployed:

- `BODYGRAM_ORG_ID`: the Organization ID from platform.bodygram.com → Account
- `BODYGRAM_API_KEY`: the API key from the same page. Server only; never put it in client code or in git.

`POST /api/scan/token` turns the key into a one-scan token; the browser loads Bodygram's Headless SDK, takes the front and side photos, and gets the body measures with that token. Without the two values the page says the scan is not switched on yet and the other ways to measure still work. A free Bodygram account has 5 scans in total. The e2e tests use a stand-in SDK, so they never spend a scan.

To check the keys without spending a scan, open `/api/scan/status?check`: `"keys": "ok"` means Bodygram accepted them (it issues a one-minute token that is thrown away; at most one check a minute). `"refused"` means the organisation id or the key is wrong.

## Photos

The design's photos were small (260 to 600 px wide) and looked soft once stretched on the site. The `*-hd.jpg` files in `public/img` are 4x AI upscales of those same photos (Real-ESRGAN x4plus, nothing added or removed), saved at 1040 to 1840 px. The cloth close-ups are only enlarged 2x with a light sharpen: the AI upscaler wiped out their weave. `next/image` serves every photo at quality 90 (allowed in `next.config.ts`), AVIF first.

Give a changed photo a new file name: the image optimiser caches by address.

The «name inside the collar» photos (`collar-faisal.jpg`, and `collar-faisal-detail.jpg` cropped on the name for the details step) are set in `src/lib/photos.ts`.

## Static preview

`STATIC_EXPORT=1 BASE_PATH=<prefix> npx next build` writes a static copy to `out/` for design review hosting. Move `src/app/api` out of the way first: a static copy has no server, so the AI scan routes cannot be exported.

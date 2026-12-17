# Gripath

Climb any skill, one step at a time. A Next.js (App Router) static site, ready for GitHub + Cloudflare.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site is written to ./out
npm run preview    # serve ./out locally
```

## Where things live

| File | What it is |
| --- | --- |
| `app/body.html` | Page markup (footer, overlays, mascot sprite) |
| `app/globals.css` | All styles |
| `public/gripath.js` | App logic: roadmaps, quiz, tools, leaderboard |
| `public/_headers` | Cloudflare cache and security headers |

Affiliate links: edit the first line of `public/gripath.js`, `var AFF={udemy:"",coursera:""}`.

## Push to GitHub

```bash
git init
git add .
git commit -m "Gripath"
git branch -M main
git remote add origin https://github.com/YOUR-USER/gripath.git
git push -u origin main
```

## Deploy on Cloudflare Pages

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
2. Framework preset: **Next.js (Static HTML Export)**
3. Build command: `npm run build`
4. Build output directory: `out`
5. Environment variable (optional): `NODE_VERSION` = `22`
6. Save and Deploy. Add your custom domain under the project's Custom domains tab.

Every push to `main` redeploys automatically.

## Notes

- Progress and settings are saved in the visitor's browser (localStorage).
- The "Ask AI" box in the quiz only appears inside Claude. On your own site it stays hidden.
- Leaderboard and tracking endpoints are empty by default (`BOARD_URL`, `TRACK_URL` in `public/gripath.js`).

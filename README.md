# PS DigiLabs — Enterprise Gate & Canteen Kiosk Showcase

Live interactive portfolio showcase for **www.psdigilabs.in**, deployed free on Cloudflare Workers + Cloudflare D1 (`$0/month` free tier):

* **Live Demo:** https://psdigilabs-showcase.psdigilabs.workers.dev

## Included Modules
1. **Visitor & Contractor Manpower Management System** (Two-Gate Ops, RBAC, Face Liveness & Photo Capture, QR Digital Gate Pass, Card Employees & RFID Tap Simulator, Guard Mobile App preview, CSV Export)
2. **Corporate Canteen Kiosk Management** (Fullscreen Touchscreen Kiosk for Canteen A & Canteen B, QR/RFID/Employee ID/Anonymous auth, Icon Sentiment & Category tiles, HTML5 Digital Signature Pad, SLA Resolution Workflow, Manager Mobile App preview, CSV Export)

## Project Structure
* `wrangler.jsonc` — Cloudflare Worker & D1 configuration
* `worker/worker.js` — Cloudflare Worker entrypoint & D1 REST API (`/api/state`, `/api/reset`, `/api/health`)
* `worker/assets.js` — Packaged CSS & client ES module bundle
* `worker/public/app.js` & `worker/public/styles.css` — Readable frontend source
* `migrations/0001_init.sql` — Cloudflare D1 SQLite schema

## Deploy via Wrangler
```bash
npx wrangler dev
npx wrangler deploy
```

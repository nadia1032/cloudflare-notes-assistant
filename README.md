# AI Personal Notes Assistant (Cloudflare)

A demo AI app using Cloudflare Workers AI (Llama 3.3), Durable Objects for memory, and a Pages-style frontend.

## Features
- Save notes to Durable Object (persistent per-object storage)
- List / retrieve / delete notes
- Summarize notes using Llama 3.3 (Workers AI)

## Files
- `src/worker.js` — main Worker router & AI call
- `src/notes_do.js` — Durable Object class
- `pages/` — static frontend (index.html, app.js, style.css)
- `wrangler.toml` — example config

## How to use
1. Create a Cloudflare account, enable Workers & Durable Objects, and create an AI binding (often named `AI`).
2. Update `wrangler.toml` with your account information.
3. Deploy with `wrangler publish` or upload code via Cloudflare dashboard.

This repo is a demo for the Cloudflare AI optional assignment.

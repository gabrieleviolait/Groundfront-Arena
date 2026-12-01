# Groundfront Arena

Browser-based 3D FPS, exclusively human PvP. Inspired by classic arena shooters and the multiplayer architecture of [Starfront Arena](https://github.com/gabrieleviolait/starfront-arena). Original procedural assets. Project by [Gabriele Viola](https://www.gabrieleviola.it/).

Alpha 0.1: Team Deathmatch and Free-for-All, four rooms per mode, up to 16 players per room, no bots. Requires at least two players. Server-authoritative movement, collision, ammunition, hits, scoring and respawn.

## Local development
Node.js 22+; run `npm install`, `npm test`, `npm run dev`, then open http://localhost:8787 in two browsers. Join the same room and mode.

## Deployment
Run `npx wrangler login` and `npm run deploy`. A single Worker serves static assets and WebSockets with one SQLite Durable Object per room. No separate Pages project is required. Use the actual URL returned by Wrangler. Monitor free-tier quotas. Live multiplayer, GPU compatibility and latency require testing.

Controls: WASD, mouse (click to capture), left click to fire, Shift sprint, R reload, 1/2 weapon, Tab scoreboard, Esc release mouse. Desktop first. No accounts, bots or persistent ranking. The pinned Three.js client module is loaded from jsDelivr. The early alpha is not production-grade anti-cheat.

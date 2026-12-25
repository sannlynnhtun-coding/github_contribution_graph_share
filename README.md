# GitHub Contribution Graph Share

A web app for generating and sharing GitHub contribution graph cards, with server-rendered social previews for Telegram, Viber, and other Open Graph consumers.

## Run locally

Run `npm ci`, then `vercel dev` for the full app including social previews. Run `npm test` and `npm run build` to validate changes. Opening `index.html` through a static server supports the browser app but does not generate server-rendered previews. No database is required. The app loads Tailwind CSS, jQuery, and Google Fonts from their CDNs and contribution data from github-contributions-api.jogruber.de.

## Deploy

Deploy the repository to Vercel with Framework Preset **Other**. `vercel.json` configures the build, static assets, and server-rendered entry point. GitHub pushes to `main` deploy automatically.

## Share previews

Copy the current URL after loading a username or changing its theme, for example:

`https://github-contribution-graph-share.vercel.app/?user=sannlynnhtun-coding&theme=github`

The initial HTML includes that username and theme in Open Graph and Twitter metadata. `/api/preview?user=...&theme=...` renders a 1200×630 PNG with live contribution data and the same palette as the browser. Preview images are cached for up to an hour; provider failures produce an honest text fallback cached for only 30 seconds. Invalid usernames return HTTP 400. The production hostname is defined in `lib/preview.cjs`; update it if the canonical domain changes.

Messaging apps control whether previews are enabled and may cache a previously shared URL. Re-paste a fresh URL to check updates (an extra `&v=2` can distinguish it from an older cached message). Existing sent messages may retain their old preview. Actual Telegram/Viber rendering must be checked in those apps; server checks cannot verify their client settings or caches.

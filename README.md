# Assasina_KatGR

Link-in-bio page for Assassina_KatGR — Tenno player, RPG gamer and streamer.

## Structure

- `index.html` — the page (no build step, no dependencies)
- `src/assasina.mp4` — hero background video (looping name animation)
- `src/hero.jpg` — first video frame, used as its poster so the name still shows
  when autoplay is blocked (iOS low-power mode, in-app browsers)
- `src/assasina.png` — profile photo
- `src/og.jpg` — 1200x630 link-preview image (Discord, X/Twitter, Telegram)

## Live data (no API key)

The page reads public Twitch data through [DecAPI](https://decapi.me), which needs no
account, token or key and allows cross-origin requests from any site:

| On the page | Source | Updates |
| --- | --- | --- |
| Live / offline state, stream title, game, uptime, viewer count | `decapi.me/twitch/…` | every 60s (paused while the tab is hidden) |
| Followers (Stream Goals) | `decapi.me/twitch/followcount/assassina_katgr` | every 5 min (paused while hidden) |
| Discord members / online | public Discord invite API (`discord.com/api/v10/invites/…`) | every 10 min (paused while hidden) |
| Sub points, Bits | manual | edit the markup |

Sub points and Bits cannot be read without the broadcaster logging in — Twitch only
exposes subscription and bits totals to the channel owner, so no keyless source exists.
Those two goals stay in the HTML and are updated by hand.

Worth knowing:

- If the API is unreachable the page keeps its static copy instead of showing a wrong state.
- Everything degrades gracefully: JavaScript off, slow connection or reduced motion still
  shows a complete page, and the hero video is skipped on data-saver / 2G.
- The document title becomes `LIVE — …` while the stream is up, so tabs and bookmarks
  advertise the stream.

## Editing content

All in `index.html`:

- **Hero** — the name animation is the video itself. Under the avatar, `.hero-line`
  holds the tagline and the `Watch on Twitch` button (`.cta`). While the channel is
  live the button turns amber and reads `Watch live now`, the stream title and
  `game · viewers · uptime` appear under the avatar, and the avatar picks up an amber
  ring; offline they disappear again.
- **Links** — the numbered `.rows` list (icons, labels, subtitles, order and numbers).
- **Stream goals** — each `.goal` carries `data-current` and `data-target`; the bar width,
  the `x / y` label and the "N more to go" note are calculated from them. The Followers
  goal is refreshed from Twitch automatically.
- **Best Clips** — update each clip card in `index.html` (title, duration, views, date and
  Twitch URL), and replace its matching image in `src/clips/`. Twitch does not provide
  these public clip details through the page's keyless APIs, so verify them against the
  clip page when refreshing.
- **Channel name / polling** — `CHANNEL`, `LIVE_REFRESH_MS` and `FOLLOW_REFRESH_MS` at the
  top of the script.
- **Link previews** — the `og:` / `twitter:` tags and `<link rel="canonical">` currently
  point at `https://assasina-katgr.pages.dev/`; change them if the site moves
  to a custom domain.

## Install and offline use

The site includes a web app manifest and a service worker. After the first successful
visit over HTTPS, the home page and local images are cached for offline browsing; live
Twitch and Discord data still require a connection. The service worker checks page and
image requests against the network and refreshes its cache on successful responses.
When changing the precached offline shell or assets, increment `CACHE_NAME` in `sw.js`.
The updated worker activates automatically; a page already open may need a reload to
show the new version.

Temporary clip research files (`.tmp/` and `.clips.json`) are ignored by Git; keep the
curated thumbnails in `src/clips/`.

## Deploy

Live at <https://assasina-katgr.pages.dev/> on Cloudflare Pages: pushing to `main`
deploys automatically. It is plain static files, so GitHub Pages, Netlify or Vercel
work the same way if needed.


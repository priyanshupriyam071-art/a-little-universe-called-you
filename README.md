# A Little Universe Called You ♡

A cinematic, interactive birthday love letter — built as a single-page scroll journey.
It opens with a typed intro, then unfolds into a 3D universe heart, a photo gallery, ten
flip-card reasons, a seven-chapter timeline, a candle-blowing cake, gift boxes, open-when
letters, a custom soundtrack player, a thousand little hearts, a short film, a love letter,
a wishes wall, a someday bucket list and a finale that hides one last secret.

Everything is local, static and yours: no backend, no paid APIs, no third-party tracking,
no copyrighted media. The sample text, illustrations and instrumentals are placeholders
made for this project — swap in your own story through one data file.

---

## Quick start

Requirements: **Node.js 20+** (tested on Node 24) and npm.

```bash
npm install
npm run dev       # local dev server, usually http://localhost:5173
npm run build     # production build → dist/
npm run preview   # preview the production build
```

The site is a static Vite build — upload `dist/` to any static host.

> **Currently personalized for:** `name: "Ishu"`, `birthday: "2026-12-30"` (timezone
> `Asia/Kolkata`) and seven photos in `public/images/` (two portraits of her + five of you
> both). The year in `birthday` only matters if `showAge` is turned on. See
> [Make it yours](#make-it-yours--one-file) for everything else.

---

## Make it yours — one file

Almost all content lives in [`src/data/personalData.js`](src/data/personalData.js).
You should not need to touch a React component.

| What | Where in `personalData.js` |
| --- | --- |
| Her name, nickname, birthday, timezone, signature | top-level `name`, `nickname`, `birthday`, `timezone`, `signature` |
| Age visibility, celebration after-glow days, sound on/off | `showAge`, `afterGlowDays`, `musicEnabled` |
| Opening screen lines, loading text, button | `intro` |
| Hero eyebrow, title, subtitle, call to action | `hero`, `heroImage`, `heroPosition`, `heroImageMobile`, `heroPositionMobile` |
| 3D universe chapter copy, stats, hints | `universe` |
| Photos: paths, framing, captions, hidden notes | `photos[]` |
| Ten reasons (flip cards) | `reasons[]` — `icon` is any [Lucide](https://lucide.dev/icons/) icon name |
| Seven timeline chapters + hidden memory per chapter | `memories[]` |
| Seven "little things" cards | `littleThings.items[]` |
| Birthday copy for before / on / after modes | `birthdayCopy` |
| Cake texts (button, mic states, wish message) | `cake` |
| Four surprise boxes | `gifts.items[]` |
| Six open-when letters | `letters[]`, `lettersSection` |
| Soundtrack section copy + playlist | `soundtrack`, `playlist[]` |
| Hearts chapter + floating messages | `heartsSection`, `messages[]` |
| Film copy, poster, slides, captions, video source | `video` |
| Long-form love letter + photo | `loveLetter` |
| Wishes wall | `wishesSection`, `birthdayWishes[]` |
| Wishes for her + interactive someday list | `future` |
| Finale lines, greeting, background photo, footer, buttons | `finale` |
| Three quotes between chapters | `quotes[]` |
| Easter egg copy, star compliments, secret page text | `easterEggs` |

Text tokens `{name}`, `{nickname}` and `{days}` are replaced automatically via `fillTokens`.
Look for the `SAMPLE / PLACEHOLDER` comments in the file — the shipped words are generic on
purpose so you can rewrite them in your own voice.

### Changing the palette or typography

Design tokens live at the top of [`src/styles/index.css`](src/styles/index.css) in the
Tailwind v4 `@theme` block (`--color-ink`, `--color-wine`, `--color-burgundy`,
`--color-gold`, `--color-gold-light`, `--color-blush`, `--color-ivory`) plus the three
local font families (Cormorant Garamond, Manrope, Caveat — bundled through
`@fontsource-variable`, no Google Fonts requests). Reusable section-specific styles are
in [`src/styles/sections.css`](src/styles/sections.css).

---

## Replacing the photos

Photos live in `public/images/`:

- `her-01.jpg`, `her-02.jpg` — portraits of Ishu (4:5, 610×762)
- `us-01.jpg` … `us-05.jpg` — photos of the two of you (1078×610)
- `cover-slow-orbit.jpg`, `cover-velvet-moon.jpg`, `cover-paper-hearts.jpg` — album art
- `og-image.jpg` — social share preview (1200×630, built from `us-01.jpg` with the
  birthday title)

Two ways to swap them:

1. **Simplest:** overwrite the files in `public/images/` keeping the same names. Every
   section updates at once.
2. **Flexible:** drop new files into `public/images/` and edit the paths in `personalData.js`:

```js
{
  id: "her-01",
  src: "/images/your-photo.jpg",
  alt: "Describe the photo for screen readers",
  ratio: "4 / 5",            // any CSS aspect-ratio, or "auto" to keep the original crop
  position: "50% 32%",       // object-position — keeps faces nicely framed
  caption: "Golden hour looks good on you.",
  handwritten: "my favourite view.",
  note: "A hidden note revealed inside the lightbox…",
  showInGallery: true,
  showInFilm: true,
}
```

Other places that point at an image: `heroImage` / `heroPosition` (desktop hero),
`heroImageMobile` / `heroPositionMobile` (phones & tablets), `loveLetter.photo` /
`photoPosition`, `finale.image` / `imagePosition`, `video.poster` and `video.slides[]`,
`memories[].image` / `position`, and `gifts.items[type="memories"].photoIds` (IDs from
`photos[]`).

**Photo tips**

- Export long edge around 1400–1800 px, JPEG/WebP, roughly under 300 KB each.
- Portrait 4:5 works best in the gallery and timeline; 16:10 or square for wider frames.
- Missing or broken images never break the layout — `SmartImage` shows an on-brand
  "A memory is waiting here" placeholder instead.
- Update `og-image.jpg` (1200×630) if you share the link with her.

---

## Replacing the music — and permissions

The three tracks that ship with the project (`public/music/slow-orbit.mp3`,
`velvet-moon.mp3`, `paper-hearts.mp3`) are **original instrumentals synthesized for this
site** by `scripts/generate-music.mjs`. They are safe to keep and use as-is.

To use your own songs:

1. Put audio files you have the right to use in `public/music/` (MP3, ~192–320 kbps).
2. Edit `playlist[]` in `personalData.js`:

```js
{
  id: "our-song",
  title: "Our Song",
  artist: "Artist",
  album: "Album or little note",
  src: "/music/our-song.mp3",
  cover: "/images/our-song-cover.jpg",
  durationLabel: "3:42",
  mood: "our song",
}
```

3. Optional: update `soundtrack.subtitle` / `soundtrack.permissionNote` to describe your
   playlist honestly.

**Music licensing & permissions**

- Use only music you own, wrote, recorded, or have an explicit licence to publish —
  including any cover art. Do **not** drop in commercial or copyrighted tracks you don't
  have permission to share; many hosts also remove infringing uploads.
- If the site is public, consider making it unlisted or adding an access hint; the page
  already ships with `<meta name="robots" content="noindex, nofollow">`.
- Music starts only after she taps **"Open Your Surprise"** (browsers block autoplay
  before a real gesture). The speaker button in the nav toggles sound at any time.
- The player auto-advances to the next track when one ends. Volume, current track and
  sound on/off are remembered for the browser session only (`sessionStorage`).
- If a file is missing, playback fails quietly and the rest of the site keeps working.
- Regenerate the sample instrumentals any time with `npm run assets:music`.

**Microphone on the cake (optional)**

- The "blow with my breath" button is strictly opt-in: the browser permission prompt
  appears only after a click, and nothing starts before that.
- Audio is analysed in real time with the Web Audio API to detect a breath. Nothing is
  recorded, stored or uploaded; the mic stops after 16 seconds or when you leave the
  section/page.
- If permission is denied or the mic is unavailable, a gentle message appears and the
  **"Blow the candles"** button always works.
- Microphone APIs require HTTPS (or `localhost`) — both Vercel and Netlify give you HTTPS
  automatically.

**Cookies / storage:** no cookies, no analytics, no network calls. Only `sessionStorage`
is used for: sound preferences, discovered easter eggs, explored sections, bucket-list
taps and opened chapters. Closing the tab resets the visit.

---

## Adding your own film

Until you add a video, the film section plays a **cinematic placeholder**: a 4-slide
Ken Burns photo film (~18 s) with caption cards, built from `video.slides`. It uses the
same custom player chrome (play/pause, seek, mute, captions toggle, fullscreen).

To add your real montage:

1. Export an **H.264 / AAC `.mp4`** (720p or 1080p, 20–60 s, ideally under ~30 MB).
2. Save it as `public/videos/our-story.mp4` (see the note in that folder).
3. In `personalData.js` set `video.src: "/videos/our-story.mp4"`. Optionally update
   `video.poster` and the timed `video.captions[]` strings.
4. If the video fails to load, the player automatically falls back to the placeholder.

Only publish footage you own or have permission to share.

---

## Birthday modes & live countdown

`lib/birthday.js` uses `Intl.DateTimeFormat` in your chosen `timezone` (default
`Asia/Kolkata`; use any IANA name such as `Europe/London` or `America/New_York`). Based on
her local calendar date the site shows one of three states across the hero, the cake
chapter and the countdown band:

| Mode | When | What she sees |
| --- | --- | --- |
| `before` | Any other day | Live countdown in days / hours / minutes / seconds to the next birthday, plus "{days} days until your birthday" |
| `on` | Her birthday, in her timezone | Celebration mode — "Today is officially your day", glowing date orb |
| `after` | Up to `afterGlowDays` after her birthday | "Still celebrating you" greeting and countdown to next year |

Set `showAge: true` to add "N years of you — and every one worth celebrating" when the
age applies. Change `birthdayCopy.before/on/after` to rewrite all three states.

---

## The little secrets (easter eggs)

Five optional discoveries are scattered through the site. They never block progress and
are remembered per browser session (nav shows a small key when enough chapters have been
visited):

1. **The moon** in the 3D universe — tap it for a note.
2. **Three stars** under the universe copy — each reveals a compliment from `easterEggs.stars`.
3. **Hidden photo notes** — open a photo in the gallery and tap "Read what I see in this one".
4. **The glowing heart in the finale** — tap it three times (within ~1.5 s between taps).
5. **The hidden page** — unlocks after exploring at least 6 chapters; open it from the key
   icon or the "A hidden page is waiting" card in the mobile menu.

Each secret shows a toast and is written to `sessionStorage` (`alu:secrets`), so it won't
nag twice. All copy lives in `easterEggs`.

---

## Accessibility, motion & performance

- Mobile-first layout; tested at 1440×900 and 390×844 with no horizontal overflow.
- **Reduced motion:** when the OS asks for reduced motion, Lenis smooth scrolling, the 3D
  scene cadence (pinned timeline becomes vertical), parallax, particles and CSS/JS
  animations are removed or shortened; content is revealed immediately. All interactions
  remain available.
- Keyboard support: real buttons, visible focus rings, focus-trapped modals that close on
  Escape/backdrop, arrow-key navigation in the gallery lightbox and letters, Enter/Space
  on the hearts stage, a skip link, and `aria-live` status messages.
- **WebGL fallback:** if WebGL is unavailable, the Three.js chunk fails, or the device
  prefers reduced data/low power, a CSS universe heart scene takes over with the same
  easter eggs. The heavy 3D bundle is lazy-loaded only when you scroll near that chapter.
- Canvas particles (golden dust, hearts, confetti, waveform) pause off-screen/hidden and
  cap device-pixel-ratio to stay light on phones.
- Images use `loading="lazy"` with eager/high priority only for the hero and finale image.

---

## Deploying

The output is a static folder (`dist/`), so any host works.

### Vercel

1. Push the project to a Git repo (or use the Vercel CLI).
2. In Vercel, **Add New → Project** and import the repo.
3. Vercel detects Vite automatically; if asked, use:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy. `vercel.json` is included with the same settings, cache headers and SPA rewrite.

### Netlify

1. New site → import the repo, or drag-and-drop the `dist/` folder.
2. `netlify.toml` is included:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node 20, fingerprinted-assets cache headers
3. Deploy — you'll get an HTTPS URL you can share with her.

### Anywhere else

Run `npm run build` and upload the contents of `dist/` to GitHub Pages, Cloudflare Pages,
Firebase Hosting, a VPS or a subfolder on your own site. The site is currently configured
for a GitHub Pages project site at `/a-little-universe-called-you/` via `base` in
`vite.config.js`; public-folder asset paths in `personalData.js` are written from the site
root (`/images/...`) and automatically prefixed with that base at runtime. If you host
under a different subpath (e.g. `example.com/her-birthday/`) or on a custom domain, change
`base` in `vite.config.js` to match — and update the absolute `og:` / `twitter:` URLs in
`index.html` if you move domains.

### GitHub Pages

The live site is at `https://priyanshupriyam071-art.github.io/a-little-universe-called-you/`,
served from the `gh-pages` branch (repository **Settings → Pages → Build and deployment →
Source: Deploy from a branch**, branch `gh-pages`, folder `/ (root)`).

`main` holds the source; `gh-pages` holds the built `dist/` output. To publish an update:

```bash
npm run deploy
```

That builds the site and force-pushes the contents of `dist/` (including `.nojekyll`) to
`gh-pages` via `scripts/deploy-pages.mjs`.

Large MP3s/videos are served as plain static files; if a host limits file size, compress
or use a lower bitrate.

---

## Project structure

```
.
├─ index.html                  # Meta, title, favicon, noindex
├─ vite.config.js              # Vite + React + Tailwind v4 plugin
├─ netlify.toml / vercel.json  # Optional one-click deploy configs
├─ public/
│  ├─ favicon.svg
│  ├─ images/                  # Her photos, shared frames, covers, og-image
│  ├─ music/                   # Original placeholder instrumentals (.mp3)
│  └─ videos/                  # Put our-story.mp4 here (+ README note)
├─ scripts/
│  ├─ generate-placeholders.mjs  # Rebuilds the sample SVG-composed JPEGs
│  └─ generate-music.mjs         # Synthesizes the three sample instrumentals
└─ src/
   ├─ main.jsx                 # Fonts, global CSS, React root
   ├─ App.jsx                  # Providers, opening overlay, scroll journey, replay
   ├─ data/personalData.js     # ✨ All content & configuration lives here
   ├─ animations/variants.js   # Shared Framer Motion easings/variants
   ├─ lib/
   │  ├─ scroll.js             # Lenis + GSAP ScrollTrigger + scroll lock helpers
   │  ├─ birthday.js           # Timezone-aware birthday modes & countdown
   │  └─ webgl.js              # WebGL / low-power detection
   ├─ hooks/
   │  ├─ useBirthdayStatus.js  # Live ticking birthday status
   │  └─ useMediaQuery.js
   ├─ context/
   │  ├─ SoundContext.jsx      # Audio element, playlist state, Web Audio analyser, SFX
   │  └─ SecretContext.jsx     # Easter eggs, toasts, hidden page, section visits
   ├─ components/
   │  ├─ Navigation.jsx        # Floating glass nav + full-screen mobile chapter menu
   │  ├─ CustomCursor.jsx      # Heart cursor (fine pointers only)
   │  ├─ ScrollProgress.jsx / BackToTop.jsx / GrainOverlay.jsx
   │  ├─ SecretLetterModal.jsx # Hidden page modal
   │  ├─ UniverseFallback.jsx  # CSS heart scene when WebGL is unavailable
   │  └─ ui/                   # Modal, Reveal/WordReveal, CountUp, SmartImage,
   │                           # GoldenDust, Icon
   ├─ sections/                # One component per chapter (see order in App.jsx)
   │                           # Opening, Hero, Universe, Gallery, Reasons, Timeline,
   │                           # LittleThings, StatsBand, QuoteInterlude, BirthdayMoment,
   │                           # Cake, Gifts, Letters, Soundtrack, ThousandHearts, Film,
   │                           # LoveLetter, WishesWall, Future, Finale
   └─ styles/
      ├─ index.css             # Tailwind v4 @theme tokens, base, shared UI CSS
      └─ sections.css          # Section-specific CSS (gallery, timeline, cake, …)
```

Chapter order in `src/App.jsx`:
Opening → Hero → Universe → Gallery → Stats band → Reasons → Quote → Timeline → Little
Things → Birthday moment → Cake → Gifts → Open-when Letters → Quote → Soundtrack → Thousand
Hearts → Film → Love Letter → Wishes Wall → Future → Quote → Finale.

---

## Included asset scripts

The placeholder illustrations and instrumentals are generated locally, so the repo needs
no stock photography:

```bash
npm run assets:placeholders   # redraws public/images/*.jpg with sharp
npm run assets:music          # resynthesizes the 3 instrumentals (uses ffmpeg via @ffmpeg-installer)
```

Only needed if you want to tweak the placeholder art; `sharp`,
`@ffmpeg-installer/ffmpeg` and `playwright-core` are dev-only dependencies and never ship
to the browser.

---

## Final QA checklist (what was verified)

Run against the production build (`npm run preview`) in headless Chrome via Playwright
(`scripts/qa.mjs`, `scripts/qa-extra.mjs`, `scripts/qa-mobile-menu.mjs`; screenshots are
written to `qa-output/`, which is git-ignored):

- Build completes with no errors; app mounts with zero console/page errors.
- Opening loader → typed lines → "Open Your Surprise ♡"; "Skip intro" works mid-loader and
  typing never resumes afterwards; replay returns to the opening.
- Birthday modes: before (live countdown), on (celebration), after (after-glow + next-year
  countdown), verified by running with a faked clock.
- All 17 chapter anchors exist and scroll correctly on desktop and mobile (including the
  mobile chapter menu after its exit animation).
- Gallery lightbox opens, navigates, reveals a hidden note and closes with Escape.
- Reason cards flip; timeline pins and opens the hidden memory modal on desktop, stacks
  vertically under reduced motion.
- Cake blows out, shows the wish message, relights; mic button is permission-gated with a
  message fallback. (Mic detection wasn't exercised with real microphone hardware.)
- Gift unwraps then opens its modal; letters open, switch with ← → and close.
- Soundtrack plays, advances time, pauses and switches tracks (verified via UI state).
- Thousand Hearts bursts on click; film placeholder plays with working controls.
- Love letter, wishes wall, future bucket-list toggles persist for the session.
- Finale stages reveal, triple-tap heart unlocks its secret, hidden page opens after
  visiting 6+ chapters, all 5 secrets recorded.
- No horizontal overflow at 1440×900 or 390×844; reduced-motion mode renders without pins
  or heavy transitions.
- One benign browser note seen during automated runs: Chromium may report the initial
  audio range request as aborted when playback starts via a user gesture — audio still
  plays normally. It is not an application error.

Real-device checks still worth doing before gifting: listen to the chosen music on a
phone speaker, try the blow-with-breath button on HTTPS, and open it on her actual phone.

---

## Credits & licences

- Fonts: Cormorant Garamond, Manrope, Caveat via `@fontsource-variable` (SIL Open Font
  License), bundled locally.
- Icons: [Lucide](https://lucide.dev/) (ISC).
- Libraries: React, Vite, Tailwind CSS, Framer Motion, GSAP + ScrollTrigger, Three.js /
  React Three Fiber, Lenis.
- Placeholder illustrations and instrumentals: generated for this project by
  `scripts/generate-placeholders.mjs` and `scripts/generate-music.mjs`; replace them with
  your own memories, art and music.

Made with love, just for you. ♡

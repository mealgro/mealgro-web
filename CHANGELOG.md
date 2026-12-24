# Changelog

## Unreleased

### Added
- **The footer links to Mealgro Ads.** An "Advertise" column on every public
  page: "Advertise on Mealgro" (`/ads`, sign up) and "Ads sign in"
  (`/ads?signin`). The ads pages were unlisted until sign-ups opened. They stay
  out of search results (`noindex`).
- **Vendor portal: passkeys in the phone field's autofill** (`/account/login`).
  Where the browser supports WebAuthn conditional mediation, the passkeys it
  holds for mealgro.com are listed under the phone field
  (`autocomplete="username webauthn"`); picking one signs in with no number
  or password typed. The "Sign in with a passkey" button and the phone and
  password form stay. The page starts a fresh challenge before the API's
  three minutes run out, and stops it when the button or the form is used.

### Changed
- **Affiliate and rider rewards say what has to happen first, as set in the
  console.** The affiliate page, sign-up, dashboard and referrals said a reward
  is paid on approval; they now read the number of orders from
  `GET /affiliate/program` and say "qualifies" when it can't be read. `/riders`
  has "Bring another rider", and Rider Terms 7.6 states the current reward and
  deliveries. Needs the API that answers `min_orders` and `rider`; deploy it
  first. Amounts on public pages drop ".00" (₦5,000 broke over two lines).
- **Vendors download the app instead of joining a waitlist** (`/vendors`). The
  form is gone: the main button and "Open your store in the app" go to the App
  Store and Google Play, and the steps start with the download. Riders still
  have their waitlist.
- Upload limits: documents up to 50 MB each (was 20 MB) and 95 MB per send
  (Cloudflare's 100 MB request cap, was 45 MB); ads images up to 50 MB and
  videos up to 1 GB, with the ads upload timeout raised to an hour.

- All packages on their latest releases, among them vike 0.5, vite 8,
  firebase 13, marked 18, gsap 3.15 and lenis 1.3. TypeScript stays on 6.0:
  typescript-eslint supports nothing newer than 6.0 yet, and crashes on 7.

### Fixed
- The App Store link opened Apple's "not found" page on a computer: it named no
  country, and the app isn't in the US store. It now names Nigeria's.
- The Firebase deploys install the versions in `bun.lock` (`bun install
  --frozen-lockfile`). They ran `npm install`, which ignores that file, and
  failed once vike-vue 0.9.18 asked for a newer vike than the site used.

### Security
- Dependency fixes from the 2026-12-07 security report: vue 3.5.47, vite
  7.3.8, typescript-eslint 8.74 (minimatch 11), eslint-plugin-vue 10.13, and
  `overrides` (honoured by bun) for
  cross-spawn 7.1.2, websocket-driver 0.8.3, @grpc/grpc-js 1.14.7 (past
  Firestore's `~1.9`: no 1.9 release has the fix; the browser build doesn't
  use gRPC), brace-expansion 1.1.22, source-map-js 1.3.0 and
  postcss-selector-parser 7.2.1.
- eslint 10.16 (eslint 9 is deprecated), with @eslint/js 10 and
  typescript-eslint 8.75. `scripts/` lints with Node's globals, and the ads
  upload no longer sets a value it overwrites (eslint 10's
  `no-useless-assignment`); `bun run lint` has no errors.

### Changed
- CI: the Firebase deploy can also be run by hand (`workflow_dispatch`),
  to deploy main after commits pushed with `[skip ci]`.
- CI: `checkout` v5 and `cache/restore`/`cache/save` v6.1.0, pinned to
  their commits, which run on Node.js 24 (v4 ran on the deprecated Node.js
  20).
- The blog is read from the API in the browser, so a post published in the
  console is on mealgro.com/blog straight away, with no rebuild.
  - `/blog` loads the posts when it opens, with loading, empty and
    "try again" states.
  - `/blog/<slug>` is one placeholder page (`/blog/_`) served for every slug
    by new rewrites in firebase.json; a client-side `+onBeforeRender` hook
    reads the post. A slug with no post shows "This post isn't here" (and
    `noindex`); a failed read offers "Try again".
  - The post's title, description, canonical link, Open Graph tags and
    `BlogPosting` structured data are now set in the browser once the post
    is read. Search engines that run JavaScript still see them; link
    previews (WhatsApp, X, Facebook…) show the blog's generic title and no
    cover, since those crawlers read the HTML only.
  - The sitemap no longer lists each post, only `/blog`.
- Removed the build-time blog step: the prerendered page per post, the
  build's `+data` hooks, and the build script's per-post sitemap entries.
- The scheduled rebuild (`.github/workflows/site-content.yml`) stays: the
  SEO files saved in the console still reach the site only through a build.
  With the API's `/v1/site/version` no longer counting blog posts, it
  rebuilds only for those files.
- `bun.lock` is no longer in `.gitignore`: the lock file is committed.

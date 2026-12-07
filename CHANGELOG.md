# Changelog

## Unreleased

### Changed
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

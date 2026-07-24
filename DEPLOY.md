# Hosting this online for free

The app is fully static — just HTML, CSS, and JavaScript files. That means hosting is free
and easy. Two options below; start with option A.

Before either one, in the project folder run:

```
npm install
npm run build
```

That produces a folder called `dist/`. That folder **is** the website.

---

## Option A — Netlify Drop (easiest, ~2 minutes, no account needed to start)

1. Go to **https://app.netlify.com/drop**
2. Drag the `dist` folder onto the page.
3. You get a live URL immediately, something like `https://random-words-123.netlify.app`.
4. Make a free account to keep the site permanently and rename it to something you like
   (e.g. `fc26-builder.netlify.app`). Without an account the site expires after a while.

To update it later: run `npm run build` again and drag the new `dist` folder onto the same
site's deploys page.

**Downside:** every update is a manual drag-and-drop.

---

## Option B — GitHub + Cloudflare Pages (auto-deploys on every change)

Slightly more setup, but after this every change you make deploys itself.

1. **Put the project on GitHub.** In the project folder:
   ```
   git init
   git add .
   git commit -m "initial commit"
   ```
   Then create an empty repository at https://github.com/new and follow the "push an existing
   repository" instructions it gives you. (Claude Code can do all of this for you — just ask.)

2. **Connect Cloudflare Pages.** Go to https://pages.cloudflare.com, sign up free, click
   *Create a project* → *Connect to Git*, pick your repo, then set:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`

3. Click deploy. You get a URL like `https://fc26-builder.pages.dev`.

From then on, every time you push a change to GitHub, the site rebuilds and updates by itself.

**Vercel** (https://vercel.com) and **Netlify** work identically if you'd rather use those —
same three settings.

---

## A note on GitHub Pages

GitHub Pages also works and is free, but it serves the site from a subfolder by default, which
breaks Vite's asset paths unless you set `base: '/your-repo-name/'` in `vite.config.js`. If you
want to use it, tell Claude Code *"configure this for GitHub Pages deployment"* and it'll handle
the config and the deploy workflow. Cloudflare Pages avoids that whole problem, which is why
it's option B.

---

## What you'll need installed

- **Node.js** (LTS version) — https://nodejs.org. This gives you `npm`.
- **Git** — https://git-scm.com (only needed for option B).

If `npm install` fails, that's almost always Node not being installed or being too old. Ask
Claude Code to check with `node --version`.

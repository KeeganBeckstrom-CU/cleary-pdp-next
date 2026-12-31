# Cleary PDP, fast build

A faster copy of the Cleary Pitching app. The original repo is only read, never changed.

- `docs/` the built site. This copy has **no database address**, so it cannot touch team data. It saves to the browser only, under its own names, apart from the live app's.
- `builder/` the build tool, written in Blood. `static/` holds the WebP backgrounds, fonts, sign-in library and service worker.

## Try it on a phone

Settings > Pages > Deploy from a branch > `main`, folder `/docs`. A Pages site is public even when its repo is private.

## Rebuild after the original changes

Needs Blood 0.0.28 and Node (for esbuild). From this folder:

    (cd builder && blood test && blood build -o ../pdp_build)
    npm install --no-save esbuild@0.25
    ./pdp_build PATH/TO/Cleary-PDP-s static docs node_modules/.bin/esbuild

Add `--live` at the end to build a version that uses the team database.
If an edit no longer matches the app's code, the build stops and names it. If a background picture changes, remake its `.webp` in `static/`.

## What is different

1. Pictures stored as text inside the page are now 121 separate files, loaded when a screen needs them.
2. The lifting sheet, which no tab opens any more, is no longer downloaded with the page.
3. Code and styles are minified and saved on the phone. The page itself still checks for a new version on every open.
4. Switching tabs no longer redraws Daily Work, Month and Log while they are hidden.
5. Fonts and the sign-in library come from this site, not Google and jsDelivr.
6. The app opens offline, and on a weak signal it opens the saved copy after 2.5 seconds.

## Going live later

Build with `--live` and publish the contents of `docs` in place of the site files. Keep `push/` and `.github/`: the reminders run from them.
`index Cleary.html` stays as a forwarder, so old links, home-screen icons and notifications still work.
The site must stay on the same github.io address as the Pitching Lab, because it reads the Lab's data from there.

## The refreshed look

`screens/screens.css` and `screens/screens.js` sit on top of the original app: a title bar, a bottom bar on phones, cleaner cards and rows. Every button runs the app's own code. The build adds them last; edit them and rebuild.

## Redesigns

`redesigns/` has three working previews of a new look. See its README.

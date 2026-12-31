# Three redesigns

Working previews of three new looks, using the real throwing plan, drills, videos, schedule and grips.
They save to the browser only and never touch team data. Days before today start with sample logs.

- `src/night.tsx` Night Game: a stadium scoreboard. The week is the line score, routines are the lineup.
- `src/flood.tsx` Flood: one color for the day, one drill at a time, full screen.
- `src/seam.tsx` The Seam: baseball leather with a seam that gets stitched as drills are done.
- `src/core.tsx` the plan, check-offs and log all three share.

Run `npm install`, then `node build.mjs`, and serve `dist/`.

Uses [GSAP](https://github.com/greensock/GSAP) for motion, [Lenis](https://github.com/darkroomengineering/lenis) for scrolling and
[React Bits](https://github.com/DavidHDev/react-bits) parts in `src/bits/`. The React Bits license allows use inside an app,
not sharing the parts on their own, so keep that folder and its license together with the app.

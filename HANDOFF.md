# Handoff: December 31, 2026

## Start here next time

Paste this into a new Claude Code session:

> Read HANDOFF.md in KeeganBeckstrom-CU/cleary-pdp-next, then add the repos it names. Next I want to: (pick from "Not done yet")

## Where things stand

| Site | State |
|---|---|
| [Cleary, live](https://keeganbeckstrom-cu.github.io/Cleary-PDP-s/) | New look and full scouting sheet, build `463cdb28c1`, commit `5a7b32b` |
| [Test site](https://keeganbeckstrom-cu.github.io/cleary-pdp-next/) | Same version. It reads real data after sign-in and never saves |
| [WLN, live](https://keeganbeckstrom-cu.github.io/WLN-Pitching/) | Still the older look. Commit `0ce6008` |

Everything is committed and pushed. Nothing is half finished.

## What changed on Cleary

- Pitching Lab colors: dark navy, clear blue and red.
- Clubhouse: one main card, four tiles (Chat, Schedule, Opponents, Stats) and one menu.
- Every page has a Clubhouse back button. The old bars are gone.
- Stats holds Leaderboards, Statistics and Pitching Lab. Coach's View has A:C inside Workload.
- Opponents: the Lab's own phone page for its 2027 opponents, for all 16 teams, in a frame.
  - Coaches: Lineup, Hitters, Pitchers, Stats. They can edit the lineup, bat path, hitter type, notes, number, batting side and roster, and print.
  - Pitchers: read only. They see notes, bat paths, hitter types and lineup spots. Hitter backgrounds are coaches only.

## Check with a real sign-in

These were tested only with a stand-in database.

1. Coach: open a team already worked on in the Lab. The lineup and notes should be there.
2. Coach: type a note, close the app, reopen it. It should still be there, and in the Lab.
3. Pitcher: open that team and read the note. "Did not load" means his Lab access is not set up.
4. Open Stats, then Statistics and Pitching Lab. Real numbers should show.

## Not done yet

1. **WLN new look**, in its black and maroon. Offered, not decided.
2. **False "Saved"**: logging a day for a pitcher with no account says "Saved", but nothing is kept. Offered, not decided.
3. Lab's own page shows an extra inch mark on heights (5'10""). Seen, not fixed; the app is right.

## For the next session

- **Repos:** `Cleary-PDP-s` (live app), `cleary-pdp-next` (this one, the test site), `WLN-Pitching`, `cleary-lab-data` (private Lab source). This repo and the live ones are public: never put scouting data or anything from `cleary-lab-data` in them.
- **Live app:** read its `CLAUDE.md`. Edit `app/index Cleary.html` and `screens/`, run `./build.sh`, commit everything, push `main`. Pushing `main` publishes, so get a clear go-ahead first. Fetch first; others push there too.
- **Build tool:** Blood 0.0.28, `sh tools/install/install.sh --version 0.0.28` from github.com/anomalyco/blood.
- **Test site:** copy the live repo's `builder/` and `screens/` here, build to `docs/` without `--live` (see README), push `main`. The SRC folder needs `app/index Cleary.html` copied to its top level as `index Cleary.html`; `tests/pv.sh` shows how.
- **Opponents code:** from "Opponents: the Pitching Lab's own phone page" in `app/index Cleary.html`. The Lab's `js/opp27.js` and styles run in a frame, so a new Lab build shows up without touching the app. The app gives it the sign-in and the locked data, and queues saves (`clyOppWait`) that could not be sent. Lineups and notes are in `team_data`, row `opp_edits`, shared with the Lab.
- **Tests:** `tests/` holds the browser checks and the stand-in database. They have fixed scratch paths at the top that need changing, and need `playwright` and `@supabase/supabase-js`. `edit.js` covers the sheet (lineup, notes, no signal, two coaches), `vault.js` the locked reports, `upgrade3.js` updating and offline, `signin.js` and `coachlog3.js` sign-in and saving. `edit.js` and `vault.js` need the Lab locked with throwaway keys: run `tools/publish.py` in `cleary-lab-data` into a scratch folder with a test key file. Never commit that output.

## Tag It, This Series and Cards (Jan 1, 2027, test site only)

**Not live.** Draft PR #10 in `Cleary-PDP-s` holds the built app, and draft PR #7 in `cleary-lab-data` holds the locked sports cards. Both wait for Keegan's yes.

Keegan tried the first version and asked for less: At Practice, Game Chart and every game except Tag It are gone, with everything that hung off them. A full copy from before that is `pre-removal-jan1.tgz` in the project's files (season-tools/dev).

- **Code:** one block in `app/index Cleary.html` on branch `claude/project-thread-rod7n3`, between `season and practice tools: start` and `: end`. Each page is its own script and shares helpers through `window.PX`.
- **Tag It** (`#tag`): follows the pitch tagging game in the video Marty picked. Read velo, IVB, HB and spin, then tag the pitch before time runs out. Tabs: Play, Study, Board, Progress. Six modes (Rookie, Varsity, Staff, Pro, Arsenal, TrackMan). Rounds 1 to 5 deal the same pitches to everybody; the first try goes on the board (`S.pxtg`, team row `tag_ranked`). The round screen is our own design, because the video never shows one. The older 3D version is out.
- **This Series** (`#series`): each pitcher answers for three of the next opponent's hitters. He writes his own line first, then sees the coaches' line, then says all three back. Coaches get Quiz the room, a printed sheet and who is ready. Saved in the pitcher's settings as `pxln`; coach lines are in the `series_DATE` row as `ln`.
- **This Series, hitters**: everybody with an at-bat is listed. Under 30 times up goes under "Small sample" with plain counts instead of percentages. Coaches can also paste a film link on each hitter (`fl` in the series row).
- **Film on a hitter** (`PXFL`): a coach adds up to 8 video clips per hitter, exported from Synergy's Editor or filmed on a phone, and pitchers play them in the app. Files go to the private `chat` storage as `staff/film-...`, and the list is `cl` in the series row. No database change. 25 MB a clip, location data stripped, each phone keeps its own copy until sign-out, and clips are removed 21 days after the series. Never put clips in a public repo and never pull them from Synergy automatically.
- **Cards** (`#cards`): packs come from logging, a round of Tag It each week and learning the lineup. Coaches can open "See it the way a pitcher does", which never saves. On the test site the real cards come from `docs/lab-cards`, locked to the coach key, so only a signed-in coach can open them. The 3D foil pack is `PXFX` (WebGL, with a flat picture when a phone has none). Opening, reveal and the card view share one full-screen layer, `#cx`; the binder has a page per player (`#cards:binder:NUMBER`). Which side of a card shows is set with `visibility`, because Safari's engine did not always hide the far side.
- **Also in the block:** moving or calling off a game (Schedule), adding a pitcher (Coach's View), Find, What's New, and keeping logs typed with no signal.

## Undo

- **Going back after the new version has been used is safe** (tested Jan 1, 2027 in both directions with a signed-in pitcher and coach): the version that was live on Dec 31 opens, ignores what it does not know, keeps every log and setting, and the new version finds everything again afterwards. Use a new build number when you put an old version back, or phones will not pick it up.

In `Cleary-PDP-s`, commit `195a890` is the live version from before the new look and scouting sheet. Restore its files in a new commit and push `main`; do not rewrite history. Lineups and notes are in the database, so they stay.

## Chat and phone alerts (Dec 31, 2026, live)
- Code: last script in cleary-pdp-s `app/index Cleary.html` ("Chat and alerts"), styles at the end of `screens/screens.css`. Class names start with `nc-` because `ct-` is taken by Coach's Cheats and the old chat.
- Database: `push/chat.sql` (safe to run twice). Everything goes through its functions; the tables are closed. It was run on the live database on Dec 31, 2026.
- Sender: `push/notify.mjs`, run by the GitHub job "Phone alerts", which the database starts with the token saved by morning_cron.sql. The 9 AM and Monday words are in `push/words.mjs`; both change Cleary only.
- Setup is finished. The preview uses made-up pitchers kept on the phone.

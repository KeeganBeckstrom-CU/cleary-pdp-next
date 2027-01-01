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

## Season and practice tools (Jan 1, 2027, test site only)

**Not live.** Draft PR #10 in `Cleary-PDP-s` holds the built app, and draft PR #7 in `cleary-lab-data` holds the locked sports cards. Both wait for Keegan's yes.

- **Code:** one block in `app/index Cleary.html` on branch `claude/project-thread-rod7n3`, between `season and practice tools: start` and `: end`. Each page is its own script in there and shares helpers through `window.PX`.
- **Pages:** Game Chart, At Practice (with Compete, Who Can Pitch, Bullpen Order, Partners, Radar, Practice Clock, Chart a Bullpen, Locker Room Board), This Series (with Pitching Plan, Trip Sheet, Game Jobs), Game Day, Games, Look It Up, My Outings, Cards, Your Month, Find and What Pitchers See.
- **Listen to it** (`listen.js`, pitchers, on This Series): reads the coaches' message, nine hitters and his plan with the phone's own voice. It refuses voices that run on a company's server, so opponent facts stay on the phone.
- **Report Cards** (`#goalcard`, `report.js`, from Game Chart and My Outings): the weekly report card on the staff's 2027 goals sheet. Same stats, goals and close bands; colors start at 5 innings or 50 pitches. Finished games only; scrimmages count until the first game. A season column stops at the end of the chosen week, so old cards never change. Pitchers see the staff and themselves. Focus points stay on that coach's phone (`clyPXrc`) until printed or put in the pitcher's chat. The app's own weekly report is page `report`, a different thing.
- **Live scoreboard** (`tv.js` `liveSl`, `PXC.liveNow`): the Locker Room Board shows the scrimmage or live BP being charted now. A real game never appears until its chart is finished (NCAA rule 5-16).
- **Changing pitchers** on a scrimmage or live BP chart lists the arms with a bullpen or live on today's practice plan first. Real games keep the usual order.
- **Slow signal:** `core.js` shows a small "Loading the latest" while a phone with nothing saved waits for its first answer. Cards says "Checking for the cards" until the database has answered once, then retries by itself. `X.unsent(DB)` draws the "Saved on this phone" note only when a save is really stuck.
- **One study task a day:** `studyBox` in `series.js` shows a pitcher one short game (`DAY` picks it) in the 7 days before a series; the rest sit under "More ways to study". `PXG.open(id, team)` starts any of them.
- **Hitters to know:** `facts(T,lg)` in `series.js` always names the true leader, says "Also" when one hitter leads twice and "Tied for" on a tie. Use it anywhere a team's leaders are named.
- **At Practice** lists pitchers with no account in their own fold (coaches only, never in chat). `keepFolds(el)` in `core.js` keeps opened folds open when a page refreshes itself.
- **Sign-up:** the app's own messages are in plain words, and the old "Set my schedule" step is hidden because it led nowhere.
- **This season on Stats and My Locker:** until the Pitching Lab has a spring season, `stPx()` in the app reads `PXLD.spring()` (leaders.js, real finished games only). It is an overlay for reading: never put it in `STD`, because a coach's `STD.S` is copied to the shared team settings. The Lab's own spring wins as soon as it exists. My Locker's '27 Season comes from `PXLD.card()`.
- **Coach's View on phones:** Today puts pain and low arm feel first ("Needs a look") and folds lists over five (`tdAll`); pain is never folded away. Workload hides cards past six with CSS, not by leaving them out, because its summary counts the cards on the page.
- **Small counts** in an outing review are said as "0 of 5", not a percent, under 20 chances (`saidGoal` in `review.js`).
- **Box score page** (`boxpage.js`, `PXBX`): Add stat lines reads the team website's box score page. A page saved from Chrome gives the whole line plus first-pitch, Early/Ahead, strikes, swings and 1-1 counts; the pasted Coach's View gives the basic line only. A pitcher's pitch numbers are used only when the plays add up to his official line. Extra line fields: `st`, `sw`, `oo`, `oow`. Up to three pitches of difference from the official count is allowed, with a note to the coach. The game also keeps `hit`, each opposing hitter's day, which feeds the record against us on This Series. At Practice has How to throw today, by the day's intensity (`HOW` in `practice.js`). Who's Been Throwing (`#twoweeks`, in `rested.js`, coaches only) is reached from Who Can Pitch.
- **Today's Ten** takes turns through each question list in a fixed order (`turn` in `games.js`); add new questions at the end of a list.
- **Team Quiz** (`#teamquiz`, `quiz.js`, from Games): a coach runs ten questions, pitchers answer on their phones. Row `tq_live` holds only the question that is up; the right answer is added when time is up. Answers are in each pitcher's `S.pxtq`. The coach's phone keeps the quiz and the score (`clyPXtq`). Only the top five are ever named.
- **Look It Up** prints a one-page stat sheet for coaches (`wall()` in `learn.js`).
- **Whose Pitch?** (`whoseQ` in the games code): our own pitchers' fall speed and movement, from the same table as the player cards. Needs at least 5 throws of a pitch. **Card of the day** (`PXPK.ofDay`): a slide on the locker room board, only after the cards are released.
- **Jan 1, late morning:** a throw count corrected on the Log page wins over At Practice taps (`totE`, `mndE`, practice.js). A count left without Finish is asked about later the same day or the next two days (`left()`). An open At Practice page asks for bullpen order and partner changes once a minute and plan changes every three minutes. The Cards page sees a release within about 20 seconds. Staff Board and bell: pain sorts first, and the same missed day for four or more pitchers is one line (`sameMiss`, `local()`). Workload warnings say when 8 or more of the last 28 days have nothing logged (`gapDays`); the rule itself is unchanged and is on Keegan's list to decide.
- **Jan 1, midday:** rest counts bullpens charted on the Bullpens page (`penBy()` in rested.js, larger of log and chart). The injured list and return-to-throw plans apply on At Practice, Bullpen Order, Partners, Who Can Pitch and the Pitching Plan (`PX.ip`, `PX.hold`, end of core.js). The team calendar stores Michigan time; Game Day converts it to the phone's zone (`here()` in gameday.js; Lindsey Wilson is Central). The locker room board asks for slow-changing rows every two minutes, the rest every 30 seconds. The bell says so when there is no signal.
- **Jan 1, 12 PM:** WHAC Tournament week (May 5 to 9): a coach picks the opponent on This Series (row field `opp` on `series_2027-05-05`) and everything that asks for the next opponent goes through `PXS.real()`. JV games (`JV_SCHED`) are charted under "<team> JV" and stay out of varsity totals, leaders and the opponent book (`PXC.jv`, `jv()` in chart.js). A pitcher whose injury bars mound work is no longer flagged for a missed bullpen (`alertsFor`). Tests: `l-tourn*.js`, `l-jv.js`, `l-injmiss.js`.
- **Jan 1, 1 PM:** `move.js` moves or calls off any built-in game from the foot of Schedule (rows `sched_<first day>`, `jv-` prefix for JV; the series message, pitching plan, trip sheet and game jobs are copied to the new days, listed in `PXMVS`). Games a coach adds are shared rows too (`sched_x-<id>`). `addman.js` adds a pitcher who is not on the built-in list (`roster_new-first-last`, foot of Coach's View, or himself at sign-up) and takes off one who left (`roster_off`, nothing is deleted). A new pitcher has no Lab key until `p:new-first-last` is added in the Lab and it is published; until then `PX.lost()` says so on the locked pages. Tests: `l-move.js`, `l-addg.js`, `l-addman.js`, `l-left.js`, `l-nokey.js`, `l-rename.js`.
- **Jan 1, 2 PM:** sample practice logs are seeded at load by `PXA.sample()` (find.js), so every sample page tells the same story. Games: "Try the N you missed" is round id `re` and records nothing. Dates and times are always `'en-US'`. Signed in on the test site, `builder/preview.js` shows a "Test site, Not saved" label (`.pv-tag`) and chat and alerts say they are made up (`MADE`). Cards: the page tells "not in the Lab yet" apart from no signal, and `earn()` turns a drawn `r-<roster id>-<color>` card into the photo card of that color once it exists. `lateLoad` in core.js and `oppRetry` in the app reload a page whose data never arrived when the signal returns; the message must say "did not load" in a `.px-note`. The daily alerts pop-up waits while someone is typing. Never ask the database for rows "newer than the last one I saw": stamps come from phone clocks, and one fast clock hides everyone else. Use `X.changed` (compares each pitcher's stamp) and, for shared rows, `later()` (a save always gets a later stamp than the one it replaces); both are in core.js. Team Quiz counts as going on when its row is under 20 minutes old by the phone's clock, or when it changed while this phone watched (`fresh` in quiz.js).
- **Weak signal:** a signed-in phone waits 4 seconds for an answer, then opens from its own copy and shows "No signal". When the late answer comes (`first.then` next to `inTime` in the sign-in code) the real data takes over. Tests: `l-exp2.js`, `l-slowin.js`, `l-expsend.js`.
- **Updates:** when a new build is out the app refreshes itself, but waits while someone is typing, has a form open or is in a game (`midTask()` in the app). It then happens on the next page change.
- **Pop-ups:** a tap outside keeps the pop-up open if words were typed (`leaveSheet()`). Short messages (`toast`) sit above pop-ups.
- **Sample view:** the last lines of `find.js` redraw the first page, because the app draws it before these tools have loaded.
- **Data:** no database change. Shared rows are in `team_data` (`chart_`, `series_`, `order_`, `rot_`, `jobs_`, `cards_out` and so on): coaches write, pitchers read. A pitcher's own things are in his settings and his log. What a pitcher charts (a game in `gch`, a teammate's bullpen in `pbc`) stays in his settings until a coach adds it.
- **Going live, in order:** merge PR #7 and publish the Lab (`tools/publish.py`), fetch `main` of `Cleary-PDP-s` and merge it into the branch if another coach has shipped, run `./build.sh`, take out pieces of builds that were never live, merge PR #10. Pitchers do not see the cards until a coach taps Release on the Cards page.
- **Opponent data:** never in this repo or any public one. Pages read it from the Lab after sign-in. The sample view uses made-up teams and players.
- **Rules:** Balk or Not, 20 Seconds and the mound visit count follow the 2027-28 NCAA rule book, which the NAIA plays by.
- **Fixes:** this version also fixes problems in the live app's saving, sign-in and chat. The list is in the project's private notes.
- **Tests and working files:** in the project's private files, `season-tools/dev/`.

## Undo

- **Going back after the new version has been used is safe** (tested Jan 1, 2027 in both directions with a signed-in pitcher and coach): the version that was live on Dec 31 opens, ignores what it does not know, keeps every log and setting, and the new version finds everything again afterwards. Use a new build number when you put an old version back, or phones will not pick it up.

In `Cleary-PDP-s`, commit `195a890` is the live version from before the new look and scouting sheet. Restore its files in a new commit and push `main`; do not rewrite history. Lineups and notes are in the database, so they stay.

## Chat and phone alerts (Dec 31, 2026, live)
- Code: last script in cleary-pdp-s `app/index Cleary.html` ("Chat and alerts"), styles at the end of `screens/screens.css`. Class names start with `nc-` because `ct-` is taken by Coach's Cheats and the old chat.
- Database: `push/chat.sql` (safe to run twice). Everything goes through its functions; the tables are closed. It was run on the live database on Dec 31, 2026.
- Sender: `push/notify.mjs`, run by the GitHub job "Phone alerts", which the database starts with the token saved by morning_cron.sql. The 9 AM and Monday words are in `push/words.mjs`; both change Cleary only.
- Setup is finished. The preview uses made-up pitchers kept on the phone.

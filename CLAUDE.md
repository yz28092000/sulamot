# סולמאות (Sulamot) – notes for Claude

A Hebrew (RTL) app for reading and writing practice for learners with difficulties. One codebase, two outputs:

- **The site** (GitHub Pages, this repository root, `index.html`) – runs on Supabase.
- **The Claude version** – a claude.ai artifact, slug `c35c321f-bca3-46b6-9e3a-4a2d8c585ef7`, published from `src/new.html` (plus `three.min.js` and `art/*.webp`).

Talk to the user in Hebrew. Keep answers short.

## Where things are

- `src/new.html` – **the single source of truth** for the app (HTML, CSS, JS in one file, ~14k lines). The artifact is this file as is.
- `src/supabase/sb.js … sb9.js` – site-only layer (Supabase auth, admin, data). Added on top of `new.html` by the build.
- `src/supabase/build_sb.py` – builds `src/supabase/sulamot-supabase.html` from `new.html` + `sb*.js`. It patches exact strings in `new.html`; if it fails after an edit, the edited line is one it relies on – keep such lines unchanged.
- `src/deploy.py` – runs the build and writes the root `index.html` (swaps the inline config for `<script src="config.js">`).
- Voice: `supabase/sb9.js` (server voice in the browser) + `sb12.js` (voice library: nikud sent as `say`, cache key = text without nikud, admin tab "ספריית קריינות"). Function `tts`: Google Cloud Hebrew Chirp 3 HD when the secret `GOOGLE_TTS_KEY` exists, otherwise Gemini (free tier ≈10 recordings a day). Queue `tts_queue` (pri, say) drained every 3 minutes by cron.
- `supabase/functions/*` – Edge functions (deployed with the Supabase MCP, all `verify_jwt: false`). `supabase/*.sql` – migrations already applied.
- Usage tracking: `supabase/sb14.js`. One row per visit to a screen in table `usage_log` (time, buttons, position in the exercise, finished or not); admin tab "שימוש באתר" → "מה עשה כל משתמש" / "איפה עצרו". Never record typed text, answers, names or the content of messages and assessments (labels go through `ulgLabel`); a change in what is recorded must also be written in `privacy.html`. Rows are deleted after 180 days (cron). The older `usage_events` (screens only) feeds the overview and the WhatsApp notice. New views need a name in `SBV`. Test: `node t148.js`.
- Supabase project id: `uxqbgveeenxwybontxpv`.

- **Look ("LUX")**: white, deep navy `#1B2A63`, mist `#EEF2FB`, a touch of gold; Fredoka headings, Assistant text (reading passages keep their own reading fonts); 3D object pictures. Edit `src/lux.css` and run `python3 lux_apply.py` (pictures in `src/lux/`), never the generated block `LUXCSS` in `new.html`. It must stay the last CSS block. `src/look.js` takes pictures of every screen (`node look.js b`, `PLAY=1` starts games, `CT=only` lists low-contrast text, `DARK=1`). Menu emoji are drawn as line icons by `lxNav()`.

- **Game pictures (toy style)**: every game has a 3D toy picture. Files `art/*.webp` (repository root; also published next to the artifact), loaded by name: `c_<game id>` = card, others = sprites and backgrounds inside the games. Helpers in `new.html`: `artGet artImg toyPut toyBox toyBg toySky toyLand toyMate`; each falls back to the old drawing until its picture is loaded. A new game needs `art/c_<id>.webp` (640x300). Blender sources: `src/art3d/` (`props.py` models, `c2.py` cards, `spr.py` sprites, `conv.py` to webp; paths inside point to `/home/claude/studio`). For local tests link `src/art -> ../art` and `src/supabase/art -> ../../art`, and remove the links before a commit.

- **Films in 3D (`film3d.js`, repository root; also published next to the artifact)**: the game "במאי הסרט" plays moving 3D toy scenes. Sources: `src/film3d/` (`bank.js` characters and places, `toys.js` models, `props.js` extra objects, `engine.js` director and movement, `films.js` the 25 scenes in the order of `FILMS`, `api.js` link to the app); after a change run `python3 film3d/build.py`, never edit the built file. In `new.html`: block `FILM3` (`f3On f3Load f3Play flPic flWatch3`). Pictures of the scenes `art/fm<film><scene><shot>.webp` are used for thumbnails and on devices without WebGL; make them with `node film3d/shots.js <dir> [film scene]` (`W`, `FR` = moments) and convert to webp. No sentence of the narrator may show while watching: the learner has to find it. Test: `node t145.js`.

- **The films screen has exactly three parts (owner's decision; do not add more)**: view `films`, `renderFilms()` in `new.html`, chosen by `FLK`: `st` story structure (game "במאי הסרט", `flStruct`), `lib` films of library stories, `my` the learner's own films. `lib` and `my` open `Film3D.studio.open(box, host)` from `flStudio()` with `host.mode = FLK`. There is no separate studio screen. Pictures of the three buttons: `art/c_film.webp flm_lib.webp flm_my.webp`.
  - Sources in `src/film3d/`: `studio.js` (lists, `shell()` = the frame both editors share, script editor of a library story, voices and dubbing, cinema, video file), `maker.js` (the learner's own film; put into `studio.js` at the mark `maker` by `build.py`), `stories.js` (7 hand-made scripts of library stories; the others are made by `script.js`), `script.js` (written Hebrew → place, time, who, verb, target, feeling), `voice.js` (voice library `VOX`).
  - `lib`: film = `{lib: 1, cast, parts: [{p, t, e, l}]}`. Library items: `CHARS PLACES ITEMS ACTS EMO` in `bank.js`; a new action needs a pose or a `case` in `engine.js`. Only stories without women or girls are offered (`S3FEM`).
  - `my`: film = `{free: 1, topic, parts: [{p, t, wx, txt, it: [items], l: [lines]}]}`. The learner writes the story, `buildM()` turns it into scenes, and everything can be changed on the stage. Catalog `CATA` in `lib3.js` (buildings, shops, Jewish items, signs, backgrounds; `THEMES`/`suggest`; actions `ACT3 ACTA ACTV ACTO`; weather `WX3`), `emoji.js` (picture items; atlases `art/em_*.webp`, Fluent Emoji 3D by Microsoft, MIT, `art/em_LICENSE.txt`), the "free" part of `engine.js` (`loadF syncF runF weather`). Characters with `np: 1` are not recognised in library stories; places with `free: 1` are only here.
  - All films are saved on the learner in `p.f3s` (up to 20); dubbing stays in the browser (`S3REC`, IndexedDB). The attribute of film pictures is `data-p3` (`data-pic` belongs to the picture game and blocks clicks). The old drawn studio, its films (`p.mvs`) and the drawings of the 5 films were deleted at the owner's request; do not bring them back.
  - Sheets: `node film3d/sheet.js out.png items|places|chars|acts [skip]`. Tests: `node t146.js` (lib), `node t147.js` (my).

- **The learner's side (owner's decision, block `SHOME`)**: a learner (`stuLean()` = student and not a guest) sees on the home screen (view `shome`) only "שלום [שם]" and "המשימות של היום" (`stuToday`), with the reading/writing switch. Do not add cards, announcements or statistics there. Everything about the learner is in "האזור שלי" (view `sarea`): "המשימות שלי" (`stuMine`: what the teacher sent, errors notebook), details, achievements, reading adaptations (`#settings` is hidden for learners; its chips are copied there), teacher's notes, mapping, learning map. A red number on "האזור שלי" counts tasks not seen yet (`stuFresh`, seen ids in `p.set.tsn`); on the site `stuTaskPoll` (sb14.js) brings tasks sent from another device once a minute. From the learning map there is never more than one exercise at a time in a ladder: `stuStep` (kept in `p.set.nxs`) or, if the teacher sent tasks from the map (`t.lm`), the first of them (`stuMapTask`). Below `LMPASS` = 95% it is repeated next time (another day); the next one opens only on another day. The library, the writing library and the worksheets show a learner only the level that was set (`stuLv(p, "r"|"w")` = comprehension / spelling; the learner cannot change it, the teacher and the mapping test can); worksheet kinds by `stuCats`. No certificates there (they are the teacher's). The stickers and the learner's "ההקלטות שלי" were removed at the owner's request; the recordings folder is only in the teacher's card of the learner. Games: only those of the topic the learner is on (`stuTopic`, by the mapping test, otherwise by level and results), the same stage, and what the teacher sent (`stuGames`); a game that is in no map topic needs a place in `GMLADX`. Only a guest sees all games and the old dashboard (`h2HTML`). Test: `node t149.js`.

- **A level for every subject (owner's decision, block `PDOM`)**: reading = `ph` sounds and letters, `wd` words, `fl` fluency, `cp` comprehension; writing = `sp` spelling, `sn` sentence, `tx` text. Levels in `p.dl` (1–5, 6 = mastered, only in skill subjects); read them with `dLv(p, d)` / `dRaw`, write with `dSet(p, {cp: 4})`. `p.level` is only their rounded average (lists, reports); if it is changed elsewhere (`p.dlb` differs) it holds for all subjects. Never use `p.level` for choosing material: stories, `taskStory`, `rec` = `cp`; vowels = the lower of `wd`, `fl`; a game = `gLv(gameId)`; worksheets = `PDCAT`. Map topics belong to subjects by `PDOM[d].lv`; a new topic needs a place there. `lmNext` gives one topic of every open subject, the weakest first; `stuStep` takes two exercises from the weakest subject and the third from another.
- **Mapping test**: one test for reading and one for writing (`GAMES.place`, questions `PLB[subject](level)`), every subject is tested to its end separately; each finished subject is saved at once (`p.place.d[subject]`, unfinished run in `p.place.run`). The teacher changes a level by pressing it in the plan (`plSubsHTML`). The learner sees topics, not numbers. The reading speeds in `PLWPM` are our own estimate, not a norm. Test: `node t151.js`.

- **Success percentages (owner's rule)**: every average and report uses the general scale: a level is a fifth of it, `gsPc(level, score) = (level - 1) * 20 + score * 0.2`, worked out from the saved results (`gsAtt gsRec gsWr gsAvg tStats wscore`), so nothing in the saved data changes. Raw stay: the result of a single exercise, the 95% rule, accuracy in reading aloud and in spelling, goals, and every decision (`wraw`, `raw` fields, `lmEval().av`). Explain it with `GSNOTE`. Test: `node t152.js`.

### Conventions inside new.html

- Big features live in marked blocks, e.g. `/* ===== RQ-BEGIN … RQ-END ===== */` (3D reading race), `VB` (verbs and grammar), `SIM` (spelling signs), `LMAP` (learning map), `LFORM` (letter-formation sheet), `HOME2` (student dashboard), `READ2` (reading tools), `TSNAP` (teacher snapshot), `DAYS` (study days), `VBWS` (verb worksheets). CSS blocks are marked the same way (`/* BRAND2-BEGIN */`, `HOME2CSS`, …) and sit at the end of the **last** `<style>` block so they win.
- Games: `GAMES[id]` (with `dom`), `GART[id]` (icon), `GSCHED[id]`, `G5INIT[id]` (items for the shared question engine `gmQ`), dispatch map in `renderGPlay`.
- Worksheets: the shown bank is the hand-written block `WSQ` (`WSQ[cat][lv]` = list of sheet functions: `t`, `goal`, `tool`, `secs`; cats `qmain qcomp qword qspl qsent qtxt`; passages in `MTX`). More sheets are in block `WSQ2` (added at the end of every level, so the numbers of older sheets stay; `WQC2` = more stories for `qcomp`); add new sheets the same way and run `node t150.js`, which checks answers and model texts. The older generated cats (`WSGEN`) are marked `old:1`: kept only so saved sheets and reports open. Item type `tag` = label every line.
- Main/secondary games: block `MSG` (`edn`, `itree`, `tgrm`). Jumping game: block `GJ` (`gjump`; stages from `gjBuild(world, stage)`, progress in `P[id].gjs`).
- Block `IMPR` (improvements after the professional review): `OVD` longer wrong answers laid over `ST` (originals in `q.o0`), `FEELQ` a feeling question per story (`q.t = "feel"`, always last; `s.q0` = the original number of questions), `NK2` vowelled texts merged into `NK`, `BWT` three words before each story, `TCH` a lesson per learning-map topic, `ERTN` kinds of reading errors (`aloud[].er`), `p.ext` outside test before/after, `WIZK` three kinds of guided writing, `THNG` six games (`pron hgr feelg vocx seqx crit`; banks `PRNB HGB FLB CRB SQB`). When adding a story, add its words to `BWT` and its vowelled text to `NK`.
- Block `SG` (story structure): bank `SGX` (25 stories, 5 per level; every sentence has a part 0–3, and `{m: }` who, `{z: }` when, `{k: }` where, `{r: }` feeling are marked inside the text), games `strain spaint sfeel sbuild smiss`, map topics `r24 r25`, worksheets `WSQ.qstory`, vowels `SGNK`. A new story in `SGX` feeds all of them.
- Block `RTREE`: game `rtree` (root tree); bank `RTB[group]` = root, meaning, 6 family words, 6 other words.
- Vowels: `p.set.nk` = `a` by level (`nkMode`), `1` full, `2` hard words only, `0` none. Games: no time pressure by default (`set.tp = "0"`); the next level opens at two stars (70%).
- Views: `go(view)`, render dispatch `else if (v === "…")`; teacher-allowed views are listed in one long `V.view !== …` guard (add new views next to `"lmap"`, not next to `"plan"` – the build patches that spot).
- Learner record: `P[id]`, normalised in `norm()`; save with `persist(id)`. New fields need a line in `norm()`.
- The original Sulamot logo is `slmLogo(kind)`. The association (עמותת סולם) logo must **not** appear anywhere.

## Build, test, deploy

```bash
cd src
python3 supabase/build_sb.py && node mktest.js     # site build + test page
npm i playwright && npx playwright install chromium   # once
node t97.js        # each t*.js prints "ERRS []" when clean; inv.js takes an inventory of screens
python3 deploy.py  # writes ../index.html
```
Commit and push `main`; the Pages workflow deploys (it publishes everything except `src/`). If the run fails, wait ~90s and re-run: `gh workflow run "Deploy static content to Pages" --ref main`.

Artifact: publish `src/new.html` as `index.html` with the artifact tools (`publish_files`, base_version from `get_artifact`).

## Rules

- The "חדש באתר" notice is turned off by the owner (`WNEWOFF = true` in `new.html`); keep it off unless asked. The rule below still applies so entries are ready if it is turned back on.
- **Only when new exercises or games are added (nothing else), add an entry at the top of `WNEW` in `new.html`** (block `WNEW-BEGIN`): `{ at: "<the deploy time, ISO with +02:00>", t: "<one short Hebrew sentence>" }`. It shows in the "חדש באתר" notice on the main screens (intro, home, role, site sign-in, teacher dashboard) for exactly 24 hours, then disappears by itself. Old entries can stay; they no longer show.

- Never delete or rewrite existing learning content (stories, questions, worksheets) or remove working features; redesigns are visual/additive only.
- Never overwrite `config.js`, never delete `google6fd5051bddeb7b90.html`, never put a service_role key or other secret in the repo (it is public).
- **Separation in all texts** (stories, questions, worksheets, games, films): boys and girls may appear together only inside a family (say so: brother, sister, grandchildren). In class, on trips and in play only boys, or only girls. A boys' class has a male teacher (המורה אמר), a girls' class a female teacher (המורה אמרה). When a sentence changes, change its question texts, `OVD`, `FEELQ` and its vowelled entry in `NK`/`NK2` too.
- Images must not show women or girls over 6; avatars and illustrations use animals and objects.
- Torah content only from Tanach, Bavli, Yerushalmi, Shulchan Aruch, Rambam; never invent sources; no practical halachic rulings.
- Ask before sending email for the user. Passwords and one-time codes are entered by the user only.

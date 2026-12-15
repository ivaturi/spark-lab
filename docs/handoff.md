# Spark Lab: handoff

Spark Lab is a browser game that teaches my son (10, year 4, Swedish school, Lgr22) electricity and magnetism from first principles, Feynman style. It's built and played in Claude. It has a printable lab book that goes with it.

## Links

- The game: https://ivaturi.github.io/spark-lab/ (published from `main` by GitHub Pages)
- Repository: https://github.com/ivaturi/spark-lab. `index.html` here is the master copy. The old Claude page (https://claude.ai/artifact/JMfDtjD8pKHbHS23Cd8f59) is retired.
- Curriculum doc (6 units, 27 chapters, design rules): https://claude.ai/artifact/2hMq6tLgsHcHgru13gjLZA
- Real lab book, Unit 1 (printable hands-on sessions): https://claude.ai/artifact/1G3boQb8vMSBGZnn9B7uSt
- Backlog: GitHub Issues, with one milestone per unit.

## Where we are (15 Dec 2026)

- **Unit 1 is done:** chapters 1.1–1.5, 100 questions, 20 lessons. An automatic player has gone through all 100 with no errors.
- **Not yet built:** Units 2–6 (22 chapters).
- **Next step:** watch him play 1.1 and 1.2 before building Unit 2. Then start Unit 2 with his wonder question: does the bulb use up what goes round the loop?
- **The lab book** only covers Unit 1. It's parked for now.

## Units and chapters

1. Make it light: 1.1 Light the bulb · 1.2 The road inside · 1.3 Gaps on purpose · 1.4 What lets it through? · 1.5 The one-way door
2. What's flowing?: 2.1 Is it used up? · 2.2 Bulbs in a row · 2.3 Bulbs side by side · 2.4 More push · 2.5 The lazy path
3. Electricity standing still: 3.1 The balloon mystery · 3.2 Two kinds · 3.3 The tiny bits · 3.4 Sparks and lightning
4. Magnets: 4.1 What sticks? · 4.2 Ends that push · 4.3 Seeing the invisible · 4.4 Earth is a magnet · 4.5 Make and break
5. The big link: 5.1 Ørsted's accident · 5.2 A magnet with a switch · 5.3 Hidden electromagnets · 5.4 Spin! · 5.5 Run it backwards
6. Inventor's workshop: 6.1 The torch case · 6.2 Build an alarm · 6.3 Our home's power

## Design rules (decided, keep them)

1. **Fully in-browser.** No physical kit in the game. The real experiments live in the separate lab book.
2. **The chapter arc:** 20 questions = Hook (1) → Predict and test (2–7) → Explain (8–10) → Test your idea (11–15) → Explore (16–19) → Wonder (20). Each chapter's wonder question opens a later chapter.
3. **4 lessons of 5 questions** per chapter, about 8 minutes each. One lesson a day keeps the streak.
4. **Predict before you look.** Wrong guesses are free. **No lives or hearts, ever.**
5. **Discovery points:** a right answer to a different question (a working loop that isn't the one asked for, or an option that's true but not the point) gets +1 and is celebrated. The game still asks for the answer it wanted. Only use this where the answer is genuinely true.
6. **A picture before every "will it light?" question.** Show the setup as a still picture before he answers, then turn it into the live lab afterwards.
7. **The question is a fair test; the lab afterwards is free play.** Up to 3 connectors, any kind the question uses.
8. **Never assume an earlier answer.** Check every question against both paths: he got the earlier one right, or wrong. Don't ask him to explain something he hasn't seen. Show it in the lab instead.
9. **No "surprise" box.** It was removed.
10. **"Explain it to a grown-up" questions:** the parent judges. A good answer is plain words and no jargon.
11. **Keep his streak fed:** build new chapters before he runs out.

## Gamification (built)

Streak (one lesson a day), XP (40 per level, levels "Spark" to "Inventor"), combos (3+ right in a row = bonus), 9 badges, Volt (a lightning-bolt mascot), a winding path map, confetti, sound with an on/off toggle, and a lesson-complete screen.

## How the code works

- One self-contained HTML file, plain JavaScript, no libraries apart from Google Fonts.
- Progress is saved in the browser's localStorage under the key `sparklab-v2`. Don't rename it, or he loses his progress.
- `UNITS` holds the map. `CH["x.y"]` holds a chapter: `{title, sum, next, qs:[…]}`. A chapter unlocks when the one before it is done.
- **Question types:** `predict` (options + how sure), `pick`, `build`, `test`, `goal` (with `target`, `any` or an `ok(r,links)` check), `hunt` (`need`), `survey` (`items`), `explain` (optional `demo`), `order` (`parts`, `ok`), `wonder`.
- **Question fields:** `q`, `o`, `a`, `r` (the reveal text), `alt` ({index: text} for discovery answers), `fig` (1 bulb, 2 filament, 3 torch, 4 LED), `demo` (a lab config shown as a picture, then live), `play` (tools for free play).
- **Lab config:** `tools`, `maxW`, `preset`, `swap`, `led`, `blown`, `shorted`, `noTest`, `view`, `auto`. Connector kinds are in `KIND`: wire, touch, spoon, stick, long, switch, and the materials.
- **Workflow:** branch, edit `index.html`, play-test the changed questions in a headless browser, then open a pull request. Merging to `main` publishes it.

## Known small issues

- In 1.3 the switch's "open/closed" label can overlap a wire.
- The end-of-chapter screen always shows a bulb, even after the LED chapter.
- Everything is in English. Swedish hasn't been decided yet.

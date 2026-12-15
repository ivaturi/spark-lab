# Spark Lab: working rules

Read `docs/handoff.md` before changing anything. It holds the design rules, the question types and the lab configuration.

## Non-negotiables

- **No lives or hearts.** Wrong guesses must stay free.
- **Never rename the localStorage key `sparklab-v2`.** Doing so wipes every player's progress. If the save format changes, migrate old saves.
- **Check every question against both paths:** the player got the earlier ones right, or got them wrong.
- **Only mark an answer as "also true"** (a discovery) when it genuinely is true.
- **The audience is 10 years old.** Write short sentences in plain words, with an analogy before any jargon. Swedish school terms go in brackets: krets, ström, spänning.
- **Physics must be correct.** If the lab simplifies something, say so in the reveal text.
- **Safety:** never suggest anything involving wall sockets or opening devices that plug into the wall.

## Workflow

- One branch and one pull request per chapter or fix. The owner reviews and merges.
- Before opening a PR, play-test every changed question in a headless browser (Playwright): no console errors, no stuck questions, and the reveal shows. For a new chapter, auto-play all 20 questions.
- `main` is published by GitHub Pages. Whatever is merged goes live.
- Update `docs/handoff.md` when a design rule or the code layout changes.
- The backlog lives in GitHub Issues. Each curriculum unit has a milestone.

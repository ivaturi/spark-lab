# Spark Lab

A free browser game that teaches 10-year-olds electricity and magnetism from first principles. It follows the Swedish curriculum (Lgr22) for years 4–6.

Every question asks the player to predict what will happen before they see it. Then they test it in a virtual lab and explain why. Wrong guesses are free, because being surprised is how you learn.

**Play:** https://ivaturi.github.io/spark-lab/

## What's in it

- **Unit 1: Make it light**. 5 chapters, 100 questions: circuits, filaments, switches, conductors and insulators, and LEDs.
- **A virtual lab** where you connect batteries, bulbs, wires, switches, LEDs and everyday materials. The physics is real: a missing loop stays dark, and a shortcut makes a wire hot.
- **Short daily lessons** of 5 questions, with a streak, XP, badges and a mascot called Volt.
- **No accounts, no tracking.** Progress is saved only in the browser it's played in.

Units 2–6 are on the [roadmap](https://github.com/ivaturi/spark-lab/milestones): what flows round the loop, static electricity, magnets, electromagnetism, and building real gadgets.

## For teachers and parents

The game is one HTML file with no server and no sign-up. Open the link above, or download `index.html` and open it in any browser. There's also a printable lab book with hands-on experiments for each chapter, built to be used after the game.

## How it's built

- `index.html` contains the whole game: plain JavaScript, no build step.
- `docs/handoff.md` explains the design rules, the question types and the lab configuration.
- `CLAUDE.md` holds the working rules for building it with Claude.

## License

MIT. Use it, share it, change it.

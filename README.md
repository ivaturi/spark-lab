# Spark lab

A hands-on lab for a 10-year-old to find out how electricity works, one small experiment at a time. Predict, try it, explain. Never marked wrong.

**Play it:** https://ivaturi.github.io/spark-lab/

## What's here

| Folder | What it is |
| --- | --- |
| `index.html` | Home page: the steps as a path (`home.css`, `home.js`) |
| `energy-detective/` | Step 1 · Energy detective |
| `rub-zap-zoom/` | Step 2 · Rub, zap, zoom |
| `whats-moving/` | Step 3 · What's moving? |
| `marble-run/` | Step 4 · The marble run |
| `glow/` | Step 5 · Where does the glow come from? |
| `shared/` | Bits every page uses: the sketchbook look, the toolkit, saving progress, icons |

Plain HTML, CSS, JS and SVG. No framework, no build step. To try it locally, run `python3 -m http.server` here and open http://localhost:8000.

Progress (which steps have been opened, his guesses and what he has discovered) is kept in the browser's localStorage on that device only. Nothing is sent anywhere.

## How the code is organised

Every step folder has the same four files:

| File | What's in it |
| --- | --- |
| `index.html` | The page layout: header, Volt's bubble, the stage, the toolbar, the side panels. No code. |
| `style.css` | Anything that looks different in this step only (most of the look is shared). |
| `icons.js` | The picture cards for this step's questions, by name. |
| `step.js` | The step itself: a short note on what he discovers, then the scene, the moving picture, and Volt's questions, in labelled sections. |

`shared/` holds what every step uses:

| File | What's in it |
| --- | --- |
| `sketch.css` | The shared look, in numbered sections: colours, layout, Volt's bubble, stage, side column, question cards, pop-ups, the "one thing at a time" dimming, tablet portrait. |
| `kit/drawing.js` | Drawing on the stage: `el()`, `txt()`, `svgPt()`. |
| `kit/sketchbook.js` | The hand-drawn feel: ink, `tween()` at 12 frames a second, sound words (`sfx`), bursts, speed lines. |
| `kit/volt.js` | Volt talking: `say()`, `ask()` (picture cards) and `think()` (an "explain" question). |
| `kit/notebook.js` | My guesses, More to discover (`addAside`, `queueAside`), pop-up sheets. |
| `kit/memory.js` | Saving guesses and progress on the device, and putting them back next time. |
| `lab.js`, `lab.css` | Back button, "Preview" tag, and which steps have been opened. |

A step page loads the kit files in that order, then `icons.js`, then `step.js`. They're ordinary scripts, so a name defined in the kit (like `say`) can be used directly in a step. Each step's own code sits inside `{ }` so its names don't clash with another file's.

Some habits that keep it readable:
- Volt's words stay in `step.js`, next to the moment they belong to, so the story reads top to bottom.
- A step keeps everything about the current run in one `state` object. Only the parts listed in `keep(...)` are saved.
- Comments say *why*, not what. Each step starts with a few lines on what he discovers there.

**Type checking, no build.** The JavaScript has JSDoc type comments and `// @ts-check`, and `jsconfig.json` turns checking on. In VS Code mistakes are underlined as you type. The same check runs on every pull request (`.github/workflows/check.yml`); to run it yourself: `npx -p typescript tsc -p jsconfig.json`. Nothing is compiled: the browser runs the files as they are.

## Preview and releases

There are two copies of the lab on the same site:

| Address | Branch | What it is |
| --- | --- | --- |
| https://ivaturi.github.io/spark-lab/ | `main` | The real lab. Only changes at a release. |
| https://ivaturi.github.io/spark-lab/preview/ | `dev` | Work in progress, to try before it ships. Pages show a small "Preview" tag and keep their own progress. |

How a change moves:
1. Work happens on a branch and is merged into `dev` by pull request. It shows up on the preview a minute later.
2. A release is a pull request from `dev` into `main`. Before it's opened, `CHANGELOG.md` gets a new entry (newest first): what's new for him, what we're testing, known gaps. The same summary goes at the top of the pull request.
3. Abhi merges it. The real lab updates, and the release is tagged and published on GitHub with the same summary.

`.github/workflows/pages.yml` does the publishing. It needs Pages set to **GitHub Actions** under Settings → Pages.

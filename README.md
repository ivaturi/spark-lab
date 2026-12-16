# Spark lab

A hands-on lab for a 10-year-old to find out how electricity works, one small experiment at a time. Predict, try it, explain. Never marked wrong.

**Play it:** https://ivaturi.github.io/spark-lab/

## What's here

| Folder | What it is |
| --- | --- |
| `index.html` | Home page: the steps as a path |
| `energy-detective/` | Step 1 · Energy detective |
| `rub-zap-zoom/` | Step 2 · Rub, zap, zoom |
| `whats-moving/` | Step 3 · What's moving? |
| `glow/` | Step 4 · Where does the glow come from? |
| `shared/` | Bits every page uses: back button style, progress, icons |

Plain HTML, CSS, JS and SVG. No framework, no build step. To try it locally, run `python3 -m http.server` here and open http://localhost:8000.

Progress (which steps have been opened) is kept in the browser's localStorage on that device only. Nothing is sent anywhere.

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

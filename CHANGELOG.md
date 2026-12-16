# Release log

Newest first. Each release says what's new for him, what we're testing, and what's not there yet.
A release is `dev` merged into `main`; see "Preview and releases" in the README.

## v0.2 · Sketchbook look, remembered guesses, and the marble run · 2026-12-16

**What's new for him**
- A new step 4, the marble run. He turns a crank to lift marbles, they roll round over a bumpy patch that warms up, and he finds out what gets used up (his cranking, never the marbles). It's the bridge from the rolling ball to the battery and bulb, so Where does the glow come from? is now step 5 and asks which part of the circuit is like the crank.
- In Rub, zap, zoom, the zoomed-in view now shows the dots that moved from the jumper to the balloon in purple, flying across from the empty spots. A small key says they're only marked so he can follow them: really, every electron is the same.
- When Volt names atoms and electrons in Rub, zap, zoom, labels point at one whole atom and at one electron, so the names land on the right things. Before naming, the electrons are called "blue dots" instead of just "dots", and the counts switch to "electrons" once he knows the word.
- There's always one obvious next step. When Volt's line has no picture cards, the tool to try next is highlighted, and a "Next: …" button sits in Volt's bubble. Volt no longer ends on a question he can't answer.
- The drawing is the controls too: tap the crank, the bumpy patch, the jumper, the paper bits, the battery or the bulb, and it works like the button. The thing to try next gets a quiet dashed outline, and the stray captions on the stage are gone.
- All steps now share the manga sketchbook look: ink drawings on notebook paper, dot shading, hand-lettered sound effects (PLOP, WHOOSH, SNIP!, CLICK) and cartoon-style motion.
- Every question Volt asks now has picture cards to tap. His pick goes in My guesses, is never marked right or wrong, and Volt answers by pointing him to a test.
- The question and its cards sit together in Volt's bubble. The scene stays fully visible, so what he needs to look at is always in view.
- Only one thing asks for his attention at a time. "More to discover" items he has already read go grey; new ones keep their colour and dot.
- Nothing on screen jumps. Volt's bubble keeps one size whether it holds a line, a button or picture cards, and the lab never moves or resizes between stages.
- In Energy detective the ball no longer wobbles for ages: once the rolls he compares are done, it settles at the bottom. A smooth track now stops in about 9 seconds instead of over 30.
- His guesses, what he has discovered, and the questions he has already met are remembered when he closes a step and comes back. Start over clears just that step. The preview keeps its own separate copy.

**What we're testing**
- Does the marble run carry him from the ramp to the circuit? Listen for whether he links the battery to the crank and the hot bulb to the warm bumps.
- Playtest 1, now on one consistent version: does the sketchbook look keep him playing longer, and do the idea cards help him think out loud instead of guessing at random?

**Behind the scenes**
- The code is restructured to be easy to read: each step is split into its layout, its look, its picture cards and its story, the shared toolkit is five small files with one job each, names are spelled out, and comments explain why. Nothing changes for him: a scripted play-through of every step gives the same screens and the same saved progress before and after. Type checking runs on every pull request, with no build step. See "How the code is organised" in the README.

**Known gaps**
- Everything is saved in the browser on that one device. It doesn't carry over to another device.
- On an iPad, Safari can clear a site's saved data after about 7 days without a visit. Add the lab to the home screen and always open it from there: that copy keeps its own storage and isn't cleared like that. (The home-screen copy and the Safari tab don't share progress.)
- No sound yet; the sound effects are drawn, not heard.

## v0.1 · First four steps on the web · 2026-12-16

**What's new for him**
- A home page at https://ivaturi.github.io/spark-lab/ with the four steps as a path. It shows which ones he's tried and what's next.
- Step 1 Energy detective, Step 2 Rub, zap, zoom, Step 3 What's moving?, Step 4 Where does the glow come from?
- Can be added to the tablet's home screen and opens like an app.

**What we're testing**
- Playtest 1: does he follow the path on his own, and does predict, try, explain keep him curious across all four steps?

**Known gaps**
- Only step 2 has the sketchbook look, so the set looks mixed.
- His guesses are forgotten when he closes a step. Only "which steps he's opened" is remembered, on that device only.

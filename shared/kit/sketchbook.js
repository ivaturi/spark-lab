// @ts-check
// The sketchbook look: hand-drawn ink, comic sound words and 12-frames-a-second motion.
//
// Manga and comics animate "on twos", a little choppy, and that's what makes it
// feel drawn by hand. So tween() and most effects step at 12 frames a second
// instead of gliding at 60.

/** Ink colour for outlines; follows light and dark mode. */
const INK = "var(--inkline)";

/** One animation frame at 12 frames a second, in milliseconds. */
const FPS2 = 1000 / 12;

/**
 * Round elapsed time down to whole 12 fps frames, so motion looks hand-drawn.
 * @param {number} elapsed  ms
 */
function onTwelves(elapsed) {
  return Math.floor(elapsed / FPS2) * FPS2;
}

/**
 * Smooth start and stop, for anything that moves.
 * @param {number} t  0 to 1
 */
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * Run `frame(t)` with t going from 0 to 1 over `ms`, stepped at 12 fps, then `done()`.
 * While it runs the lab is "busy": questions wait and the toolbar steps aside.
 * @param {number} ms
 * @param {(t: number) => void} frame
 * @param {() => void} [done]
 */
function tween(ms, frame, done) {
  const start = performance.now();
  busy = true;
  document.body.classList.add("acting");
  (function tick(now) {
    const t = Math.min(1, onTwelves(now - start) / ms);
    frame(t);
    if (t < 1) requestAnimationFrame(tick);
    else {
      busy = false;
      document.body.classList.remove("acting");
      done && done();
    }
  })(start);
}

/**
 * Fade a group out over `ms` and then remove it. `fade(u)` gives its opacity at
 * progress u (0 to 1). Set `stepped` to move at 12 fps like the rest of the ink.
 * @param {SVGElement} group
 * @param {number} ms
 * @param {(u: number) => number} fade
 * @param {boolean} [stepped]
 */
function fadeAway(group, ms, fade, stepped) {
  const start = performance.now();
  (function tick(now) {
    const elapsed = stepped ? onTwelves(now - start) : now - start;
    const u = Math.min(1, elapsed / ms);
    group.setAttribute("opacity", String(fade(u)));
    if (u < 1) requestAnimationFrame(tick);
    else group.remove();
  })(start);
}

/**
 * Shared patterns for the stage: the wobbly-ink filter, manga dot shading
 * ("tone"), notebook ruling, and the balloon's clip. Call once after clearing the stage.
 */
function sketchDefs() {
  sv.insertAdjacentHTML(
    "beforeend",
    `<defs>
<filter id="wob" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence id="wobT" type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
<pattern id="tone" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.05" fill="var(--inkline)"/></pattern>
<pattern id="tone2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2" cy="2" r=".7" fill="var(--inkline)"/></pattern>
<pattern id="ruled" width="640" height="28" patternUnits="userSpaceOnUse"><line x1="0" y1="27.5" x2="640" y2="27.5" stroke="var(--rule)" stroke-width="1"/></pattern>
<clipPath id="balClip"><ellipse cx="0" cy="0" rx="48" ry="60"/></clipPath>
</defs>`,
  );
}

// "Boiling" lines: while something moves, the wobble filter flips between three
// seeds, so the ink lines shimmer like redrawn frames. Still scenes stay still.
let wobbleSeed = 1;
setInterval(() => {
  const turbulence = document.getElementById("wobT");
  if (turbulence && document.body.classList.contains("acting")) {
    wobbleSeed = (wobbleSeed % 3) + 1;
    turbulence.setAttribute("seed", String(wobbleSeed));
  }
}, 140);

/**
 * A hand-lettered label.
 * @param {number} x
 * @param {number} y
 * @param {string} text
 * @param {Record<string, string | number>} [attrs]
 * @param {Element} [parent]
 */
function inkTxt(x, y, text, attrs, parent) {
  const lettering = { "font-family": "Patrick Hand, Gochi Hand, cursive", "font-size": 19, fill: INK };
  return txt(x, y, text, Object.assign(lettering, attrs || {}), parent);
}

/**
 * A comic sound word ("ZAP!") that pops in, floats up and fades.
 * @param {number} x
 * @param {number} y
 * @param {string} word
 * @param {number} [rotate]  degrees
 * @param {number} [size]    font size
 */
function sfx(x, y, word, rotate, size) {
  const group = el("g", { transform: `translate(${x} ${y}) rotate(${rotate || 0})` }, fxG);
  const label = el(
    "text",
    {
      x: 0,
      y: 0,
      "text-anchor": "middle",
      "font-family": "Bangers, Impact, sans-serif",
      "font-size": size || 30,
      fill: "#fff",
      stroke: INK,
      "stroke-width": 5,
      "paint-order": "stroke",
      "letter-spacing": "1",
    },
    group,
  );
  label.textContent = word;

  const start = performance.now();
  (function tick(now) {
    const u = Math.min(1, onTwelves(now - start) / 700);
    // Pop: grow past full size, settle back, then hold.
    const scale =
      u < 0.15 ? 0.6 + (u / 0.15) * 0.55 : u < 0.3 ? 1.15 - ((u - 0.15) / 0.15) * 0.15 : 1;
    group.setAttribute(
      "transform",
      `translate(${x} ${y - u * 10}) rotate(${rotate || 0}) scale(${scale})`,
    );
    group.setAttribute("opacity", String(u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1));
    if (u < 1) requestAnimationFrame(tick);
    else group.remove();
  })(start);
}

/**
 * Impact lines radiating from a point.
 * @param {number} x
 * @param {number} y
 * @param {number} inner  radius where lines start
 * @param {number} outer  radius where lines end
 * @param {number} count
 * @param {number} [ms]
 */
function burst(x, y, inner, outer, count, ms) {
  const group = el("g", {}, fxG);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
    el(
      "line",
      {
        x1: x + Math.cos(angle) * inner,
        y1: y + Math.sin(angle) * inner,
        x2: x + Math.cos(angle) * outer,
        y2: y + Math.sin(angle) * outer,
        stroke: INK,
        "stroke-width": 2,
        "stroke-linecap": "round",
      },
      group,
    );
  }
  fadeAway(group, ms || 400, (u) => 1 - u, true);
}

/**
 * Speed lines trailing behind something moving.
 * @param {number} x
 * @param {number} y
 * @param {number} dir     1 for moving right, -1 for left
 * @param {number} length
 */
function speed(x, y, dir, length) {
  const group = el("g", {}, fxG);
  for (let i = 0; i < 6; i++) {
    const lineY = y - 45 + i * 18 + Math.random() * 6;
    const lineLength = length * (0.5 + Math.random() * 0.5);
    el(
      "line",
      {
        x1: x - dir * 20,
        y1: lineY,
        x2: x - dir * (20 + lineLength),
        y2: lineY,
        stroke: INK,
        "stroke-width": 1.6,
        "stroke-linecap": "round",
      },
      group,
    );
  }
  fadeAway(group, 350, (u) => 1 - u);
}

/**
 * Emanata: the little "surprise" strokes above a character's head in comics.
 * @param {number} x
 * @param {number} y
 */
function emanata(x, y) {
  const group = el("g", {}, fxG);
  const strokes = [
    [-14, -8, -24, -20],
    [0, -12, 0, -26],
    [14, -8, 24, -20],
  ];
  for (const [x1, y1, x2, y2] of strokes) {
    el(
      "line",
      {
        x1: x + x1,
        y1: y + y1,
        x2: x + x2,
        y2: y + y2,
        stroke: INK,
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      },
      group,
    );
  }
  // Hold for most of the time, then fade.
  fadeAway(group, 1200, (u) => (u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3));
}

/**
 * Squash and stretch a character's body (the element stored as `group._body`).
 * @param {any} group
 * @param {number} amount  0 is normal; positive is squashed flat
 */
function squash(group, amount) {
  const body = group._body;
  if (body) body.setAttribute("transform", `scale(${1 + amount} ${1 - amount})`);
}

/**
 * A ring that spreads out where he tapped, so he sees the tap landed.
 * @param {number} x
 * @param {number} y
 */
function ring(x, y) {
  const circle = el("circle", {
    cx: x,
    cy: y,
    r: 6,
    fill: "none",
    stroke: "var(--acc)",
    "stroke-width": 2,
    class: "tap-ring",
  });
  const start = performance.now();
  (function tick(now) {
    const t = Math.min(1, (now - start) / 420);
    circle.setAttribute("r", String(6 + t * 26));
    circle.setAttribute("opacity", String(1 - t));
    if (t < 1) requestAnimationFrame(tick);
    else circle.remove();
  })(start);
}

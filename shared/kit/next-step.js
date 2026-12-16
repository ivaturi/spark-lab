// @ts-check
// One obvious next step, and a scene you can tap.
//
// Whenever Volt's line has no buttons, Volt points at one thing to try next:
//   - the tool the line talks about ("Feel the bumps" → Feel bumps), or else
//   - the step's own pick, from window.nextTool().
// That tool is highlighted in the toolbar, and a "Next: …" button appears in
// Volt's bubble, so there is always exactly one obvious thing to do.
//
// The drawing works as the controls too: tapTo() makes a patch of the scene
// (the crank, the jumper, the battery…) do the same as a toolbar button. The
// patch for the suggested tool gets a quiet dashed outline.
//
// A step can set:
//   window.toolHints = [[/words/i, "toolId"], …]  words in Volt's line that mean a tool
//   window.nextTool  = () => "toolId" | "@area" | null
//                       ("@area" only outlines a patch the scene already handles, like a switch)

/** @type {HTMLElement | null} the suggested tool, or null */
let nextButton = null;
/** @type {string | null} id of the suggested tool or "@area" */
let nextId = null;

/**
 * The tool with this id, if he can use it right now (shown, enabled, not already on).
 * @param {string | null | undefined} id
 */
function usableTool(id) {
  const button = id && id[0] !== "@" ? $(id) : null;
  if (!button || button.hidden || /** @type {any} */ (button).disabled) return null;
  if (button.classList.contains("on")) return null;
  return button;
}

/**
 * The tool Volt's line talks about: the earliest hint word in the line wins,
 * then any tool whose label appears in the line.
 * @param {string} text
 */
function toolInLine(text) {
  let best = null,
    bestAt = Infinity;
  for (const [words, id] of /** @type {any} */ (window).toolHints || []) {
    const at = text.search(words),
      button = usableTool(id);
    if (at >= 0 && at < bestAt && button) {
      best = button;
      bestAt = at;
    }
  }
  if (best) return best;
  const lower = text.toLowerCase();
  for (const button of document.querySelectorAll("#tools button")) {
    const label = (button.textContent || "").trim().toLowerCase();
    if (label && lower.includes(label) && usableTool(button.id)) return /** @type {HTMLElement} */ (button);
  }
  return null;
}

/**
 * Highlight one tool (or "@area"), or nothing.
 * @param {HTMLElement | null} button
 * @param {string | null} [area]
 */
function suggest(button, area) {
  for (const old of document.querySelectorAll("#tools button.next")) old.classList.remove("next");
  if (button) button.classList.add("next");
  nextButton = button;
  nextId = button ? button.id : area || null;
  outlineTaps();
}

/**
 * Called by say(): when the line has no buttons, add the "Next: …" button.
 * @param {string} text
 * @param {any[] | undefined} buttons
 */
function pointToNextStep(text, buttons) {
  if (busy || (buttons && buttons.length)) return suggest(null);
  const pick = /** @type {any} */ (window).nextTool ? /** @type {any} */ (window).nextTool() : null;
  const button = toolInLine(text) || usableTool(pick);
  suggest(button, !button && pick && pick[0] === "@" ? pick : null);
  if (!button) return;
  const next = document.createElement("button");
  next.className = "go";
  next.textContent = "Next: " + (button.textContent || "").trim();
  next.onclick = () => button.click();
  $("sayb").appendChild(next);
}

// Any tool tap ends the suggestion; Volt's next line makes a new one.
document.addEventListener(
  "click",
  (event) => {
    if (/** @type {HTMLElement} */ (event.target).closest("#tools button")) suggest(null);
  },
  true,
);

// ---- The scene is the controls ----

/** @type {{id: string, x: number, y: number, w: number, h: number, when?: () => boolean, outline?: Element, hit?: Element}[]} */
const TAPS = [];
/** @type {SVGGElement | null} */
let tapLayer = null;

/**
 * Make a patch of the drawing (in the SVG's own units) work like a tool button.
 * With an "@area" id it only gets outlined; the scene handles the tap itself.
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {() => boolean} [when] only while this is true
 */
function tapTo(id, x, y, w, h, when) {
  TAPS.push({ id, x, y, w, h, when });
  drawTaps();
}

/** Keep the tap patches on top of the drawing, even after a step redraws it. */
function drawTaps() {
  if (!TAPS.length) return;
  if (!tapLayer) {
    tapLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
    tapLayer.setAttribute("class", "taps");
  }
  for (const tap of TAPS) {
    if (tap.outline) continue;
    tap.outline = el(
      "rect",
      { x: tap.x, y: tap.y, width: tap.w, height: tap.h, rx: 16, fill: "none", stroke: "var(--acc)", "stroke-width": 2.5, "stroke-dasharray": "8 6", opacity: 0, "pointer-events": "none" },
      tapLayer,
    );
    if (tap.id[0] === "@") continue;
    tap.hit = el("rect", { x: tap.x, y: tap.y, width: tap.w, height: tap.h, fill: "transparent", style: "cursor:pointer" }, tapLayer);
    tap.hit.addEventListener("click", (event) => {
      event.stopPropagation();
      const button = $(tap.id);
      if (button && !button.hidden && !(/** @type {any} */ (button).disabled)) button.click();
    });
  }
  if (sv.lastElementChild !== tapLayer) sv.appendChild(tapLayer);
  outlineTaps();
}

/** Turn patches on or off to match their tools, and outline the suggested one. */
function outlineTaps() {
  for (const tap of TAPS) {
    if (!tap.outline) continue;
    if (tap.id[0] === "@") {
      tap.outline.setAttribute("opacity", nextId === tap.id ? "0.85" : "0");
      continue;
    }
    const button = $(tap.id);
    let ok = !!button && !button.hidden && !(/** @type {any} */ (button).disabled);
    if (ok && tap.when) {
      try {
        ok = tap.when();
      } catch (e) {
        ok = false; // the step hasn't set itself up yet
      }
    }
    if (tap.hit) tap.hit.setAttribute("pointer-events", ok ? "all" : "none");
    tap.outline.setAttribute("opacity", ok && nextId === tap.id ? "0.85" : "0");
  }
}

// Steps clear and redraw the scene; put the patches back on top when they do.
new MutationObserver(() => {
  if (tapLayer && sv.lastElementChild !== tapLayer) drawTaps();
}).observe(sv, { childList: true });

// @ts-check
// Drawing on the stage.
//
// Every step draws its scene into one <svg id="sv">. These helpers keep that short:
// el() makes an SVG element, txt() and inkTxt() write labels, svgPt() turns a tap
// into scene coordinates.

const SVG_NS = "http://www.w3.org/2000/svg";

/** The stage every step draws into. */
const sv = /** @type {SVGSVGElement} */ (/** @type {unknown} */ (document.getElementById("sv")));

/**
 * Layer for short-lived effects (bursts, sound words). A step sets this after building its scene.
 * @type {SVGGElement | undefined}
 */
let fxG;

/**
 * Shorthand for document.getElementById.
 * @param {string} id
 * @returns {any}
 */
const $ = (id) => document.getElementById(id);

/**
 * Make an SVG element with these attributes and add it to `parent` (or the stage).
 * @param {string} name   tag name, such as "circle" or "g"
 * @param {Record<string, string | number>} attrs
 * @param {Element} [parent]
 * @returns {any}
 */
function el(name, attrs, parent) {
  const node = document.createElementNS(SVG_NS, name);
  for (const key in attrs) node.setAttribute(key, String(attrs[key]));
  (parent || sv).appendChild(node);
  return node;
}

/**
 * A plain label, centred on (x, y).
 * @param {number} x
 * @param {number} y
 * @param {string} text
 * @param {Record<string, string | number>} [attrs]  overrides for the defaults
 * @param {Element} [parent]
 * @returns {any}
 */
function txt(x, y, text, attrs, parent) {
  const defaults = {
    x,
    y,
    "font-family": "Inter",
    "font-size": 14,
    fill: "var(--soft)",
    "text-anchor": "middle",
  };
  const node = el("text", Object.assign(defaults, attrs || {}), parent);
  node.textContent = text;
  return node;
}

/**
 * Where a pointer event lands, in the stage's own coordinates.
 * @param {{ clientX: number, clientY: number }} event
 */
function svgPt(event) {
  const point = sv.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(/** @type {DOMMatrix} */ (sv.getScreenCTM()).inverse());
}

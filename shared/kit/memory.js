// @ts-check
// Remembering, on this device only.
//
// His guesses, what he has discovered, and which questions he has already met
// are kept in this browser's localStorage, per step. Nothing is sent anywhere.
// The preview copy (/preview/) keeps its own, so trying new things there
// doesn't touch his progress in the real lab.
//
// Saved shape (keep it compatible, or his progress is lost):
//   localStorage["sparklab.v1"] = {
//     visited: { [step]: time },          // written by shared/lab.js
//     steps: { [step]: { saved, guesses, asides, flags } }
//   }
//
// A step calls keep(() => S, [keys]) once, to say which parts of its state S
// to remember, and restore(S) whenever it builds a fresh S.

const LAB_KEY = /\/preview\//.test(location.pathname) ? "sparklab.preview.v1" : "sparklab.v1";

/** This step's name, taken from its folder, such as "glow". */
const STEP =
  location.pathname
    .split("/")
    .filter((part) => part && !/\.html?$/.test(part))
    .pop() || "step";

function labLoad() {
  try {
    return JSON.parse(/** @type {string} */ (localStorage.getItem(LAB_KEY))) || {};
  } catch (e) {
    return {};
  }
}

/** What was saved for this step last time. @type {any} */
let labSaved = (labLoad().steps || {})[STEP] || {};
/** @type {(() => any) | null} */
let keepGet = null;
/** @type {string[]} */
let keepKeys = [];

/**
 * Say which parts of the step's state to remember.
 * @param {() => any} getState
 * @param {string[]} keys
 */
function keep(getState, keys) {
  keepGet = getState;
  keepKeys = keys;
}

/**
 * Copy remembered parts back into a fresh state object.
 * @param {any} state
 */
function restore(state) {
  const flags = labSaved.flags || {};
  for (const key of keepKeys) {
    if (key in flags) state[key] = JSON.parse(JSON.stringify(flags[key]));
  }
}

function labSave() {
  if (restoring) return;
  try {
    const data = labLoad();
    data.steps = data.steps || {};
    /** @type {any} */
    const stepData = {
      saved: Date.now(),
      guesses: guesses.slice(),
      asides: asides.map((record) => ({ ...record })),
      flags: {},
    };
    const state = keepGet && keepGet();
    if (state) {
      for (const key of keepKeys) if (state[key] !== undefined) stepData.flags[key] = state[key];
    }
    data.steps[STEP] = labSaved = stepData;
    localStorage.setItem(LAB_KEY, JSON.stringify(data));
  } catch (e) {}
}

/** Forget this step only; other steps keep their progress. */
function labForget() {
  labSaved = {};
  try {
    const data = labLoad();
    if (data.steps) delete data.steps[STEP];
    localStorage.setItem(LAB_KEY, JSON.stringify(data));
  } catch (e) {}
}

// Save when he leaves or switches away, in case anything changed since the last save.
addEventListener("pagehide", labSave);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) labSave();
});

// Put back his guesses and asides from last time.
(function labRestore() {
  restoring = true;
  try {
    for (const guess of labSaved.guesses || []) guesses.push(guess);
    showCount();
    for (const record of labSaved.asides || []) {
      const card = addAside(record.id, record.label, record.t);
      if (card && record.read) {
        card.classList.remove("new");
        asides[asides.length - 1].read = true;
      }
    }
  } catch (e) {}
  restoring = false;
})();

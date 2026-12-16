// @ts-check
// His notebook: "My guesses", the "More to discover" asides, and pop-up sheets.
//
// Nothing here is ever marked right or wrong. Guesses are just kept, so he can
// look back at what he thought before he tried it.

/**
 * A guess: [what the question was about, what he picked].
 * @typedef {[string, string]} Guess
 */

/**
 * A "More to discover" aside, as saved.
 * @typedef {{ id: string, label: string, t: string, read: boolean }} Aside
 */

/** @type {Guess[]} newest first */
const guesses = [];

/** @type {Aside[]} in the order they appeared */
const asides = [];
/** @type {Record<string, number>} ids of asides already shown, so each appears once */
const asideShown = {};
/** @type {[string, string][]} [label, text] of each aside, newest first, for "See all" */
const asideList = [];
/** True while saved asides are being put back on load: no saving, no pings. */
let restoring = false;

// Icons on aside cards: an hourglass for history ("Back in 1800…"), a globe for today.
const ASIDE_ICON = {
  past: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  now: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
};

// ---- My guesses ----

/**
 * Write a guess in his notebook.
 * @param {string} about
 * @param {string} picked
 */
function note(about, picked) {
  guesses.unshift([about, picked]);
  showCount();
  labSave();
}

/** Update the "My guesses · N" chip; hidden until there's a first guess. */
function showCount() {
  const chip = $("gchip");
  chip.hidden = !guesses.length;
  chip.querySelector("span").textContent = `My guesses · ${guesses.length}`;
}

function showGuesses() {
  sheet((card) => {
    card.innerHTML = "<small>My guesses</small><ul></ul>";
    const list = /** @type {HTMLElement} */ (card.querySelector("ul"));
    for (const [about, picked] of guesses) {
      const item = document.createElement("li");
      item.innerHTML = "<b></b> · I guessed: <span></span>";
      /** @type {HTMLElement} */ (item.querySelector("b")).textContent = about;
      /** @type {HTMLElement} */ (item.querySelector("span")).textContent = picked;
      list.appendChild(item);
    }
  });
}

$("gchip").onclick = showGuesses;

// ---- Sheets (pop-up cards) ----

/**
 * Open a pop-up card. `build(card)` fills it; buttons go along the bottom.
 * Tapping outside, Escape, or any button closes it.
 * @param {(card: HTMLElement) => void} build
 * @param {VoltButton[]} [buttons]  defaults to one "Got it"
 */
function sheet(build, buttons) {
  closeSheet();
  const backdrop = document.createElement("div");
  backdrop.id = "sheet";
  backdrop.innerHTML = '<div class="card" role="dialog" aria-modal="true"></div>';
  const card = /** @type {HTMLElement} */ (backdrop.firstChild);
  build(card);
  const row = document.createElement("div");
  row.className = "btns";
  card.appendChild(row);
  /** @type {HTMLButtonElement | undefined} */
  let first;
  for (const [label, onTap, isMain] of buttons || [["Got it", null, 1]]) {
    const button = document.createElement("button");
    button.textContent = label;
    if (isMain) button.className = "go";
    button.onclick = () => {
      closeSheet();
      if (onTap) onTap();
    };
    row.appendChild(button);
    if (!first) first = button;
  }
  backdrop.onclick = (event) => {
    if (event.target === backdrop) closeSheet();
  };
  document.body.appendChild(backdrop);
  /** @type {HTMLButtonElement} */ (first).focus();
}

function closeSheet() {
  const open = $("sheet");
  if (open) open.remove();
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSheet();
});

/**
 * Ask before starting the step over.
 * @param {() => void} startOver
 */
function confirmReset(startOver) {
  sheet(
    (card) => {
      card.innerHTML =
        "<small>Start over?</small><p>This clears your guesses and starts the lab fresh.</p>";
    },
    [
      ["Keep going", null, 1],
      ["Start over", startOver],
    ],
  );
}

// ---- More to discover ----

/**
 * Add a "More to discover" card to the side column (once per id), and wave Volt
 * so he notices. Labels starting with "Back" get the history icon.
 * @param {string} id
 * @param {string} label  short heading, such as "Back in 1800"
 * @param {string} text
 * @param {boolean} [open]  open it straight away
 * @returns {HTMLButtonElement | undefined}
 */
function addAside(id, label, text, open) {
  if (asideShown[id]) return;
  asideShown[id] = 1;
  /** @type {Aside} */
  const record = { id, label, t: text, read: false };
  asides.push(record);

  const kind = /^Back/.test(label) ? "past" : "now";
  const card = document.createElement("button");
  card.className = "disc new";
  card.innerHTML = `<span class="ic ${kind}">${ASIDE_ICON[kind]}</span><span class="tx"><b></b><span></span></span><span class="badge">New</span><span class="chev" aria-hidden="true">›</span>`;
  /** @type {HTMLElement} */ (card.querySelector("b")).textContent = label;
  /** @type {HTMLElement} */ (card.querySelector(".tx span")).textContent =
    text.split(" ").slice(0, 6).join(" ") + "…";
  card.setAttribute("aria-label", label + ". Tap to read.");

  const show = () => {
    card.classList.remove("new");
    record.read = true;
    labSave();
    sheet((sheetCard) => {
      sheetCard.innerHTML = "<small></small><p></p>";
      /** @type {HTMLElement} */ (sheetCard.querySelector("small")).textContent = label;
      /** @type {HTMLElement} */ (sheetCard.querySelector("p")).textContent = text;
    });
  };
  card.onclick = show;

  $("disc").hidden = false;
  $("discl").prepend(card);
  asideList.unshift([label, text]);
  const count = asideList.length;
  const seeAll = $("discall");
  seeAll.hidden = count < 3;
  seeAll.textContent = `See all ${count} ›`;

  if (restoring) return card;
  labSave();
  const volt = $("volt").querySelector("svg");
  volt.classList.remove("ping");
  void volt.offsetWidth; // restart the animation
  volt.classList.add("ping");
  if (open) show();
  return card;
}

// "See all": every aside in one sheet, and they all count as read.
$("discall").onclick = () => {
  $("discl")
    .querySelectorAll(".disc")
    .forEach((/** @type {Element} */ card) => card.classList.remove("new"));
  asides.forEach((record) => (record.read = true));
  labSave();
  sheet((card) => {
    card.innerHTML = "<small>More to discover</small>";
    for (const [label, text] of asideList) {
      const entry = document.createElement("p");
      entry.innerHTML =
        '<b style="display:block;font-size:13px;font-weight:600;color:var(--acc)"></b><span></span>';
      /** @type {HTMLElement} */ (entry.querySelector("b")).textContent = label;
      /** @type {HTMLElement} */ (entry.querySelector("span")).textContent = text;
      card.appendChild(entry);
    }
  });
};

/** @type {any[][]} asides waiting for a quiet moment */
let asideQueue = [];
/** @type {any} */
let asideTimer;

/**
 * Add an aside when the moment is quiet: nothing moving and no question open.
 * Several queued asides arrive one at a time, so only one thing grabs his attention.
 * Takes the same arguments as addAside.
 * @param {...any} args
 */
function queueAside(...args) {
  asideQueue.push(args);
  clearTimeout(asideTimer);
  const go = () => {
    const questionOpen = thinkTimer && !$("ask").hidden;
    if (busy || questionOpen || document.body.classList.contains("acting")) {
      asideTimer = setTimeout(go, 400);
      return;
    }
    const next = asideQueue.shift();
    if (next) addAside(.../** @type {[string, string, string, boolean?]} */ (next));
    if (asideQueue.length) asideTimer = setTimeout(go, 1500);
  };
  asideTimer = setTimeout(go, 1800);
}

/** Wipe his guesses and asides for this step (for "Start over"). */
function clearLog() {
  guesses.length = 0;
  asides.length = 0;
  labForget();
  $("gchip").hidden = true;
  $("discl").innerHTML = "";
  $("disc").hidden = true;
  asideList.length = 0;
  $("discall").hidden = true;
  for (const id in asideShown) delete asideShown[id];
  closeSheet();
}

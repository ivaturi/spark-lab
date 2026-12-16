// @ts-check
// Volt, the lab's guide: talking, asking, and waiting for a guess.
//
// Volt's speech bubble holds one line plus a few buttons. When Volt asks a
// question, picture cards appear right under it in the same bubble, so the
// stage stays fully visible: that's what he looks at to answer.

/**
 * A button under Volt's line: [label, onTap, isMainAction].
 * @typedef {any[]} VoltButton
 */

/**
 * A picture card for a guess: [iconName, label]. iconName is a key of ICON.
 * @typedef {string[]} GuessCard
 */

/**
 * A card for think(): [iconName, label, Volt's reply, buttons under the reply (optional)].
 * @typedef {any[]} ThinkCard
 */

/**
 * Picture-card drawings, keyed by name. Each step adds its own with
 * Object.assign(ICON, {...}). Each is SVG content for a 64×44 box.
 * @type {Record<string, string>}
 */
const ICON = {
  unsure:
    '<text x="32" y="32" text-anchor="middle" font-size="28" font-family="Inter" fill="currentColor">?</text>',
};

/** True while something is moving or a question is waiting. Questions and asides wait for it. */
let busy = false;

/** @type {any} Pending later() step; say() cancels it so lines never trip over each other. */
let voltTimer;
/** Counts lines, so an old line's "typing…" timer can tell it's been replaced. */
let lineNumber = 0;
/** @type {any} */
let typingTimer;

/**
 * Volt says a line, with optional buttons under it.
 * A new line shows "typing…" dots for a moment first, like a chat.
 * @param {string} text
 * @param {VoltButton[]} [buttons]
 */
function say(text, buttons) {
  clearTimeout(voltTimer);
  const line = $("sayt");
  const bubble = $("say");
  if (line.textContent !== text) {
    line.textContent = text;
    const thisLine = ++lineNumber;
    clearTimeout(typingTimer);
    bubble.classList.add("typing");
    bubble.classList.remove("in");
    typingTimer = setTimeout(() => {
      if (thisLine !== lineNumber) return;
      bubble.classList.remove("typing");
      void bubble.offsetWidth; // restart the fade-in animation
      bubble.classList.add("in");
    }, 420);
  }
  const row = $("sayb");
  row.innerHTML = "";
  for (const [label, onTap, isMain] of buttons || []) {
    const button = document.createElement("button");
    button.textContent = label;
    if (isMain) button.className = "go";
    button.onclick = /** @type {any} */ (onTap);
    row.appendChild(button);
  }
  pointToNextStep(text, buttons); // see next-step.js
}

/**
 * Run `next` after a pause, unless Volt says something else first.
 * @param {number} ms
 * @param {() => void} next
 */
function later(ms, next) {
  clearTimeout(voltTimer);
  voltTimer = setTimeout(next, ms);
}

/** @type {any} */
let askTimer;

/**
 * Volt asks a question and shows picture cards to tap.
 * The pick is saved to My guesses under `notebookLabel`, then `then(label)` runs.
 * Only the toolbar steps aside while he decides.
 * @param {string} question
 * @param {GuessCard[]} cards
 * @param {string | null | undefined} notebookLabel  how the guess is listed in My guesses
 * @param {(label: string) => void} then
 * @param {string} [hint]  small heading over the cards
 */
function ask(question, cards, notebookLabel, then, hint) {
  busy = true;
  document.body.classList.add("asking");
  say(question);
  $("askq").textContent = hint || "Make a guess first. Any guess is fine.";
  const cardRow = $("askc");
  cardRow.innerHTML = "";
  for (const [icon, label] of cards) {
    const card = document.createElement("button");
    card.innerHTML = `<svg viewBox="0 0 64 44" aria-hidden="true">${ICON[icon] || ICON.unsure}</svg><span></span>`;
    /** @type {HTMLElement} */ (card.querySelector("span")).textContent = label;
    card.onclick = () => {
      if (card.dataset.p) return; // already picked; ignore double taps
      card.dataset.p = "1";
      card.classList.add("picked");
      if (notebookLabel) note(notebookLabel, label);
      // Let the "picked" tick show for a beat before the cards go.
      setTimeout(() => {
        $("ask").hidden = true;
        document.body.classList.remove("asking");
        busy = false;
        then(label);
      }, 260);
    };
    cardRow.appendChild(card);
  }
  // Show the cards once the question has finished "typing".
  clearTimeout(askTimer);
  askTimer = setTimeout(() => {
    if (document.body.classList.contains("asking")) $("ask").hidden = false;
  }, 440);
}

// The cards live inside Volt's bubble, right under the question.
$("say").appendChild($("ask"));

/** @type {any} */
let thinkTimer;

/**
 * An "explain" moment: Volt asks what he thinks is going on.
 * His pick goes in My guesses, never marked right or wrong; Volt replies by
 * pointing to a test. Waits until nothing is moving.
 * @param {string | null | undefined} lead  a sentence before the question, or nothing
 * @param {string} question
 * @param {ThinkCard[]} cards
 * @param {string} notebookLabel
 * @param {(label: string) => void} [after]  runs a few seconds later, once he's read the reply
 */
function think(lead, question, cards, notebookLabel, after) {
  clearTimeout(thinkTimer);
  const go = () => {
    if (busy) {
      thinkTimer = setTimeout(go, 300);
      return;
    }
    ask(
      (lead ? lead + " " : "") + question,
      cards.map((card) => [card[0], card[1]]),
      notebookLabel,
      (label) => {
        const picked = /** @type {ThinkCard} */ (cards.find((card) => card[1] === label));
        say(picked[2], picked[3] || []);
        if (after) setTimeout(() => after(label), 3200);
      },
      "Tap the idea closest to yours. Any idea is a good start.",
    );
  };
  thinkTimer = setTimeout(go, 900);
}

/** Give the cards a little shake, when he taps the stage before guessing. */
function nudge() {
  const cards = $("ask");
  cards.classList.remove("nudge");
  void cards.offsetWidth; // restart the animation
  cards.classList.add("nudge");
}

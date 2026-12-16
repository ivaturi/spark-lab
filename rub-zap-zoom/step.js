// @ts-check
// Step 2 · Rub, zap, zoom
//
// A balloon, a woolly jumper and bits of paper. Rubbing the balloon on the jumper
// makes it pick up paper and stick to the jumper; two rubbed balloons push apart.
// "Zoom way in" shows atoms: the rubbed balloon has extra electrons (marked
// purple, though every electron is really identical) and the jumper is missing
// some. Observe first, name later: the words "atom" and "electron" only come
// when he taps "What are these?".
//
// Sections: the scene · the story so far · moving things · rub · bring it near ·
// two balloons · zoom way in · naming · tools.
{
  // ---- The scene ----
  // Where the balloon rests, and where each bit of paper lies on the floor.
  const BALLOON_HOME = { x: 330, y: 175 },
    PAPER_BITS = [
      [470, 368],
      [488, 370],
      [506, 367],
      [524, 370],
      [542, 368],
      [560, 370],
      [578, 367],
      [496, 362],
      [548, 362],
    ];

  // `state`: how many rubs, which experiment is showing, and which questions he's
  // met. guessed / named are saved on the device.
  let state, rubbedBalloon, secondBalloon, paperBits, scene, zoomLayer;

  /** Draw a balloon with its string; the body is kept on group._body for squash(). @param {Element} parent */
  function drawBalloon(parent) {
    const group = el("g", { filter: "url(#wob)" }, parent);
    el(
      "path",
      {
        d: "M0 66 q-14 22 4 44 q14 20 -2 46",
        fill: "none",
        stroke: INK,
        "stroke-width": 1.8,
        "stroke-linecap": "round",
      },
      group,
    );
    const body = el("g", {}, group);
    group._body = body;
    el("ellipse", { cx: 0, cy: 0, rx: 48, ry: 60, fill: "var(--bal)" }, body);
    const shading = el("g", { "clip-path": "url(#balClip)" }, body);
    el("ellipse", { cx: 26, cy: 18, rx: 46, ry: 58, fill: "url(#tone)", opacity: 0.55 }, shading);
    el(
      "ellipse",
      { cx: 0, cy: 0, rx: 48, ry: 60, fill: "none", stroke: INK, "stroke-width": 3.2 },
      body,
    );
    el(
      "path",
      {
        d: "M-7 59 l7 9 l7 -9z",
        fill: "var(--bal)",
        stroke: INK,
        "stroke-width": 2.4,
        "stroke-linejoin": "round",
      },
      body,
    );
    el(
      "path",
      {
        d: "M-30 -22 q4 -22 22 -30",
        fill: "none",
        stroke: "#fff",
        "stroke-width": 6,
        "stroke-linecap": "round",
      },
      body,
    );
    el("circle", { cx: -33, cy: -6, r: 3.2, fill: "#fff" }, body);
    return group;
  }

  /**
   * @param {any} group
   * @param {number} x
   * @param {number} y
   * @param {number} [rotate]
   */
  function moveBalloon(group, x, y, rotate) {
    group.setAttribute("transform", `translate(${x} ${y}) rotate(${rotate || 0})`);
    group._x = x;
    group._y = y;
  }

  /** Draw the page: floor, jumper, paper bits, both balloons, and the (hidden) zoom view. */
  function build() {
    sv.innerHTML = "";
    sv.insertAdjacentHTML(
      "beforeend",
      '<defs><radialGradient id="balG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f08a6a"/><stop offset=".6" stop-color="#d9583a"/><stop offset="1" stop-color="#a93a22"/></radialGradient><linearGradient id="jumpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4d3b0"/><stop offset="1" stop-color="#cdb88e"/></linearGradient><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="var(--hair)"/></pattern></defs>',
    );
    sketchDefs();
    el("rect", { x: -20, y: -30, width: 680, height: 460, fill: "var(--paper)" });
    el("rect", { x: -20, y: -30, width: 680, height: 460, fill: "url(#ruled)" });
    el("line", { x1: 34, y1: -30, x2: 34, y2: 440, stroke: "var(--margin)", "stroke-width": 1.2 });
    scene = el("g", {});
    const floor = el("g", { filter: "url(#wob)" }, scene);
    el(
      "path",
      {
        d: "M24 377 Q180 373 320 377 T616 376",
        fill: "none",
        stroke: INK,
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      },
      floor,
    );
    for (let x = 40; x < 610; x += 22)
      el(
        "line",
        { x1: x, y1: 381, x2: x - 9, y2: 391, stroke: INK, "stroke-width": 1.1, opacity: 0.45 },
        floor,
      );
    const jumper = el("g", { filter: "url(#wob)" }, scene);
    const JUMPER_SHAPE =
      "M50 120 L110 92 Q150 112 190 92 L250 120 L228 176 L208 166 L208 360 L92 360 L92 166 L72 176 Z";
    el("path", { d: JUMPER_SHAPE, fill: "var(--jump)" }, jumper);
    el(
      "path",
      {
        d: "M92 166 L92 360 L130 360 L120 170 Z M208 166 L208 360 L184 360 L196 170 Z",
        fill: "url(#tone)",
        opacity: 0.5,
      },
      jumper,
    );
    el("path", { d: "M92 330 H208 V360 H92Z", fill: "url(#tone2)", opacity: 0.6 }, jumper);
    for (let y = 138; y < 326; y += 22)
      for (let x = 106; x < 196; x += 14)
        el(
          "path",
          {
            d: `M${x} ${y} l4 5 l4 -5`,
            fill: "none",
            stroke: INK,
            "stroke-width": 1.2,
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            opacity: 0.55,
          },
          jumper,
        );
    el(
      "path",
      { d: JUMPER_SHAPE, fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" },
      jumper,
    );
    el(
      "path",
      { d: "M110 92 Q150 128 190 92", fill: "none", stroke: INK, "stroke-width": 2.4 },
      jumper,
    );
    for (let x = 96; x < 206; x += 8)
      el(
        "line",
        { x1: x, y1: 344, x2: x, y2: 358, stroke: INK, "stroke-width": 1.1, opacity: 0.6 },
        jumper,
      );
    inkTxt(150, 410, "jumper", {}, scene);
    inkTxt(525, 410, "paper bits", {}, scene);
    paperBits = PAPER_BITS.map(([x, y]) => {
      const bit = el(
        "rect",
        {
          x: -6,
          y: -4,
          width: 12,
          height: 8,
          fill: "var(--paper)",
          stroke: INK,
          "stroke-width": 1.6,
          filter: "url(#wob)",
        },
        scene,
      );
      bit._rot = (Math.random() - 0.5) * 40;
      bit.setAttribute("transform", `translate(${x} ${y})`);
      bit._h = [x, y];
      bit._x = x;
      bit._y = y;
      return bit;
    });
    secondBalloon = drawBalloon(scene);
    secondBalloon.setAttribute("opacity", 0);
    moveBalloon(secondBalloon, 560, 170);
    rubbedBalloon = drawBalloon(scene);
    moveBalloon(rubbedBalloon, BALLOON_HOME.x, BALLOON_HOME.y);
    zoomLayer = el("g", { opacity: 0, "pointer-events": "none" });
    fxG = el("g", { "pointer-events": "none" });
    paperBits.forEach((bit) => placeBit(bit, bit._x, bit._y));
  }

  // ---- Moving things ----
  /** Put a paper bit at (x, y); a bit that's been picked up tilts more. */
  function placeBit(bit, x, y) {
    bit.setAttribute(
      "transform",
      `translate(${x} ${y}) rotate(${bit._up ? bit._rot * 2 : bit._rot})`,
    );
    bit._x = x;
    bit._y = y;
  }

  /** Drop any paper and float the balloon back to its resting place. @param {() => void} [then] */
  function goHome(then) {
    dropBits();
    const fromX = rubbedBalloon._x,
      fromY = rubbedBalloon._y;
    tween(
      500,
      (t) => {
        const eased = ease(t);
        moveBalloon(
          rubbedBalloon,
          fromX + (BALLOON_HOME.x - fromX) * eased,
          fromY + (BALLOON_HOME.y - fromY) * eased,
        );
      },
      then,
    );
  }

  /** Paper bits stuck to the balloon fall back to where they were. */
  function dropBits() {
    paperBits.forEach((bit) => {
      if (bit._up) {
        bit._up = 0;
        const fromX = bit._x,
          fromY = bit._y;
        const [homeX, homeY] = bit._h;
        const start = performance.now();
        (function fall(now) {
          const t = Math.min(1, (now - start) / 450);
          placeBit(bit, fromX + (homeX - fromX) * t, fromY + (homeY - fromY) * t * t);
          if (t < 1) requestAnimationFrame(fall);
        })(start);
      }
    });
  }
  keep(() => state, ["guessed", "named"]);

  // ---- One obvious next step ----
  // Words in Volt's lines that mean a tool, and the step's own pick when a line names none.
  /** @type {any} */ (window).toolHints = [
    [/rub/i, "brub"],
    [/near the paper|the paper/i, "bpaper"],
    [/near the jumper/i, "bjumper"],
    [/two balloons/i, "btwo"],
    [/zoom|normal size/i, "bzoom"],
  ];
  /** @type {any} */ (window).nextTool = () => {
    if (state.zoom) return state.named ? "bzoom" : "bwhat";
    if (!state.rubs) return "brub";
    if (!state.paperTries) return "bpaper";
    if (!state.guessed.jumper) return "bjumper";
    if (!state.guessed.two) return "btwo";
    if (!state.named) return "bzoom";
    return null;
  };
  // The jumper and the paper bits in the drawing work like their buttons.
  tapTo("brub", 40, 85, 210, 335, () => !state.zoom);
  tapTo("bpaper", 438, 342, 150, 80, () => !state.zoom);

  /** Where did the balloon's extra electrons come from? Asked once he knows the word. */
  function whereFrom() {
    const moved = Math.min(6, Math.ceil(state.rubs / 2));
    const sum = `Count both sides: ${16 - moved} and ${16 + moved} make 32, the same as before you rubbed.`;
    think(
      null,
      "Where did the balloon's extra electrons come from?",
      [
        ["moved", "from the jumper", `${sum} So they came from the jumper!`],
        ["appear", "rubbing made new ones", `${sum} None were made. They came from the jumper!`],
        ["air", "from the air", `${sum} So they came from the jumper, not the air!`],
        ["unsure", "not sure yet", `${sum} So they came from the jumper!`],
      ],
      "Where did the extra electrons come from?",
    );
  }

  // ---- The story so far ----
  /** Start (or start over): the balloon at rest, nothing rubbed. */
  function reset() {
    state = {
      rubs: 0,
      paperTries: 0,
      lastN: 0,
      two: false,
      zoom: false,
      named: false,
      stuck: false,
      guessed: {},
    };
    restore(state);
    busy = false;
    build();
    $("bwhat").hidden = true;
    $("model").hidden = true;
    $("bzoom").querySelector("span").textContent = "Zoom way in";
    say(
      "Here's a balloon, a woolly jumper and some tiny bits of paper. Let's play detective. Pick something to try from the buttons at the bottom.",
    );
  }

  /** Tidy up whatever the last experiment left (zoom, second balloon, a stuck balloon), then run `then`. @param {() => void} then */
  function getReady(then) {
    if (busy) return;
    if (state.zoom) {
      zoom();
    }
    if (state.two) {
      state.two = false;
      tween(400, (t) => secondBalloon.setAttribute("opacity", 1 - t));
    }
    if (state.stuck || rubbedBalloon._x !== BALLOON_HOME.x || rubbedBalloon._y !== BALLOON_HOME.y) {
      state.stuck = false;
      goHome(then);
    } else then();
  }

  // ---- Rub ----
  /** Rub the balloon on the jumper. Every couple of rubs moves another electron across. */
  function rub() {
    getReady(() => {
      sfx(205, 120, "FWIP!", -12, 34);
      tween(
        900,
        (t) => {
          const k = Math.sin(t * Math.PI);
          moveBalloon(
            rubbedBalloon,
            BALLOON_HOME.x - 100 * k + Math.sin(t * Math.PI * 8) * 8 * k,
            BALLOON_HOME.y + 10 * k,
          );
          squash(rubbedBalloon, Math.sin(t * Math.PI * 8) * 0.07 * k);
        },
        () => {
          squash(rubbedBalloon, 0);
          state.rubs = Math.min(12, state.rubs + 3);
          if (state.rubs === 3) {
            say(
              "Rub, rub, rub. Does the balloon look any different? Hard to tell just by looking.",
            );
            think(
              "Rub, rub, rub. It looks the same.",
              "How could you test whether anything changed?",
              [
                [
                  "paper",
                  "hold it near the paper",
                  "Let's try it!",
                  [["Hold it near the paper", () => nearPaper(), 1]],
                ],
                [
                  "jumper",
                  "hold it near the jumper",
                  "Let's try it!",
                  [["Hold it near the jumper", () => nearJumper(), 1]],
                ],
                [
                  "twob",
                  "try two balloons",
                  "Let's try it!",
                  [["Try two balloons", () => two(), 1]],
                ],
                [
                  "unsure",
                  "not sure yet",
                  "No problem. Here's one idea: tiny bits of paper are light, so they'd show even a small pull.",
                  [["Hold it near the paper", () => nearPaper(), 1]],
                ],
              ],
              "How to test the balloon",
            );
          } else say(`That's ${state.rubs / 3} lots of rubbing. Now test it!`);
        },
      );
    });
  }

  // ---- Bring it near ----
  /** Hold the balloon over the paper. If it's been rubbed, bits jump up and stick. */
  function nearPaper() {
    getReady(() => {
      const start = () => {
        tween(
          700,
          (t) => {
            const e = ease(t);
            moveBalloon(
              rubbedBalloon,
              BALLOON_HOME.x + (525 - BALLOON_HOME.x) * e,
              BALLOON_HOME.y + (268 - BALLOON_HOME.y) * e,
            );
            squash(rubbedBalloon, -0.06 * Math.sin(t * Math.PI));
          },
          () => {
            squash(rubbedBalloon, 0);
            const n = state.rubs ? Math.min(9, 1 + Math.floor(state.rubs / 2)) : 0;
            state.paperTries++;
            paperBits.slice(0, n).forEach((r, i) => {
              r._up = 1;
              const x0 = r._x,
                y0 = r._y,
                tx = 492 + i * 8,
                ty = 334 + (i % 2) * 5;
              const t0 = performance.now() + i * 70;
              (function k(now) {
                const t = Math.max(0, Math.min(1, (now - t0) / 260));
                placeBit(r, x0 + (tx - x0) * t, y0 + (ty - y0) * t);
                if (t < 1) requestAnimationFrame(k);
              })(performance.now());
            });
            if (n) {
              setTimeout(() => {
                sfx(590, 310, n > 5 ? "ZIP ZIP ZIP!" : "ZIP!", 10, 28);
              }, 180);
            } else setTimeout(() => emanata(525, 190), 200);
            setTimeout(() => {
              if (!n)
                say(
                  state.rubs
                    ? "Hmm."
                    : "Nothing happened. Did you expect that? Is there anything you haven't tried yet?",
                );
              else if (state.paperTries === 1 || !state.lastN) {
                say("Whoa! Nothing touched them, and up they jumped.");
                think(
                  "Whoa! Nothing touched them, and up they jumped.",
                  "What do you think pulled them up?",
                  [
                    [
                      "air",
                      "air sucked them up",
                      "Could be! Here's a test: if it's air, would rubbing more change anything? Rub some more, then try the paper again.",
                    ],
                    [
                      "rubbed",
                      "the rubbing changed the balloon",
                      "Ooh. So what changed? It looks the same. Maybe zooming way in could show you.",
                      [["Zoom way in", () => zoom(), 1]],
                    ],
                    [
                      "magnet",
                      "the balloon is a magnet now",
                      "A magnet? Interesting! Do magnets pick up paper at home? Hmm. Try holding it near the jumper too and see what happens.",
                    ],
                    [
                      "unsure",
                      "not sure yet",
                      'That\'s fine. Scientists say "not sure" all the time. Try rubbing more and see if more bits jump.',
                    ],
                  ],
                  "What pulled the paper up?",
                );
                queueAside(
                  "thales",
                  "Back in time · about 2,600 years ago",
                  "A Greek thinker named Thales rubbed amber with fur and watched it pick up bits of straw. The Greek word for amber is elektron. Sound like any word you know?",
                );
                $("bzoom").disabled = false;
              } else
                say(
                  n > state.lastN
                    ? "More jumped up this time! What did you do differently?"
                    : n < state.lastN
                      ? "Fewer this time. Hmm, what changed?"
                      : "About the same as last time. What would change it?",
                );
              state.lastN = n;
            }, 500);
          },
        );
      };
      if (!state.guessed.paper) {
        state.guessed.paper = 1;
        ask(
          "What will happen when you hold the balloon near the paper?",
          [
            ["nothing", "nothing happens"],
            ["jump", "paper jumps up to it"],
            ["push", "paper gets pushed away"],
            ["unsure", "not sure"],
          ],
          "Held it near the paper",
          start,
        );
      } else start();
    });
  }

  /** Bring the balloon back to the jumper. If it's been rubbed, it sticks. */
  function nearJumper() {
    getReady(() => {
      const start = () => {
        tween(
          700,
          (t) => {
            const e = ease(t);
            moveBalloon(
              rubbedBalloon,
              BALLOON_HOME.x + (262 - BALLOON_HOME.x) * e,
              BALLOON_HOME.y + (200 - BALLOON_HOME.y) * e,
            );
          },
          () => {
            if (state.rubs) {
              state.stuck = true;
              sfx(300, 110, "STICK!", -8, 30);
              squash(rubbedBalloon, 0.05);
              setTimeout(() => squash(rubbedBalloon, 0), 160);
              say("It sticks to the jumper, all by itself!");
              think(
                "It sticks to the jumper, all by itself! The very jumper you rubbed it on.",
                "Why do you think it sticks?",
                [
                  [
                    "sticky",
                    "the rubbing made it sticky",
                    "Sticky like glue? Glue would grab anything. Test it: hold the balloon near the paper too.",
                  ],
                  [
                    "rubbed",
                    "the rubbing changed them both",
                    "Both of them? Ooh. The jumper AND the balloon? Zooming way in might show you.",
                    [["Zoom way in", () => zoom(), 1]],
                  ],
                  [
                    "magnet",
                    "it's magnetic",
                    "Hmm, a magnet that works on wool? Interesting idea. What happens with two rubbed balloons?",
                    [["Try two balloons", () => two(), 1]],
                  ],
                  [
                    "unsure",
                    "not sure yet",
                    "Fair enough. Keep collecting clues. What about two rubbed balloons?",
                    [["Try two balloons", () => two(), 1]],
                  ],
                ],
                "Why it sticks",
              );
            } else {
              say("Nothing much. It just drops back. Try something else.");
              setTimeout(() => goHome(), 700);
            }
          },
        );
      };
      if (!state.guessed.jumper) {
        state.guessed.jumper = 1;
        ask(
          "What will the balloon do when you let go of it next to the jumper?",
          [
            ["stick", "stick to the jumper"],
            ["nada", "just fall away"],
            ["unsure", "not sure"],
          ],
          "Held it near the jumper",
          start,
        );
      } else start();
    });
  }

  // ---- Two balloons ----
  /** Two rubbed balloons on strings, side by side: they push apart. */
  function two() {
    getReady(() => {
      const start = () => {
        state.two = true;
        state.rubs = Math.max(state.rubs, 6);
        tween(
          600,
          (t) => {
            const e = ease(t);
            secondBalloon.setAttribute("opacity", e);
            moveBalloon(
              rubbedBalloon,
              BALLOON_HOME.x + (452 - BALLOON_HOME.x) * e,
              BALLOON_HOME.y + (150 - BALLOON_HOME.y) * e,
            );
            moveBalloon(secondBalloon, 560 - (560 - 512) * e, 150);
          },
          () => {
            sfx(482, 60, "?!", 0, 40);
            tween(
              900,
              (t) => {
                const e = ease(t);
                moveBalloon(rubbedBalloon, 452 - 36 * e, 150 + 4 * e, 10 * e);
                moveBalloon(secondBalloon, 512 + 36 * e, 150 + 4 * e, -10 * e);
              },
              () => {
                say("They push each other away!");
                think(
                  "They push each other away! But the paper bits got pulled in. So rubbing can pull, and push.",
                  "What could be going on?",
                  [
                    [
                      "magnet",
                      "like magnets: some push, some pull",
                      "Magnets do push and pull! But are these real magnets? Zoom way in and look for clues.",
                      [["Zoom way in", () => zoom(), 1]],
                    ],
                    [
                      "twob",
                      "balloons that are the same push apart",
                      "Same and same push apart? That's a sharp idea. Zoom way in and compare the balloon and the jumper.",
                      [["Zoom way in", () => zoom(), 1]],
                    ],
                    [
                      "air",
                      "the air between them",
                      "Hmm, could be. But the paper got pulled in, not pushed. Zoom way in for more clues.",
                      [["Zoom way in", () => zoom(), 1]],
                    ],
                    [
                      "unsure",
                      "not sure yet",
                      "That's okay. Zooming way in might give you a clue.",
                      [["Zoom way in", () => zoom(), 1]],
                    ],
                  ],
                  "Why they push apart",
                );
                queueAside(
                  "real",
                  "Real world",
                  "Office printers use this push and pull to make ink powder jump onto paper. And lightning? The same idea, just enormous.",
                );
              },
            );
          },
        );
      };
      if (!state.guessed.two) {
        state.guessed.two = 1;
        ask(
          "You rub both balloons on the jumper and hang them side by side. What will they do?",
          [
            ["together", "pull together"],
            ["apart", "push apart"],
            ["nothing", "nothing"],
            ["unsure", "not sure"],
          ],
          "Hung two rubbed balloons",
          start,
        );
      } else start();
    });
  }

  // ---- Zoom way in ----
  /**
   * One atom: a middle and four electrons round it. `missing` electrons are shown
   * as dashed holes, and `extra` ones (moved there by rubbing) sit outside it.
   */
  function drawAtom(parent, cx, cy, missing, extra, named) {
    const atomGroup = el("g", { filter: "url(#wob)" }, parent);
    el(
      "circle",
      {
        cx,
        cy,
        r: 32,
        fill: "none",
        stroke: INK,
        "stroke-width": 1.3,
        "stroke-dasharray": "5 4",
        opacity: 0.7,
      },
      atomGroup,
    );
    el(
      "circle",
      { cx, cy, r: 12, fill: "var(--bal)", stroke: INK, "stroke-width": 2.4 },
      atomGroup,
    );
    el("circle", { cx: cx + 3, cy: cy + 3, r: 9, fill: "url(#tone)", opacity: 0.5 }, atomGroup);
    inkTxt(
      cx,
      cy + 6,
      "+",
      {
        fill: "#fff",
        "font-size": 18,
        "font-family": "Bangers, Impact, sans-serif",
        stroke: INK,
        "stroke-width": 2,
        "paint-order": "stroke",
      },
      atomGroup,
    );
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i + 0.4,
        x = cx + 32 * Math.cos(angle),
        y = cy + 32 * Math.sin(angle);
      if (i < missing) {
        el(
          "circle",
          {
            cx: x,
            cy: y,
            r: 5.5,
            fill: "var(--paper)",
            stroke: "var(--moved)",
            "stroke-width": 1.8,
            "stroke-dasharray": "2.5 2.5",
          },
          atomGroup,
        );
        holes.push(rotatePoint(x, y));
      } else
        el(
          "circle",
          { cx: x, cy: y, r: 5.5, fill: "var(--e)", stroke: INK, "stroke-width": 1.6 },
          atomGroup,
        );
    }
    for (let i = 0; i < extra; i++) {
      const angle = (Math.PI / 2) * i + 1.2,
        x = cx + 46 * Math.cos(angle),
        y = cy + 46 * Math.sin(angle);
      const movedElectron = el("g", {}, atomGroup);
      el(
        "circle",
        { cx: x, cy: y, r: 5.5, fill: "var(--moved)", stroke: INK, "stroke-width": 1.6 },
        movedElectron,
      );
      for (const side of [-1, 1])
        el(
          "line",
          {
            x1: x + 9 * Math.cos(angle) + side * 3,
            y1: y + 9 * Math.sin(angle),
            x2: x + 16 * Math.cos(angle) + side * 3,
            y2: y + 16 * Math.sin(angle),
            stroke: INK,
            "stroke-width": 1.3,
            "stroke-linecap": "round",
          },
          movedElectron,
        );
      movedElectrons.push([rotatePoint(x, y), movedElectron]);
    }
  }

  // Where the zoom view's holes and moved electrons are, for flyMoved().
  let holes = [],
    movedElectrons = [],
    rotatePoint = (x, y) => [x, y];

  // the dots that moved fly across from the jumper's empty spots, then settle
  function flyMoved() {
    if (!movedElectrons.length) return;
    movedElectrons.forEach(([, g]) => g.setAttribute("opacity", 0));
    const flights = movedElectrons.map(([to], i) => {
      const from = holes[i] || holes[0];
      return [
        from,
        to,
        el("circle", { r: 5.5, fill: "var(--moved)", stroke: INK, "stroke-width": 1.6 }, zoomLayer),
      ];
    });
    sfx(320, 200, "ZIP", -4, 26);
    tween(
      900,
      (t) => {
        const eased = ease(t);
        flights.forEach(([from, to, dot], i) => {
          const progress = Math.min(1, Math.max(0, eased * 1.25 - i * 0.05));
          dot.setAttribute("cx", from[0] + (to[0] - from[0]) * progress);
          dot.setAttribute(
            "cy",
            from[1] + (to[1] - from[1]) * progress - Math.sin(progress * Math.PI) * 40,
          );
        });
      },
      () => {
        flights.forEach(([, , c]) => c.remove());
        movedElectrons.forEach(([, g]) => g.setAttribute("opacity", 1));
      },
    );
  }

  /** The zoom view: the jumper's atoms on the left, the balloon's on the right. */
  function drawZoom() {
    zoomLayer.innerHTML = "";
    holes = [];
    movedElectrons = [];
    const movedCount = Math.min(6, Math.ceil(state.rubs / 2));
    el("rect", { x: -20, y: -30, width: 680, height: 460, fill: "var(--paper)" }, zoomLayer);
    const drawPanel = (panelX, label, isJumper, tilt) => {
      const panel = el("g", { transform: `rotate(${tilt} ${panelX + 135} 190)` }, zoomLayer);
      const tiltRadians = (tilt * Math.PI) / 180,
        pivotX = panelX + 135,
        pivotY = 190;
      rotatePoint = (x, y) => [
        pivotX + (x - pivotX) * Math.cos(tiltRadians) - (y - pivotY) * Math.sin(tiltRadians),
        pivotY + (x - pivotX) * Math.sin(tiltRadians) + (y - pivotY) * Math.cos(tiltRadians),
      ];
      el("rect", { x: panelX, y: 40, width: 270, height: 300, fill: "var(--paper)" }, panel);
      el(
        "rect",
        {
          x: panelX,
          y: 40,
          width: 270,
          height: 300,
          fill: "none",
          stroke: INK,
          "stroke-width": 3.5,
          filter: "url(#wob)",
        },
        panel,
      );
      const caption = el("g", {}, panel);
      el(
        "rect",
        {
          x: panelX - 6,
          y: 22,
          width: 172,
          height: 30,
          fill: "var(--paper)",
          stroke: INK,
          "stroke-width": 2,
          filter: "url(#wob)",
        },
        caption,
      );
      inkTxt(panelX + 80, 43, label, { "font-size": 18 }, caption);
      const ATOM_CENTRES = [
        [panelX + 70, 130],
        [panelX + 200, 130],
        [panelX + 70, 262],
        [panelX + 200, 262],
      ];
      let movedLeft = movedCount;
      ATOM_CENTRES.forEach(([x, y]) => {
        const k = Math.min(2, movedLeft);
        movedLeft -= k;
        drawAtom(panel, x, y, isJumper ? k : 0, isJumper ? 0 : k);
      });
      inkTxt(
        panelX + 135,
        372,
        `${isJumper ? 16 - movedCount : 16 + movedCount} ${state.named ? "electrons" : "blue dots"}`,
        { "font-size": 22 },
        panel,
      );
    };
    drawPanel(28, "Jumper, zoomed in", 1, -1.2);
    drawPanel(342, "Balloon, zoomed in", 0, 1.2);
    if (!state.rubs)
      inkTxt(
        320,
        400,
        state.named
          ? "Nothing rubbed yet: every atom has 4 electrons"
          : "Nothing rubbed yet: 16 blue dots on each side",
        { "font-size": 18 },
        zoomLayer,
      );
    else {
      const k = el("g", {}, zoomLayer);
      el(
        "circle",
        { cx: 150, cy: 398, r: 6, fill: "var(--moved)", stroke: INK, "stroke-width": 1.6 },
        k,
      );
      inkTxt(
        164,
        404,
        `= came from the jumper (really, all ${state.named ? "electrons" : "blue dots"} are alike)`,
        { "font-size": 16, "text-anchor": "start", fill: "var(--soft)" },
        k,
      );
    }
  }

  /** Zoom in or out. */
  function zoom() {
    if (busy) return;
    state.zoom = !state.zoom;
    if (state.zoom) {
      if (state.two) {
        state.two = false;
        secondBalloon.setAttribute("opacity", 0);
      }
      state.stuck = false;
      dropBits();
      moveBalloon(rubbedBalloon, BALLOON_HOME.x, BALLOON_HOME.y);
      drawZoom();
      scene.setAttribute("opacity", 0);
      zoomLayer.setAttribute("opacity", 1);
      flyMoved();
      $("bzoom").querySelector("span").textContent = "Back to normal size";
      $("bwhat").hidden = state.named;
      if (state.rubs)
        think(
          "We've zoomed way, way in, far smaller than anything you could ever see.",
          "Compare the jumper and the balloon. What do you notice?",
          [
            [
              "jlost",
              "the jumper lost some blue dots",
              "It did! Count them: 16 at the start, fewer now.",
              state.named ? [["Where did they go?", () => whereFrom(), 1]] : [["What are these?", () => what(), 1]],
            ],
            [
              "bgain",
              "the balloon got extra blue dots",
              "It did! The balloon has more than it started with.",
              state.named ? [["Where did they come from?", () => whereFrom(), 1]] : [["What are these?", () => what(), 1]],
            ],
            [
              "moved",
              "blue dots moved from jumper to balloon",
              "Ooh, that's a big idea. Count them: both sides still make 32 in all.",
              state.named ? [] : [["What are these?", () => what(), 1]],
            ],
            [
              "same",
              "they look the same",
              "Look again at the counts under each picture. They're not the same after all!",
              state.named ? [] : [["What are these?", () => what(), 1]],
            ],
          ],
          "What changed up close",
        );
      say(
        state.rubs
          ? "We've zoomed way, way in, far smaller than anything you could ever see. Compare the jumper and the balloon."
          : "Zoomed way in, before any rubbing. Remember what this looks like, then rub the balloon and come back.",
      );
    } else {
      scene.setAttribute("opacity", 1);
      zoomLayer.setAttribute("opacity", 0);
      $("bzoom").querySelector("span").textContent = "Zoom way in";
      say("Back to normal size.");
    }
  }

  // point at one whole atom and at one electron, so the names land on the right things
  function nameLabels() {
    const labels = el("g", { opacity: 0, "pointer-events": "none" }, zoomLayer),
      ATOM_LABEL = "#e0562f";
    const [ax, ay] = [98, 130];
    el(
      "circle",
      {
        cx: ax,
        cy: ay,
        r: 48,
        fill: "none",
        stroke: ATOM_LABEL,
        "stroke-width": 3,
        "stroke-dasharray": "7 5",
        filter: "url(#wob)",
      },
      labels,
    );
    inkTxt(ax + 4, ay + 82, "atom", { "font-size": 24, fill: ATOM_LABEL }, labels);
    el(
      "path",
      {
        d: `M${ax + 4} ${ay + 62}l0-12`,
        stroke: ATOM_LABEL,
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      },
      labels,
    );
    const [ex, ey] = [228 + 32 * Math.cos(0.4), 130 + 32 * Math.sin(0.4)];
    el(
      "circle",
      { cx: ex, cy: ey, r: 11, fill: "none", stroke: ATOM_LABEL, "stroke-width": 2.6 },
      labels,
    );
    inkTxt(ex - 14, ey + 58, "electron", { "font-size": 24, fill: ATOM_LABEL }, labels);
    el(
      "path",
      {
        d: `M${ex - 6} ${ey + 38}L${ex - 2} ${ey + 13}`,
        stroke: ATOM_LABEL,
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      },
      labels,
    );
    tween(500, (t) => labels.setAttribute("opacity", t));
  }

  // ---- Naming ----
  /** "What are these?": name atoms and electrons, and show the model box. */
  function what() {
    state.named = true;
    $("bwhat").hidden = true;
    $("model").hidden = false;
    if (state.zoom) {
      drawZoom();
      nameLabels();
    }
    say(
      "Look at the labels. One whole thing, the middle and the blue dots going round it, is an atom. Everything is made of atoms: you, the jumper, the balloon, even the air. The little blue ones are electrons.",
    );
    think(
      "One whole thing, the middle plus the blue dots going round it, is an atom. The little blue ones are electrons.",
      "When you rubbed, what happened to the electrons?",
      [
        [
          "appear",
          "new ones appeared",
          "Let's check! Add up the jumper and the balloon: still 32, same as before you rubbed. None appeared. They moved!",
        ],
        [
          "vanish",
          "some vanished",
          "Let's check! Add up the jumper and the balloon: still 32, same as before you rubbed. None vanished. They moved!",
        ],
        [
          "moved",
          "they moved from the jumper to the balloon",
          "Add them up: still 32 in all. Nothing appeared, nothing vanished. They just moved! Remember that, it's going to matter.",
        ],
        [
          "unsure",
          "not sure yet",
          "Here's a clue: add up the electrons on both sides. Still 32, same as before you rubbed. So they moved!",
        ],
      ],
      "What happened to the electrons",
    );
    queueAside(
      "thomson",
      "Back in time · 1897",
      "J.J. Thomson found the electron in his lab in Cambridge. Nobody had any idea something so tiny was hiding inside every atom. He'd probably be amazed by your balloon.",
    );
  }

  // ---- Tools ----
  $("brub").onclick = rub;
  $("bpaper").onclick = nearPaper;
  $("bjumper").onclick = nearJumper;
  $("btwo").onclick = two;
  $("bzoom").onclick = zoom;
  $("bwhat").onclick = what;
  $("breset").onclick = () =>
    confirmReset(() => {
      clearLog();
      reset();
    });
  reset();
}

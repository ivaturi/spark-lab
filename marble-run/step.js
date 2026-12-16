// @ts-check
// Step 4 · The marble run
//
// A bridge from the ramp to the circuit. Turning the crank lifts marbles to the
// top; they roll round on their own and give up their "go-power" as warmth on
// the bumpy patch. He finds that no marble gets used up (count them: still 12),
// but the go-power he cranked in ends up as warmth. In the next step the battery
// is the crank, electrons are the marbles, and the bulb is the bumps.
//
// Sections: the track · the story so far · drawing the scene · the moving
// picture · energy lens · crank · counting · feel the bumps · the finish.
{
  // Colours (marbles blue, energy gold, warmth red) and the marbles' size and spacing.
  const E = "#3d7fd6",
    GOLD = "#f2b740",
    WARM = "#ef5b3a",
    MARBLES = 12,
    RADIUS = 9,
    SPACING = 21;

  // ---- The track ----
  // the loop: up the lift on the left, gently downhill along the top, down the right, back along the bottom over the bumps
  const CORNERS = [
    [90, 340],
    [90, 60],
    [540, 100],
    [580, 140],
    [580, 290],
    [540, 320],
    [90, 340],
  ];

  // Each segment: [from, to, distance where it starts, length]. LOOP is the whole length.
  /** @type {[number[], number[], number, number][]} */
  const SEGMENTS = [];
  let LOOP = 0;
  for (let i = 0; i < CORNERS.length - 1; i++) {
    const [from, to] = [CORNERS[i], CORNERS[i + 1]],
      length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    SEGMENTS.push([from, to, LOOP, length]);
    LOOP += length;
  }

  // The lift is the first segment. The bumpy patch is a stretch of the bottom run.
  const LIFT_TOP = SEGMENTS[0][3],
    BUMPS = [SEGMENTS[5][2] + 90, SEGMENTS[5][2] + 260],
    BUMPS_MIDDLE = (BUMPS[0] + BUMPS[1]) / 2;
  const wrap = (s) => ((s % LOOP) + LOOP) % LOOP;

  /** The [x, y] point at distance s along the track. @param {number} s */
  function pointAt(s) {
    s = wrap(s);
    for (const [from, to, start, length] of SEGMENTS)
      if (s <= start + length) {
        const along = (s - start) / length;
        return [from[0] + (to[0] - from[0]) * along, from[1] + (to[1] - from[1]) * along];
      }
    return CORNERS[0];
  }

  /**
   * A point `distance` px out to the side of the track at s, on the outside of the
   * loop (or to the right, on the lift). Used for rails, bumps and warmth puffs.
   * @param {number} s
   * @param {number} distance
   */
  function beside(s, distance) {
    const [x, y] = pointAt(s),
      [x2, y2] = pointAt(s + 1);
    let normalX = -(y2 - y),
      normalY = x2 - x;
    const size = Math.hypot(normalX, normalY) || 1;
    normalX /= size;
    normalY /= size;
    if (normalY > 0 || (normalY === 0 && normalX > 0)) {
      normalX = -normalX;
      normalY = -normalY;
    }
    if (wrap(s) < LIFT_TOP) {
      normalX = 1;
      normalY = 0;
    }
    return [x + normalX * distance, y + normalY * distance];
  }

  // ---- The story so far ----
  // `state` is everything about this run; asked / counted / lens… are saved on the
  // device so Volt doesn't ask again. Each marble is { s: position, carry: has a
  // go-power block, g: its drawing, b: its block's drawing }.
  let state,
    marbles = [],
    marbleLayer,
    crankWheel,
    chain,
    heatLayer,
    warmthTag,
    warmthTagTimer,
    lastTime = performance.now(),
    lastDraw = 0,
    stillFor = 0;
  keep(() => state, ["asked", "counted", "lensUnlocked", "lensDone", "finished"]);

  // ---- One obvious next step ----
  /** @type {any} */ (window).toolHints = [
    [/stop cranking|stopping the crank|\bcrank\b(?!ing)/i, "bcrank"],
    [/feel/i, "bfeel"],
    [/energy lens|warmth row/i, "blens"],
  ];
  /** @type {any} */ (window).nextTool = () => {
    if (state.cranking) {
      if (state.warmth && !state.asked.felt) return "bfeel";
      if (state.lensUnlocked && !state.lens) return "blens";
      return null; // let him watch
    }
    if (!state.stopped) return null; // still rolling to a stop
    if (state.lensUnlocked && !state.lens) return "blens";
    return "bcrank";
  };
  // The crank and the bumpy patch in the drawing work like their buttons.
  tapTo("bcrank", 62, 344, 118, 54);
  tapTo("bfeel", 268, 304, 194, 82);

  /** Start (or start over): all marbles waiting at the bottom of the lift. */
  function reset() {
    state = {
      cranking: false,
      crankIn: 0,
      warmth: 0,
      lens: false,
      asked: {},
      counted: false,
      lensUnlocked: false,
      lensDone: false,
      finished: false,
      stopped: true,
    };
    restore(state);
    marbles = [];
    for (let n = 0; n < MARBLES; n++) marbles.push({ s: wrap(-n * SPACING - 1), carry: false });
    build();
    updateLens();
    $("bcrank").classList.remove("on");
    $("blens").disabled = !state.lensUnlocked;
    $("lens").hidden = true;
    $("blens").classList.remove("on");
    say(
      "Here's a marble run. All the marbles are waiting at the bottom. Tap the crank to turn the handle.",
    );
  }

  // ---- Drawing the scene ----
  /** Draw the page, track, lift, bumps, crank and marbles. */
  function build() {
    sv.innerHTML = "";
    sketchDefs();
    el("rect", { x: -20, y: -40, width: 680, height: 460, fill: "var(--paper)" });
    el("rect", { x: -20, y: -40, width: 680, height: 460, fill: "url(#ruled)" });
    el("line", { x1: 34, y1: -40, x2: 34, y2: 420, stroke: "var(--margin)", "stroke-width": 1.2 });
    const trackPath = "M" + CORNERS.map((p) => p.join(" ")).join(" L") + "Z";
    const track = el("g", { filter: "url(#wob)" });
    // the track: two rails
    for (const side of [-RADIUS - 3, RADIUS + 3]) {
      const points = [];
      for (let s = LIFT_TOP; s <= LOOP; s += 6) points.push(beside(s, side));
      el(
        "path",
        {
          d: "M" + points.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L"),
          fill: "none",
          stroke: INK,
          "stroke-width": 2.6,
          "stroke-linejoin": "round",
        },
        track,
      );
    }
    // the lift: a frame with a moving chain
    el(
      "rect",
      {
        x: 70,
        y: 48,
        width: 40,
        height: 300,
        rx: 6,
        fill: "var(--paper)",
        stroke: INK,
        "stroke-width": 2.6,
      },
      track,
    );
    el(
      "rect",
      { x: 70, y: 48, width: 40, height: 300, rx: 6, fill: "url(#tone2)", opacity: 0.3 },
      track,
    );
    chain = el("line", {
      x1: 90,
      y1: 344,
      x2: 90,
      y2: 52,
      stroke: INK,
      "stroke-width": 2,
      "stroke-dasharray": "6 8",
      opacity: 0.55,
    });
    // bumps along the bottom
    const bumpPoints = [];
    for (let s = BUMPS[0]; s <= BUMPS[1]; s += 3) {
      const wiggle = Math.sin(((s - BUMPS[0]) / 170) * Math.PI * 8) * -4;
      bumpPoints.push(beside(s, RADIUS + 3 + Math.max(0, wiggle)));
    }
    el(
      "path",
      {
        d: "M" + bumpPoints.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L"),
        fill: "none",
        stroke: INK,
        "stroke-width": 3.2,
        "stroke-linejoin": "round",
      },
      track,
    );
    const [bumpsX, bumpsY] = pointAt(BUMPS_MIDDLE);
    inkTxt(bumpsX, bumpsY + 46, "bumpy patch", { "font-size": 18, fill: "var(--soft)" });
    // the crank
    crankWheel = el("g", { filter: "url(#wob)", transform: "translate(90 372)" });
    el("circle", { r: 17, fill: "#f3e6c8", stroke: INK, "stroke-width": 2.6 }, crankWheel);
    state.handle = el("g", {}, crankWheel);
    el(
      "line",
      { x1: 0, y1: 0, x2: 0, y2: -26, stroke: INK, "stroke-width": 4, "stroke-linecap": "round" },
      state.handle,
    );
    el(
      "circle",
      { cx: 0, cy: -28, r: 6, fill: "var(--accbg)", stroke: INK, "stroke-width": 2 },
      state.handle,
    );
    inkTxt(130, 384, "crank", { "font-size": 18, fill: "var(--soft)", "text-anchor": "start" });
    inkTxt(90, 30, "lift", { "font-size": 18, fill: "var(--soft)" });
    heatLayer = el("g", {});
    marbleLayer = el("g", {});
    for (const marble of marbles) {
      marble.g = el("g", {}, marbleLayer);
      el("circle", { r: RADIUS, fill: E }, marble.g);
      el("circle", { cx: 2, cy: 2, r: RADIUS - 1, fill: "url(#tone)", opacity: 0.4 }, marble.g);
      el("circle", { r: RADIUS, fill: "none", stroke: INK, "stroke-width": 2 }, marble.g);
      el(
        "path",
        {
          d: "M-4 -3q1-3 4-4",
          fill: "none",
          stroke: "#fff",
          "stroke-width": 2,
          "stroke-linecap": "round",
        },
        marble.g,
      );
      marble.b = el(
        "rect",
        {
          x: -5,
          y: -RADIUS - 13,
          width: 10,
          height: 10,
          fill: GOLD,
          stroke: INK,
          "stroke-width": 1.6,
          opacity: 0,
        },
        marble.g,
      );
    }
    warmthTag = el("g", { opacity: 0 });
    el(
      "rect",
      {
        x: bumpsX - 70,
        y: bumpsY - 90,
        width: 140,
        height: 32,
        rx: 16,
        fill: "var(--card2)",
        stroke: INK,
        "stroke-width": 2,
      },
      warmthTag,
    );
    state.tagT = inkTxt(bumpsX, bumpsY - 68, "", { "font-size": 19 }, warmthTag);
    fxG = el("g", { "pointer-events": "none" });
    draw();
  }

  // ---- The moving picture ----
  /** How fast a marble at s moves: carried up the lift only while cranking, slow over the bumps. @param {number} s */
  function speedAt(s) {
    s = wrap(s);
    if (s < LIFT_TOP) return state.cranking ? 95 : 0;
    if (s >= BUMPS[0] && s <= BUMPS[1]) return 90;
    return 220;
  }

  /**
   * Move every marble on by dt seconds, front marble first, never closer than
   * SPACING to the one ahead. A marble picks up a go-power block at the top of the
   * lift and drops it as warmth in the middle of the bumps. Returns whether anything moved.
   * @param {number} dt
   */
  function step(dt) {
    let moving = false;
    const frontFirst = marbles.slice().sort((a, b) => b.s - a.s);
    for (let pass = 0; pass < 2; pass++)
      for (const marble of frontFirst) {
        const wanted = speedAt(marble.s) * dt;
        if (!wanted) continue;
        let gapAhead = 1e9;
        for (const other of marbles) {
          if (other === marble) continue;
          const gap = wrap(other.s - marble.s);
          if (gap > 0 && gap < gapAhead) gapAhead = gap;
        }
        const move = Math.max(0, Math.min(wanted / 2, gapAhead - SPACING));
        if (move <= 0) continue;
        // a marble at the bottom only enters the lift while the crank turns
        const next = marble.s + move;
        if (!state.cranking && marble.s < LOOP && next >= LOOP && wrap(next) < LIFT_TOP) {
          marble.s = LOOP - 0.01;
          continue;
        }
        const before = wrap(marble.s);
        marble.s = wrap(next);
        moving = true;
        if (before < LIFT_TOP && marble.s >= LIFT_TOP) {
          marble.carry = true;
          state.crankIn++;
          updateLens();
        }
        if (marble.carry && before < BUMPS_MIDDLE && marble.s >= BUMPS_MIDDLE) {
          marble.carry = false;
          state.warmth++;
          warmPuff(marble.s);
          updateLens();
          if (state.warmth === 1 && !state.asked.felt) state.hintDue = 1;
        }
      }
    return moving;
  }

  /** A little wavy line of warmth rising off the bumps. @param {number} s */
  function warmPuff(s) {
    const [x, y] = beside(s, RADIUS + 8),
      puff = el(
        "path",
        {
          d: `M${x} ${y} q5 -7 0 -14 q-5 -7 0 -14`,
          fill: "none",
          stroke: WARM,
          "stroke-width": 2.4,
          "stroke-linecap": "round",
        },
        heatLayer,
      );
    const start = performance.now();
    (function frame(now) {
      const t = Math.min(1, (Math.floor((now - start) / FPS2) * FPS2) / 900);
      puff.setAttribute("transform", `translate(0 ${-t * 14})`);
      puff.setAttribute("opacity", 1 - t);
      if (t < 1) requestAnimationFrame(frame);
      else puff.remove();
    })(start);
  }

  /** Put each marble (and its block, if the lens is on) where it is now. */
  function draw() {
    for (const marble of marbles) {
      const [x, y] = pointAt(marble.s);
      marble.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      marble.b.setAttribute("opacity", state.lens && marble.carry ? 1 : 0);
    }
  }
  let crankAngle = 0;

  /** One animation frame: move every frame, redraw on twelves, notice when all have stopped. */
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const moving = step(dt);
    if (state.cranking) {
      crankAngle += dt * 240;
      chain.setAttribute("stroke-dashoffset", (-crankAngle / 3).toFixed(1));
    }
    if (now - lastDraw >= FPS2) {
      lastDraw = now;
      draw();
      state.handle.setAttribute("transform", `rotate(${Math.round(crankAngle / 30) * 30})`);
    }
    if (state.hintDue && !busy) {
      state.hintDue = 0;
      if (!state.asked.felt) say("They're rolling over the bumpy patch now. Tap Feel bumps.");
    }
    if (!state.cranking && !state.stopped) {
      if (!moving) {
        stillFor += dt;
        if (stillFor > 0.6) allStopped();
      } else stillFor = 0;
    }
    requestAnimationFrame(loop);
  }

  // ---- Energy lens ----
  /** Lens rows: blocks cranked in, blocks riding on marbles, and warmth at the bumps. */
  function updateLens() {
    const riding = marbles.filter((m) => m.carry).length;
    showBlocks("lc", state.crankIn, GOLD);
    showBlocks("lr", riding, GOLD);
    showBlocks("lw", state.warmth, WARM);
    $("ltot").textContent = state.crankIn;
  }

  /**
   * Show `amount` blocks of `colour` in a lens row, at most 20 and then "+N", or "none".
   * @param {string} rowId
   * @param {number} amount
   * @param {string} colour
   */
  function showBlocks(rowId, amount, colour) {
    const row = $(rowId),
      MAX_SHOWN = 20;
    let none = row.querySelector("em");
    const blocks = row.getElementsByTagName("i");
    const shown = Math.min(amount, MAX_SHOWN);
    while (blocks.length > shown) blocks[blocks.length - 1].remove();
    while (blocks.length < shown) {
      const block = document.createElement("i");
      block.style.background = colour;
      row.insertBefore(block, row.querySelector("b"));
    }
    let more = row.querySelector("b");
    if (amount > MAX_SHOWN) {
      if (!more) {
        more = document.createElement("b");
        more.className = "more";
        row.appendChild(more);
      }
      more.textContent = "+" + (amount - MAX_SHOWN);
    } else if (more) more.remove();
    if (!amount && !none) {
      none = document.createElement("em");
      none.textContent = "none";
      row.appendChild(none);
    } else if (amount && none) none.remove();
  }

  // ---- Crank ----
  /** Start or stop cranking. The first time each way, he guesses what will happen. */
  function crank() {
    if (busy) return nudge();
    if (!state.cranking) {
      const start = () => {
        state.cranking = true;
        state.stopped = false;
        $("bcrank").classList.add("on");
        sfx(150, 350, "CRANK!", -8, 26);
        if (!state.asked.feelHint) {
          state.asked.feelHint = 1;
          say("Crank, crank, crank… Watch where the marbles go.");
        } else say("Cranking again.");
      };
      if (!state.asked.p1) {
        state.asked.p1 = 1;
        return ask(
          "What will the marbles do when you turn the crank?",
          [
            ["upround", "go up, then roll round"],
            ["uponly", "just go up"],
            ["nothing", "nothing"],
            ["unsure", "not sure"],
          ],
          "Turned the crank",
          start,
        );
      }
      return start();
    }
    const stop = () => {
      state.cranking = false;
      stillFor = 0;
      $("bcrank").classList.remove("on");
      say("You've stopped cranking. Watch.");
    };
    if (!state.asked.p2) {
      state.asked.p2 = 1;
      return ask(
        "If you stop cranking, what will the marbles do?",
        [
          ["forever", "keep rolling forever"],
          ["stop", "slow down and stop"],
          ["vanish", "disappear"],
          ["unsure", "not sure"],
        ],
        "Stopped cranking",
        stop,
      );
    }
    stop();
  }

  /** Everything has rolled to a stop at the bottom of the lift. */
  function allStopped() {
    state.stopped = true;
    if (!state.counted)
      say("They've all stopped, at the bottom of the lift.", [
        ["Count the marbles", countMarbles, 1],
      ]);
    else say("All stopped again. Feel the bumps, or crank some more.");
  }

  // ---- Counting ----
  /** "How many marbles now?", then "So what did get used up?" */
  function countMarbles() {
    if (busy) return nudge();
    think(
      "Count them.",
      "How many marbles are there now?",
      [
        ["same12", "12, same as before", "There are 12, same as at the start."],
        [
          "fewer",
          "fewer than before",
          "Count once more, one by one. There are 12, same as at the start.",
        ],
        [
          "more",
          "more than before",
          "Count once more, one by one. There are 12, same as at the start.",
        ],
        ["unsure", "not sure", "Count them one by one. There are 12, same as at the start."],
      ],
      "How many marbles?",
      () => {
        state.counted = true;
        think(
          "None of the marbles got used up.",
          "So what did get used up?",
          [
            [
              "marbles",
              "the marbles",
              "Count again: still 12! " +
                lensHint("Try the energy lens and watch what each marble carries."),
              lensButton(),
            ],
            [
              "crankpower",
              "your cranking go-power",
              "Ooh. " + lensHint("Try the energy lens and watch where it goes."),
              lensButton(),
            ],
            [
              "none",
              "nothing",
              "Hmm! Then where did the warmth at the bumps come from? " +
                lensHint("Try the energy lens."),
              lensButton(),
            ],
            [
              "unsure",
              "not sure yet",
              lensHint("Try the energy lens and watch a marble go round."),
              lensButton(),
            ],
          ],
          "What got used up?",
          () => {
            unlockLens();
            if (state.lensDone) finish();
          },
        );
      },
    );
  }

  /** A button under Volt's reply to open the lens, until he's used it. */
  function lensButton() {
    return state.lensDone ? [] : [["Show me the energy lens", () => lensOn(true), 1]];
  }

  /** @param {string} text */
  function lensHint(text) {
    return state.lensDone
      ? "Look at the energy lens: blocks you cranked in, and warmth at the bumps."
      : text;
  }

  function unlockLens() {
    state.lensUnlocked = true;
    $("blens").disabled = false;
  }

  // ---- Feel the bumps ----
  /** Feel the bumpy patch: cool, a bit warm, warm, or really warm. */
  function feel() {
    if (busy) return nudge();
    const warmth = state.warmth;
    state.tagT.textContent =
      warmth === 0 ? "cool" : warmth < 6 ? "a bit warm" : warmth < 15 ? "warm" : "really warm";
    warmthTag.setAttribute("opacity", 1);
    clearTimeout(warmthTagTimer);
    warmthTagTimer = setTimeout(() => warmthTag.setAttribute("opacity", 0), 3500);
    if (!warmth) return say("Still cool. Crank for a while first.");
    if (!state.asked.felt) {
      state.asked.felt = 1;
      queueAside(
        "coaster",
        "Real world",
        "Roller coasters do this! A chain lift hauls the cars up the first hill. After that they just roll, and at the end the brakes turn what's left into warmth.",
      );
      return think(
        "The bumps are getting warm!",
        "Where's that warmth coming from?",
        [
          [
            "rub",
            "marbles rubbing on the bumps",
            "Try this: stop cranking, wait, then feel again to see if it keeps getting warmer.",
          ],
          [
            "crank",
            "your cranking",
            "Hmm! Stop cranking, wait, then feel again to see if it keeps getting warmer.",
          ],
          ["air", "the air", "Try stopping the crank, wait, then feel again."],
          ["unsure", "not sure yet", "Try stopping the crank, wait, then feel again."],
        ],
        "Where does the warmth at the bumps come from?",
        () => {
          if (!state.lensUnlocked) {
            unlockLens();
            say("Want to see the go-power? Here's the energy lens from the ramp.", lensButton());
          }
        },
      );
    }
    say(
      state.cranking
        ? `${state.tagT.textContent[0].toUpperCase() + state.tagT.textContent.slice(1)}. Still cranking, still warming.`
        : `${state.tagT.textContent[0].toUpperCase() + state.tagT.textContent.slice(1)}. Not getting any warmer now you've stopped.`,
    );
  }

  /**
   * Open or close the energy lens (flip it, with no argument). The first time, Volt
   * waits until a marble carrying a block is on its way and asks him to follow it.
   * @param {boolean} [show]
   */
  function lensOn(show) {
    if (!state.lensUnlocked) return;
    state.lens = show === undefined ? !state.lens : show;
    $("lens").hidden = !state.lens;
    $("blens").classList.toggle("on", state.lens);
    draw();
    updateLens();
    if (state.lens && !state.lensDone) {
      say(
        state.cranking
          ? "Each marble picks up a go-power block at the top of the lift. Watch one go round."
          : "Each marble picks up a go-power block at the top of the lift. Crank, and watch one go round.",
      );
      const askWhenOneIsRiding = () => {
        if (
          busy ||
          !state.cranking ||
          !marbles.some((m) => m.carry && wrap(m.s) < BUMPS_MIDDLE - 120)
        )
          return setTimeout(askWhenOneIsRiding, 800);
        if (state.lensDone) return;
        state.lensDone = true;
        think(
          "Follow one marble.",
          "What happens to its yellow block?",
          [
            [
              "drop",
              "it drops it at the bumps",
              "Keep watching. Then compare: blocks you cranked in, and warmth at the bumps plus the ones still riding.",
            ],
            ["keep", "it keeps it forever", "Watch one closely as it rolls over the bumpy patch."],
            [
              "vanish",
              "it just vanishes",
              "Watch the warmth row on the energy lens as a marble crosses the bumps.",
            ],
            ["unsure", "not sure yet", "Watch one closely as it rolls over the bumpy patch."],
          ],
          "What happens to the block?",
          () => {
            if (state.counted) finish();
            else
              later(3500, () => {
                if (!busy && state.cranking) say("Now try this: stop cranking and watch.");
              });
          },
        );
      };
      setTimeout(askWhenOneIsRiding, 5000);
    }
  }

  // ---- The finish ----
  /** Wrap up with a history aside and a button to the next step. */
  function finish() {
    if (state.finished) return;
    queueAside(
      "wheel",
      "Back in time · about 2,000 years ago",
      "People built water wheels by rivers. Water from high up flows down and turns the wheel, and the wheel grinds grain. Go-power stored up high, carried by something that moves, used somewhere else.",
    );
    const sayNext = () => {
      if (busy) return setTimeout(sayNext, 600);
      state.finished = true;
      say(
        "Hold on to this picture: a lift, things going round and never used up, and warmth where they rub. The next step looks a lot like it.",
        [
          [
            "Next step",
            () => {
              location.href = "../glow/";
            },
            1,
          ],
        ],
      );
    };
    setTimeout(sayNext, 4000);
  }

  // toolbar and header buttons
  $("bcrank").onclick = crank;
  $("bfeel").onclick = feel;
  $("blens").onclick = () => lensOn();
  $("breset").onclick = () =>
    confirmReset(() => {
      clearLog();
      reset();
    });
  reset();
  requestAnimationFrame(loop);
}

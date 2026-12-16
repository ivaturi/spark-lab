// @ts-check
// Step 3 · What's moving?
//
// A battery, a bulb and a loop of wire with a gap. With x-ray on he sees dots
// (later named electrons) all through the wire, and finds out by experiment
// that the whole loop moves at once, that a cut anywhere stops it all, that
// flipping the battery reverses it, and that some materials let the dots
// through and some don't. Counters at the bulb show as many go in as come out.
//
// Sections: the loop · the story so far · drawing the scene · the moving
// picture · counting · the marble idea · x-ray · closing, cutting, flipping and
// swapping · taps on the wire · tools.
{
  // ---- The loop ----
  // The wire is a rectangle from (X0, Y0) to (X1, Y1). A position along it is a
  // distance in px, counted clockwise from the bottom-left corner, LOOP long in all.
  // Dots sit every DOT_GAP px. The battery, bulb and swap spot cover the IN_ ranges.
  const X0 = 70,
    X1 = 570,
    Y0 = 80,
    Y1 = 320,
    LOOP = 1480,
    DOT_GAP = 14;
  const IN_BATTERY = [1170, 1290],
    IN_BULB = [462, 518],
    IN_SWAP_SPOT = [80, 160];

  // Colours: electrons blue, bulb yellow.
  const E = "#3d7fd6",
    Y = "#f6c945";

  // What can go in the swap spot. n: its name; k: how well it lets the dots
  // through (1 freely, 0 not at all); c: whether it conducts (not used yet).
  const MATERIALS = {
    wire: { n: "wire", k: 1, c: 1 },
    coin: { n: "coin", k: 1, c: 1 },
    pencil: { n: "pencil lead", k: 0.4, c: 1 },
    eraser: { n: "eraser", k: 0, c: 0 },
  };

  // ---- The story so far ----
  // `state` is everything about this run: the gaps in the wire, which way the
  // battery faces (dir), what's in the swap spot (mat), and which questions he's
  // met. named / cutDone / seenX / flowSeen / asked are saved on the device.
  let state, countTimer;
  keep(() => state, ["named", "cutDone", "seenX", "flowSeen", "asked"]);

  // ---- One obvious next step ----
  /** @type {any} */ (window).toolHints = [
    [/x-ray/i, "bx"],
    [/cut/i, "bc"],
    [/flip/i, "bf"],
    [/swap|eraser|coin|pencil lead|pieces/i, "bm"],
  ];
  /** @type {any} */ (window).nextTool = () => {
    if (state.gaps.length) return null; // Volt asks him to tap the gap
    if (!state.seenX) return "bx";
    if (!state.named) return "bn";
    if (!state.cutDone) return "bc";
    if (!state.asked.flip) return "bf";
    if (!state.asked.eraser) return "bm";
    return null;
  };
  // The battery flips, and the swap spot swaps, when tapped in the drawing.
  tapTo("bf", 244, 288, 142, 100);
  tapTo("bm", 38, 158, 128, 100);

  /** Start (or start over): one gap in the wire, x-ray off. */
  function reset() {
    clearTimeout(countTimer);
    state = {
      named: false,
      gaps: [860],
      dir: -1,
      mat: "wire",
      xray: false,
      off: 0,
      count: 0,
      cutDone: false,
      seenX: false,
      flowSeen: false,
      flipSeen: false,
      asked: {},
    };
    restore(state);
    busy = false;
    document.body.classList.remove("asking");
    $("model").hidden = true;
    $("ask").hidden = true;
    $("bx").classList.remove("on");
    $("bn").hidden = !state.seenX || state.named;
    say("Here's a battery, a bulb and some wire, with a gap in it. Tap the gap to close it.");
    build();
  }
  const wrap = (s) => ((s % LOOP) + LOOP) % LOOP;

  /** The [x, y] point at distance s along the loop. @param {number} s */
  function pointAt(s) {
    s = wrap(s);
    if (s < 240) return [X0, Y1 - s];
    if (s < 740) return [X0 + (s - 240), Y0];
    if (s < 980) return [X1, Y0 + (s - 740)];
    return [X1 - (s - 980), Y1];
  }

  /**
   * The position on the wire closest to a tapped point, and how far away it is.
   * @param {number[]} point  [x, y]
   */
  function nearestPoint(point) {
    let bestPos = 0,
      bestDistance = 1e9;
    for (let pos = 0; pos < LOOP; pos += 2) {
      const [x, y] = pointAt(pos),
        distance = Math.hypot(x - point[0], y - point[1]);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestPos = pos;
      }
    }
    return [bestPos, bestDistance];
  }

  /** @param {number} s @param {number[]} range */
  const inRange = (s, range) => s >= range[0] && s <= range[1];

  /** Is s within a gap (cut) in the wire? @param {number} s */
  const inGap = (s) => state.gaps.some((gap) => Math.abs(wrap(s - gap + LOOP / 2) - LOOP / 2) < 16);

  /** How strongly the dots flow: 0 with any gap, otherwise how well the swap-spot piece conducts. */
  const current = () => (state.gaps.length ? 0 : MATERIALS[state.mat].k);
  let dots = [],
    trails = [],
    bulbFill,
    rays,
    cIn,
    cOut,
    arrows;

  // ---- Drawing the scene ----
  /** Draw the page, wire, gaps, dots, battery, bulb, counters and flow arrows. Redrawn after every change. */
  function build() {
    sv.innerHTML = "";
    sketchDefs();
    el("rect", { x: -20, y: -30, width: 680, height: 460, fill: "var(--paper)" });
    el("rect", { x: -20, y: -30, width: 680, height: 460, fill: "url(#ruled)" });
    el("line", { x1: 34, y1: -30, x2: 34, y2: 430, stroke: "var(--margin)", "stroke-width": 1.2 });
    const path = `M${X0} ${Y1} V${Y0} H${X1} V${Y1} Z`;
    const wire = el("g", { filter: "url(#wob)" });
    el(
      "path",
      { d: path, fill: "none", stroke: INK, "stroke-width": 15, "stroke-linejoin": "round" },
      wire,
    );
    el(
      "path",
      {
        d: path,
        fill: "none",
        stroke: "var(--paper)",
        "stroke-width": 10,
        "stroke-linejoin": "round",
      },
      wire,
    );
    el(
      "path",
      {
        d: path,
        fill: "none",
        stroke: "var(--copper)",
        "stroke-width": 3,
        "stroke-linejoin": "round",
        opacity: 0.6,
      },
      wire,
    );
    // the swap spot
    const [spotX, spotBottom] = pointAt(IN_SWAP_SPOT[0]),
      [, spotTop] = pointAt(IN_SWAP_SPOT[1]);
    const piece = el("g", { filter: "url(#wob)" });
    if (state.mat === "coin")
      for (let i = 0; i < 3; i++) {
        el(
          "circle",
          {
            cx: spotX,
            cy: spotTop + 14 + i * 26,
            r: 14,
            fill: "#e2c26b",
            stroke: INK,
            "stroke-width": 2.4,
          },
          piece,
        );
        el(
          "circle",
          {
            cx: spotX,
            cy: spotTop + 14 + i * 26,
            r: 8,
            fill: "none",
            stroke: INK,
            "stroke-width": 1.2,
            opacity: 0.5,
          },
          piece,
        );
      }
    if (state.mat === "pencil") {
      el(
        "rect",
        {
          x: spotX - 8,
          y: spotTop,
          width: 16,
          height: spotBottom - spotTop,
          fill: "#f2c94c",
          stroke: INK,
          "stroke-width": 2.4,
        },
        piece,
      );
      el(
        "rect",
        {
          x: spotX - 8,
          y: spotTop,
          width: 16,
          height: spotBottom - spotTop,
          fill: "url(#tone2)",
          opacity: 0.35,
        },
        piece,
      );
      el(
        "line",
        { x1: spotX, y1: spotTop, x2: spotX, y2: spotBottom, stroke: "#444", "stroke-width": 4 },
        piece,
      );
    }
    if (state.mat === "eraser") {
      el(
        "rect",
        {
          x: spotX - 18,
          y: spotTop,
          width: 36,
          height: spotBottom - spotTop,
          rx: 6,
          fill: "#f2a6b8",
          stroke: INK,
          "stroke-width": 2.4,
        },
        piece,
      );
      el(
        "rect",
        {
          x: spotX - 18,
          y: spotTop + 40,
          width: 36,
          height: spotBottom - spotTop - 40,
          fill: "url(#tone)",
          opacity: 0.3,
        },
        piece,
      );
    }
    if (state.mat === "wire") {
      el(
        "rect",
        {
          x: spotX - 22,
          y: spotTop - 4,
          width: 44,
          height: spotBottom - spotTop + 8,
          rx: 10,
          fill: "none",
          stroke: INK,
          "stroke-width": 1.6,
          "stroke-dasharray": "4 5",
          opacity: 0.6,
        },
        piece,
      );
      inkTxt(spotX + 56, (spotBottom + spotTop) / 2 + 6, "swap spot", {
        "font-size": 18,
        fill: "var(--soft)",
      });
    } else
      inkTxt(spotX + 30, (spotBottom + spotTop) / 2 + 6, MATERIALS[state.mat].n, {
        "font-size": 19,
        "text-anchor": "start",
      });
    // gaps: two ends, and a dashed ring to tap
    for (const gap of state.gaps) {
      const [x, y] = pointAt(gap),
        upright = x === X0 || x === X1;
      el("rect", {
        x: upright ? x - 16 : x - 13,
        y: upright ? y - 13 : y - 16,
        width: upright ? 32 : 26,
        height: upright ? 26 : 32,
        fill: "var(--paper)",
      });
      for (const side of [-1, 1])
        el("circle", {
          cx: upright ? x : x + side * 13,
          cy: upright ? y + side * 13 : y,
          r: 6,
          fill: "var(--copper)",
          stroke: INK,
          "stroke-width": 2,
        });
      el("circle", {
        cx: x,
        cy: y,
        r: 26,
        fill: "none",
        stroke: "var(--acc)",
        "stroke-width": 2,
        "stroke-dasharray": "5 5",
      });
    }
    // dots, with little speed lines behind every third one
    const dotLayer = el("g", {});
    dots = [];
    trails = [];
    for (let i = 0; i < LOOP / DOT_GAP; i++) {
      if (i % 3 === 0)
        trails.push([
          i,
          el(
            "line",
            { stroke: INK, "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0 },
            dotLayer,
          ),
        ]);
      dots.push(el("circle", { r: 4.8, fill: E, stroke: INK, "stroke-width": 1.4 }, dotLayer));
    }
    // battery
    const [batteryLeft] = pointAt(IN_BATTERY[1]),
      [batteryRight] = pointAt(IN_BATTERY[0]),
      batteryWidth = batteryRight - batteryLeft,
      plusEnd = state.dir < 0 ? "L" : "R";
    const battery = el("g", { filter: "url(#wob)" });
    el(
      "rect",
      { x: batteryLeft, y: Y1 - 28, width: batteryWidth, height: 56, rx: 12, fill: "#f3e6c8" },
      battery,
    );
    el(
      "rect",
      {
        x: batteryLeft,
        y: Y1 + 4,
        width: batteryWidth,
        height: 24,
        fill: "url(#tone)",
        opacity: 0.35,
      },
      battery,
    );
    const plusCapX = plusEnd === "R" ? batteryRight - 26 : batteryLeft;
    el("rect", { x: plusCapX, y: Y1 - 28, width: 26, height: 56, fill: "var(--copper)" }, battery);
    el(
      "rect",
      {
        x: batteryLeft,
        y: Y1 - 28,
        width: batteryWidth,
        height: 56,
        rx: 12,
        fill: "none",
        stroke: INK,
        "stroke-width": 2.8,
      },
      battery,
    );
    el(
      "line",
      {
        x1: plusEnd === "R" ? batteryRight - 26 : batteryLeft + 26,
        y1: Y1 - 28,
        x2: plusEnd === "R" ? batteryRight - 26 : batteryLeft + 26,
        y2: Y1 + 28,
        stroke: INK,
        "stroke-width": 2.2,
      },
      battery,
    );
    el(
      "rect",
      {
        x: plusEnd === "R" ? batteryRight : batteryLeft - 8,
        y: Y1 - 9,
        width: 8,
        height: 18,
        rx: 2,
        fill: "var(--copper)",
        stroke: INK,
        "stroke-width": 2,
      },
      battery,
    );
    inkTxt(plusEnd === "R" ? batteryRight - 13 : batteryLeft + 13, Y1 + 8, "+", {
      "font-size": 24,
    });
    inkTxt(plusEnd === "R" ? batteryLeft + 16 : batteryRight - 16, Y1 + 7, "−", {
      "font-size": 24,
    });
    inkTxt((batteryLeft + batteryRight) / 2, Y1 + 58, "battery", {
      "font-size": 18,
      fill: "var(--soft)",
    });
    // bulb
    const [bulbX] = pointAt(490);
    rays = el("g", { opacity: 0 });
    for (let i = 0; i < 14; i++) {
      const angle = -Math.PI + (i / 13) * Math.PI,
        inner = 44 + (i % 2) * 6,
        outer = inner + 16 + (i % 3) * 6;
      el(
        "line",
        {
          x1: bulbX + Math.cos(angle) * inner,
          y1: Y0 - 50 + Math.sin(angle) * inner,
          x2: bulbX + Math.cos(angle) * outer,
          y2: Y0 - 50 + Math.sin(angle) * outer,
          stroke: INK,
          "stroke-width": 2.2,
          "stroke-linecap": "round",
        },
        rays,
      );
    }
    const bulb = el("g", { filter: "url(#wob)" });
    el(
      "rect",
      {
        x: bulbX - 13,
        y: Y0 - 12,
        width: 26,
        height: 24,
        rx: 3,
        fill: "#cfd3d6",
        stroke: INK,
        "stroke-width": 2.2,
      },
      bulb,
    );
    for (const dy of [-4, 4])
      el(
        "line",
        {
          x1: bulbX - 12,
          y1: Y0 + dy,
          x2: bulbX + 12,
          y2: Y0 + dy,
          stroke: INK,
          "stroke-width": 1.4,
        },
        bulb,
      );
    const bulbShape = `M${bulbX - 10} ${Y0 - 12} C${bulbX - 14} ${Y0 - 24} ${bulbX - 30} ${Y0 - 34} ${bulbX - 30} ${Y0 - 56} A30 30 0 0 1 ${bulbX + 30} ${Y0 - 56} C${bulbX + 30} ${Y0 - 34} ${bulbX + 14} ${Y0 - 24} ${bulbX + 10} ${Y0 - 12} Z`;
    bulbFill = el("path", { d: bulbShape, fill: "var(--card2)" }, bulb);
    el(
      "path",
      {
        d: `M${bulbX - 6} ${Y0 - 12} L${bulbX - 6} ${Y0 - 44} q3 -8 6 0 q3 8 6 0 L${bulbX + 6} ${Y0 - 12}`,
        fill: "none",
        stroke: INK,
        "stroke-width": 1.8,
        "stroke-linejoin": "round",
      },
      bulb,
    );
    el("path", { d: bulbShape, fill: "none", stroke: INK, "stroke-width": 2.6 }, bulb);
    el(
      "path",
      {
        d: `M${bulbX - 18} ${Y0 - 62} q2 -10 10 -14`,
        fill: "none",
        stroke: "#fff",
        "stroke-width": 3,
        "stroke-linecap": "round",
      },
      bulb,
    );
    inkTxt(bulbX, Y0 + 36, "bulb", { "font-size": 18, fill: "var(--soft)" });
    // counters
    const counters = el("g", {});
    cIn = makeCounter(counters, state.dir < 0 ? bulbX + 100 : bulbX - 100, "in");
    cOut = makeCounter(counters, state.dir < 0 ? bulbX - 100 : bulbX + 100, "out");
    arrows = el("g", {
      stroke: "var(--acc)",
      "stroke-width": 2.6,
      fill: "none",
      opacity: 0,
      "stroke-linecap": "round",
      filter: "url(#wob)",
    });
    sv.querySelector("defs").insertAdjacentHTML(
      "beforeend",
      '<marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker>',
    );
    const arrowPaths =
      state.dir < 0
        ? [
            `M${X1 + 36} 280 V130`,
            `M470 ${Y0 - 40} H385`,
            `M245 ${Y0 - 40} H150`,
            `M${X0 - 36} 130 V270`,
          ]
        : [
            `M${X1 + 36} 130 V280`,
            `M385 ${Y0 - 40} H470`,
            `M150 ${Y0 - 40} H245`,
            `M${X0 - 36} 270 V130`,
          ];
    for (const d of arrowPaths) el("path", { d, "marker-end": "url(#ah)" }, arrows);
    const wireTarget = el("path", {
      d: path,
      fill: "none",
      stroke: "transparent",
      "stroke-width": 48,
      "pointer-events": "stroke",
      style: "cursor:pointer",
    });
    wireTarget.addEventListener("click", tap);
    fxG = el("g", { "pointer-events": "none" });
    draw();
  }

  /**
   * A counter badge by the bulb ("in" or "out"), hidden until x-ray and a lit bulb.
   * @param {Element} parent
   * @param {number} x
   * @param {string} label
   */
  function makeCounter(parent, x, label) {
    const badge = el(
      "rect",
      {
        x: x - 46,
        y: Y0 + 22,
        width: 92,
        height: 32,
        rx: 16,
        fill: "var(--card2)",
        stroke: INK,
        "stroke-width": 2,
        opacity: 0,
      },
      parent,
    );
    const text = inkTxt(x, Y0 + 45, "", { "font-size": 19, fill: E, opacity: 0 }, parent);
    text.dataset.l = label;
    return [badge, text];
  }

  // ---- The moving picture ----
  let lastTime = performance.now(),
    lastDraw = 0,
    tick = 0;

  /** Put every dot, trail, the bulb's glow and the counters where they are now. */
  function draw() {
    const flow = current(),
      flowing = flow > 0 && !state.eraserStuck;
    for (let i = 0; i < dots.length; i++) {
      const pos = wrap(i * DOT_GAP + state.off);
      const dot = dots[i];
      const inSlot = inRange(pos, IN_SWAP_SPOT);
      const hide = !state.xray || inGap(pos) || inRange(pos, IN_BATTERY);
      if (hide) {
        dot.setAttribute("opacity", 0);
        continue;
      }
      const jiggleX = Math.sin(tick * 3 + i * 1.7) * 1.1,
        jiggleY = Math.cos(tick * 2.6 + i * 2.3) * 1.1;
      const [x, y] = pointAt(pos);
      dot.setAttribute("cx", x + jiggleX);
      dot.setAttribute("cy", y + jiggleY);
      dot.setAttribute("opacity", 1);
      dot.setAttribute("fill", inSlot && state.mat === "eraser" ? "#9a8f86" : E);
    }
    for (const [i, trail] of trails) {
      const pos = wrap(i * DOT_GAP + state.off);
      if (
        !state.xray ||
        !flowing ||
        inGap(pos) ||
        inRange(pos, IN_BATTERY) ||
        inRange(pos, IN_SWAP_SPOT)
      ) {
        trail.setAttribute("opacity", 0);
        continue;
      }
      const [x, y] = pointAt(pos),
        [x2, y2] = pointAt(pos - state.dir * 12);
      trail.setAttribute("x1", x + (x2 - x) * 0.55);
      trail.setAttribute("y1", y + (y2 - y) * 0.55);
      trail.setAttribute("x2", x2);
      trail.setAttribute("y2", y2);
      trail.setAttribute("opacity", 0.7);
    }
    const lit = flow > 0;
    bulbFill.setAttribute("fill", lit ? (flow < 1 ? "#fbe9a8" : Y) : "var(--card2)");
    rays.setAttribute("opacity", lit ? (flow < 1 ? 0.35 : 1) : 0);
    const show = lit && state.xray ? 1 : 0;
    arrows.setAttribute("opacity", show * 0.9);
    for (const counter of [cIn, cOut]) {
      counter[0].setAttribute("opacity", show);
      counter[1].setAttribute("opacity", show);
      counter[1].textContent = counter[1].dataset.l + ": " + state.count;
    }
  }

  // drawn on twos, like a cartoon
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    tick += dt;
    const flow = current();
    if (flow > 0 && !state.eraserStuck) {
      const move = 34 * flow * state.dir * dt;
      state.off += move;
      state.travel = (state.travel || 0) + Math.abs(move);
      state.count = Math.floor(state.travel / DOT_GAP);
    }
    if (now - lastDraw >= FPS2) {
      lastDraw = now;
      draw();
    }
    requestAnimationFrame(loop);
  }

  // ---- Counting ----
  function resetCount() {
    state.travel = 0;
    state.count = 0;
  }

  /** "dots" until he's been told their name, then "electrons". */
  const dotsName = () => (state.named ? "electrons" : "dots");

  /** A while after the dots start flowing under x-ray, ask him to count in and out of the bulb. */
  function countLater() {
    clearTimeout(countTimer);
    countTimer = setTimeout(() => {
      if (!current() || !state.xray || state.asked.count) return;
      if (busy) return countLater();
      state.asked.count = 1;
      say(
        `Count the ${dotsName()} going into the bulb and the ones coming out. Watch the counters too.`,
        [["I counted!", counted, 1]],
      );
    }, 9000);
  }

  function counted() {
    think(
      "Nice counting.",
      "What did you notice?",
      [
        [
          "sameN",
          "same number in and out",
          "Hmm! Keep watching a bit longer. Then try cutting the wire and see what the counters do.",
        ],
        [
          "moreIn",
          "more go in than come out",
          "Watch the counters a bit longer and see if that stays true. Then try the pencil lead.",
        ],
        [
          "moreOut",
          "more come out than go in",
          "Watch the counters a bit longer and see if that stays true.",
        ],
        ["unsure", "not sure yet", "Take your time. Watch the two counters side by side."],
      ],
      "Counting in and out of the bulb",
    );
  }

  // ---- The marble idea ----
  // Once he's explored, Volt offers a model (a tube full of marbles) as one idea
  // to test, not as the answer.
  function modelText() {
    $("modelp").textContent =
      (state.named
        ? "The dots stand for electrons, which are far too tiny to see."
        : "The dots stand for something real that's far too tiny to see.") +
      " In real wires they creep along slowly, but the wire is already packed with them, so the bulb lights straight away. It's like a tube full of marbles: push one in at one end, and one pops out the other end at once.";
  }

  function showModel() {
    modelText();
    $("model").hidden = false;
    queueAside(
      "snail",
      "Real world",
      "In a real wire, electrons drift slower than a snail crawls. Yet the light comes on the instant you flick the switch. Does the marble idea explain that?",
    );
    think(
      "That's one idea, in the box on the side.",
      "Does the marble idea fit what you saw?",
      [
        [
          "fits",
          "yes, it fits",
          "Keep testing it. Cut, close, flip and swap, and see if it still fits every time.",
        ],
        [
          "nofit",
          "something doesn't fit",
          "Ooh, scientists love that! Keep testing to find exactly where it breaks.",
        ],
        [
          "unsure",
          "not sure yet",
          "Try cutting and closing a few more times while you read it. See if it still fits.",
        ],
      ],
      "Does the marble idea fit?",
    );
  }

  /** "Scientists call them electrons." */
  function nameDots() {
    state.named = true;
    $("bn").hidden = true;
    say(
      "Scientists call them electrons. They're far too tiny to see for real, so here they're drawn as dots.",
    );
    modelText();
  }

  // ---- X-ray ----
  /** Switch x-ray on or off. The first time, Volt asks what the dots are, or what they're doing. */
  function xrayOn() {
    if (busy) return nudge();
    state.xray = !state.xray;
    $("bx").classList.toggle("on", state.xray);
    if (state.xray && !state.seenX) {
      state.seenX = true;
      $("bn").hidden = false;
      sfx(320, 210, "X-RAY!", -4, 34);
      if (current()) {
        think(
          "Whoa, look at all those dots!",
          "What do you think they're doing?",
          [
            [
              "round",
              "moving round the loop",
              "Watch closely. Then try cutting the wire somewhere and see what they do.",
            ],
            [
              "rush",
              "coming out of the battery",
              "Watch the dots up by the bulb, far from the battery. Then try cutting the wire.",
            ],
            [
              "still",
              "just sitting there",
              "Look again, really closely, at one dot. Then try cutting the wire.",
            ],
            [
              "unsure",
              "not sure yet",
              "Watch one dot for a bit. Then try cutting the wire and see what changes.",
            ],
          ],
          "What are the dots doing?",
          countLater,
        );
      } else
        think(
          "Whoa, look at all those dots! They're all through the wire.",
          "What do you think they are?",
          [
            [
              "tiny",
              "tiny bits of the wire",
              "Keep that idea in your notebook. Now close the gap and watch what they do.",
            ],
            [
              "zap",
              "bits of electricity",
              "Keep that idea in your notebook. Now close the gap and watch what they do.",
            ],
            [
              "dust",
              "dust or dirt",
              "Hmm! Close the gap and watch whether they move the way dust would.",
            ],
            ["unsure", "not sure yet", "That's fine. Close the gap and watch what they do."],
          ],
          "What are the dots?",
        );
    } else if (state.xray) say(`X-ray's on. Look closely at the ${dotsName()}.`);
    else say(`X-ray's off. The ${dotsName()} are still in there, you just can't see them.`);
  }

  // ---- Closing, cutting, flipping and swapping ----
  /** Close a gap. The first time, he guesses what will happen. @param {number} gap */
  function closeGap(gap) {
    if (busy) return nudge();
    const rest = state.gaps.filter((other) => other !== gap);
    const willFlow = !rest.length && MATERIALS[state.mat].k > 0;
    const go = () => {
      state.gaps = rest;
      resetCount();
      build();
      const [x, y] = pointAt(gap);
      sfx(x + (x > 320 ? -40 : 40), y - 30, "CLICK", -6, 26);
      if (willFlow && !state.flowSeen) {
        state.flowSeen = true;
        queueAside(
          "volta",
          "Back in time · 1800",
          "Alessandro Volta stacked discs of two different metals with salty cardboard between them, and made the very first battery. For the first time, people could keep electricity flowing.",
        );
        if (state.xray)
          think(
            "It lit up!",
            `Are only the ${dotsName()} near the battery moving, or all of them?`,
            [
              [
                "nearbat",
                "only near the battery",
                `Look at the ${dotsName()} up by the bulb, far from the battery, and see what they're doing.`,
              ],
              [
                "allmove",
                "all of them, all the way round",
                `Check the ${dotsName()} on the far side, up by the bulb, to be sure.`,
              ],
              ["unsure", "not sure yet", `Watch the ${dotsName()} up by the bulb for a bit.`],
            ],
            "Which dots move?",
            countLater,
          );
        else
          say("It lit up! Want to see inside the wire?", [["Look inside with x-ray", xrayOn, 1]]);
      } else if (willFlow) say("It's back on.");
      else if (rest.length) say("Still off. There must be another gap somewhere. Find it and tap it.");
      else if (!state.asked.eraser) {
        state.asked.eraser = 1;
        think(
          "Hmm, still off, and there's no gap.",
          "What's different about this loop?",
          [
            [
              "eraser",
              "the eraser is in it",
              "Try x-ray and look inside the eraser. Then swap in something else.",
            ],
            [
              "gap",
              "there's a gap I can't see",
              "Look really closely. Then try x-ray and look inside the eraser.",
            ],
            ["unsure", "not sure yet", "Try x-ray and look inside the eraser."],
          ],
          "Why it's still off",
        );
      } else say("Still off. The eraser's still in.");
    };
    if (!state.flowSeen && willFlow && state.xray)
      ask(
        `Before you close it: what will the ${dotsName()} do?`,
        [
          ["rush", "rush out of the battery"],
          ["round", "all move round together"],
          ["still", "stay still"],
          ["unsure", "not sure"],
        ],
        "Closed the gap",
        go,
      );
    else if (!state.flowSeen && willFlow)
      ask(
        "What will the bulb do when you close the gap?",
        [
          ["on", "light up"],
          ["off", "stay off"],
          ["unsure", "not sure"],
        ],
        "Closed the gap",
        go,
      );
    else
      ask(
        "If you close this gap, will the bulb light?",
        [
          ["on", "yes"],
          ["off", "no"],
          ["unsure", "not sure"],
        ],
        "Closed a gap",
        go,
      );
  }

  /** Cut the wire at pos. @param {number} pos */
  function cut(pos) {
    if (busy) return nudge();
    const flowing = current() > 0;
    const go = () => {
      state.gaps.push(pos);
      resetCount();
      build();
      const [x, y] = pointAt(pos);
      sfx(x + (x > 320 ? -40 : 40), y - 30, "SNIP!", 8, 28);
      if (flowing && state.xray && !state.cutDone) {
        state.cutDone = true;
        think(
          `You cut it way over here.`,
          `Why did the ${dotsName()} stop everywhere, even on the far side?`,
          [
            [
              "push",
              "they push each other along",
              "Here's one way people picture it.",
              [["Show me an idea", showModel, 1]],
            ],
            [
              "batoff",
              "the battery stopped working",
              "Hmm! Close the gap and see if the battery still works. Then have a look at this idea.",
              [["Show me an idea", showModel, 1]],
            ],
            [
              "allmove",
              "they're all joined up together",
              "Here's one way people picture it.",
              [["Show me an idea", showModel, 1]],
            ],
            [
              "unsure",
              "not sure yet",
              "Here's one way people picture it.",
              [["Show me an idea", showModel, 1]],
            ],
          ],
          "Why they all stopped",
        );
      } else if (flowing && !state.xray && !state.asked.know) {
        state.asked.know = 1;
        think(
          "The bulb went off, even though you cut the wire far away from it.",
          "How could the bulb know?",
          [
            [
              "push",
              "something in the wire stopped",
              "Let's look inside and see.",
              state.seenX ? [] : [["Look inside with x-ray", xrayOn, 1]],
            ],
            [
              "signal",
              "the battery told it",
              "Let's look inside and see.",
              state.seenX ? [] : [["Look inside with x-ray", xrayOn, 1]],
            ],
            [
              "unsure",
              "not sure yet",
              "Let's look inside and see.",
              state.seenX ? [] : [["Look inside with x-ray", xrayOn, 1]],
            ],
          ],
          "How did the bulb know?",
        );
      } else if (flowing) say("Stopped again. Close the gap when you're ready.");
      else say("Another gap. Now there's more than one.");
    };
    if (flowing && state.xray)
      ask(
        `If you cut the wire here, what happens to the ${dotsName()}?`,
        [
          ["half", "only the ones past the cut stop"],
          ["still", "they all stop"],
          ["go", "they keep going"],
          ["unsure", "not sure"],
        ],
        "Cut the wire",
        go,
      );
    else if (flowing)
      ask(
        "If you cut the wire here, what will the bulb do?",
        [
          ["on", "stay on"],
          ["off", "go off"],
          ["unsure", "not sure"],
        ],
        "Cut the wire",
        go,
      );
    else go();
  }

  /** Turn the battery round. */
  function flip() {
    if (busy) return nudge();
    const go = () => {
      state.dir *= -1;
      resetCount();
      build();
      const [batteryX] = pointAt(1230);
      sfx(batteryX, Y1 - 50, "FLIP", -6, 28);
      if (!current())
        return say(
          "The battery's turned round. The bulb's still off, though, because there's still a gap.",
        );
      if (state.xray && !state.asked.flip) {
        state.asked.flip = 1;
        think(
          `Watch the ${dotsName()}.`,
          "Is anything different now?",
          [
            [
              "backwards",
              "they go the other way",
              "Check the arrows and the counters. Then flip it back and watch again.",
            ],
            [
              "same",
              "nothing changed",
              `Look really closely at which way the ${dotsName()} go. Then flip it back and compare.`,
            ],
            [
              "faster",
              "they go faster",
              "Watch the counters for a bit, then flip it back and compare.",
            ],
            ["unsure", "not sure yet", "Flip it back and forth and watch one dot each time."],
          ],
          "Turned the battery round: what changed?",
        );
      } else if (state.xray) say(`Watch the ${dotsName()}. See which way they go now.`);
      else
        say("The bulb's still on. Want to look inside to check?", [
          ["Look inside with x-ray", xrayOn, 1],
        ]);
    };
    if (current() > 0)
      ask(
        "If you turn the battery round, what will the bulb do?",
        [
          ["on", "stay on"],
          ["off", "go off"],
          ["unsure", "not sure"],
        ],
        "Turned the battery round",
        go,
      );
    else go();
  }

  /** Put a different material in the swap spot. @param {string} material */
  function swap(material) {
    const loopClosed = !state.gaps.length;
    const go = () => {
      state.mat = material;
      resetCount();
      build();
      const [spotX, spotY] = pointAt(120);
      sfx(spotX + 60, spotY - 10, "SWAP", -6, 26);
      if (material === "pencil")
        queueAside(
          "edison",
          "Real world",
          "Pencil \"lead\" isn't lead at all. It's graphite, a close cousin of the black soot on a burnt match. Some of the first light bulbs, around 1880, glowed with thin threads of that same black stuff inside.",
        );
      if (!loopClosed)
        return say(
          `Swapped in the ${MATERIALS[material].n}. There's still a gap somewhere, though.`,
        );
      if (material === "wire") return say("Back to plain wire.");
      if (material === "coin" && !state.asked.coin) {
        state.asked.coin = 1;
        return think(
          "It lit up with the coin in.",
          "What do you think the coin is made of?",
          [
            [
              "metal",
              "metal",
              "Try the other pieces too, and see which ones light the bulb.",
            ],
            [
              "plastic",
              "plastic",
              "Try the eraser too, and see which pieces light the bulb.",
            ],
            [
              "paper",
              "paper",
              "Try the other pieces too, and see which ones light the bulb.",
            ],
            [
              "unsure",
              "not sure yet",
              "Try the other pieces too, and see which ones light the bulb.",
            ],
          ],
          "What is the coin made of?",
        );
      }
      if (material === "pencil" && !state.asked.pencil) {
        state.asked.pencil = 1;
        return think(
          "The bulb looks dimmer.",
          "Why do you think it's dimmer?",
          [
            [
              "slow",
              `the ${dotsName()} get through more slowly`,
              `Turn on x-ray and watch the ${dotsName()} in the pencil lead. Compare with plain wire.`,
            ],
            [
              "usedup",
              "the pencil lead uses some up",
              "Count what goes in and out of the bulb, and compare with plain wire.",
            ],
            [
              "unsure",
              "not sure yet",
              `Turn on x-ray and watch the ${dotsName()} in the pencil lead.`,
            ],
          ],
          "Why is it dimmer with pencil lead?",
        );
      }
      if (material === "eraser" && state.xray && !state.asked.eraserX) {
        state.asked.eraserX = 1;
        return think(
          "Look inside the eraser.",
          `Do its ${dotsName()} look like the ones in the wire?`,
          [
            [
              "stuck",
              "no, they look stuck",
              "Hmm! Swap in the coin and look inside that too. Compare.",
            ],
            [
              "same",
              "yes, the same",
              "Look closely at their colour, and whether they move. Then try the coin.",
            ],
            [
              "unsure",
              "not sure yet",
              "Compare the eraser with the coin. Swap them and look inside each.",
            ],
          ],
          "Electrons in the eraser",
        );
      }
      if (material === "eraser" && !state.xray)
        return say("Hmm. Want to look inside the eraser?", [["Look inside with x-ray", xrayOn, 1]]);
      say(
        material === "eraser"
          ? "Still the eraser."
          : material === "coin"
            ? "The coin's back in."
            : "Pencil lead again.",
      );
    };
    if (loopClosed && material !== "wire")
      ask(
        `Will the bulb light with the ${MATERIALS[material].n} in?`,
        [
          ["on", "yes"],
          ["off", "no"],
          ["unsure", "not sure"],
        ],
        `Swapped in the ${MATERIALS[material].n}`,
        go,
      );
    else go();
  }

  // ---- Taps on the wire ----
  /** A tap on the wire: close a gap, flip the battery, talk about the bulb, swap the piece, or cut. @param {MouseEvent} event */
  function tap(event) {
    const point = svgPt(event);
    ring(point.x, point.y);
    const [pos, distance] = nearestPoint([point.x, point.y]);
    if (distance > 32) return;
    const gap = state.gaps.find((gap) => Math.abs(wrap(pos - gap + LOOP / 2) - LOOP / 2) < 30);
    if (gap !== undefined) return closeGap(gap);
    if (inRange(pos, IN_BATTERY)) return flip();
    if (inRange(pos, [IN_BULB[0] - 14, IN_BULB[1] + 14]))
      return say(
        "That's the bulb. Inside is a very thin wire. We'll find out what happens in there in the next step.",
      );
    if (inRange(pos, IN_SWAP_SPOT)) return chooseMaterial();
    cut(pos);
  }

  // choosing a piece uses the same bubble as a question, but isn't a guess
  function chooseMaterial() {
    if (busy) return nudge();
    const choices = Object.keys(MATERIALS)
      .filter((key) => key !== state.mat)
      .map((key) => [key, MATERIALS[key].n]);
    choices.push(["back", "never mind"]);
    ask(
      "Swap the piece on the left side for…",
      choices,
      null,
      (label) => {
        const key = Object.keys(MATERIALS).find((key2) => MATERIALS[key2].n === label);
        if (key) swap(key);
        else say("OK, nothing swapped.");
      },
      "Pick one to put in the swap spot.",
    );
  }

  // ---- Tools ----
  $("bx").onclick = xrayOn;
  $("bf").onclick = flip;
  $("bm").onclick = chooseMaterial;
  $("breset").onclick = () =>
    confirmReset(() => {
      clearLog();
      reset();
    });
  $("bn").onclick = nameDots;
  $("model").hidden = true;
  $("bc").onclick = () => {
    const spot = [300, 650, 1050, 30].find((s) => !state.gaps.includes(s));
    if (spot !== undefined) cut(spot);
  };
  reset();
  requestAnimationFrame(loop);
}

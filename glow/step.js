// @ts-check
// Step 5 · Where does the glow come from?
//
// A battery, a switch and a bulb in one loop of wire. With the energy lens he
// watches energy blocks leave the battery, ride round to the bulb and come out
// as light and warmth. With x-ray he sees the electrons, and can count that they
// never get used up: only the battery's energy runs out.
//
// Sections: the loop · the story so far · drawing the scene · switch · energy
// lens · the moving picture · when the battery runs out · tools.
{
  // Colours: electrons (E), energy blocks (GOLD), light and warmth.
  const E = "#3d7fd6",
    GOLD = "#f2b740",
    LIGHT = "#f6c945",
    WARM = "#ef5b3a";

  // ---- The loop ----
  // The wire is a rectangle from (X0, Y0) to (X1, Y1). A position along it is a
  // distance in px, counted clockwise from the bottom-left corner, LOOP long in all.
  // Electrons sit every DOT_GAP px. The battery covers IN_BATTERY, and the switch
  // and bulb sit at AT_SWITCH and AT_BULB. A full battery holds FULL energy blocks.
  const X0 = 70,
    X1 = 570,
    Y0 = 80,
    Y1 = 320,
    LOOP = 1480,
    DOT_GAP = 14,
    IN_BATTERY = [1170, 1290],
    AT_SWITCH = 860,
    AT_BULB = 490,
    FULL = 20;

  /** Any distance, wrapped into 0..LOOP. @param {number} s */
  const wrap = (s) => ((s % LOOP) + LOOP) % LOOP;

  /** The [x, y] point at distance s along the loop. @param {number} s */
  function pointAt(s) {
    s = wrap(s);
    if (s < 240) return [X0, Y1 - s];
    if (s < 740) return [X0 + (s - 240), Y0];
    if (s < 980) return [X1, Y0 + (s - 740)];
    return [X1 - (s - 980), Y1];
  }

  // ---- The story so far ----
  // `state` is everything about this run. guessed / seen / asked record which
  // questions he has met, so Volt never asks twice; those are saved on the device.
  let state,
    dots = [],
    blockLayer,
    bulbGlass,
    halo,
    rays,
    lever,
    batteryCells = [],
    electronCount,
    lensTimer;
  keep(() => state, ["guessed", "seen", "asked", "lensAsked"]);

  // ---- One obvious next step ----
  /** @type {any} */ (window).toolHints = [
    [/new battery/i, "bnew"],
    [/x-ray/i, "bx"],
    [/feel/i, "bfeel"],
    [/energy lens|blocks in all|light row/i, "blens"],
  ];
  /** @type {any} */ (window).nextTool = () => {
    if (state.bat === 0) return "bnew";
    if (!state.on) return "@switch"; // the switch is in the drawing
    if (!state.lens) return "blens";
    if (state.warm && !state.asked.feel) return "bfeel";
    if (!state.xray) return "bx";
    return null;
  };
  // Tap the battery for a new one, the bulb to feel it; the switch already works by tapping.
  tapTo("bnew", 222, 286, 180, 102);
  tapTo("bfeel", 272, -18, 96, 144);
  tapTo("@switch", 486, 152, 110, 104);

  /** Start (or start over): a full battery, switch off, and Volt's opening question. */
  function reset() {
    clearTimeout(lensTimer);
    state = {
      on: false,
      bat: FULL,
      light: 0,
      warm: 0,
      moving: [],
      xray: false,
      off: 0,
      guessed: {},
      seen: {},
      asked: {},
      spawnT: 0,
      sent: 0,
      lensAsked: false,
    };
    restore(state);
    build();
    update();
    if (state.asked.likeCrank)
      return say(
        "A battery, a bulb and a switch. The bulb needs energy to glow. Tap the switch and let's find out where it comes from.",
      );
    state.asked.likeCrank = 1;
    think(
      "A battery, a bulb and a switch, joined in a loop. Remember the marble run?",
      "In this loop, which part do you think is like the crank?",
      [
        ["likebat", "the battery", "Good thinking. Tap the switch and let's find out."],
        ["likebulb", "the bulb", "Good thinking. Tap the switch and let's find out."],
        ["likewire", "the wire", "Good thinking. Tap the switch and let's find out."],
        ["unsure", "not sure yet", "Tap the switch and let's find out."],
      ],
      "Which part is like the crank?",
    );
  }

  // ---- Drawing the scene ----
  /** Draw the notebook page, wire, electrons, switch, battery and bulb. */
  function build() {
    sv.innerHTML = "";
    sketchDefs();
    sv.querySelector("defs").insertAdjacentHTML(
      "beforeend",
      `<pattern id="ytone" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.5" fill="${GOLD}"/></pattern><clipPath id="haloClip"><circle cx="320" cy="24" r="96"/></clipPath>`,
    );
    // notebook paper with a red margin line
    el("rect", { x: -20, y: -40, width: 680, height: 460, fill: "var(--paper)" });
    el("rect", { x: -20, y: -40, width: 680, height: 460, fill: "url(#ruled)" });
    el("line", { x1: 34, y1: -40, x2: 34, y2: 420, stroke: "var(--margin)", "stroke-width": 1.2 });
    // the glow, drawn as dot shading rather than a soft blur
    halo = el("g", { opacity: 0 });
    el("circle", { cx: 320, cy: Y0 - 56, r: 96, fill: "url(#ytone)" }, halo);
    el("circle", { cx: 320, cy: Y0 - 56, r: 60, fill: "url(#ytone)" }, halo);
    const path = `M${X0} ${Y1} V${Y0} H${X1} V${Y1} Z`;
    // the wire: an ink outline, a paper gap, and a thin copper core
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
    // the electrons; hidden until x-ray is on
    const dotLayer = el("g", {});
    dots = [];
    for (let i = 0; i < LOOP / DOT_GAP; i++)
      dots.push(
        el("circle", { r: 4.4, fill: E, stroke: INK, "stroke-width": 1.3, opacity: 0 }, dotLayer),
      );
    // switch
    // the switch: a box with two contacts and a lever that swings
    const switchBox = el("g", { filter: "url(#wob)" });
    el(
      "rect",
      {
        x: X1 - 24,
        y: 164,
        width: 48,
        height: 72,
        rx: 10,
        fill: "#f3e6c8",
        stroke: INK,
        "stroke-width": 2.6,
      },
      switchBox,
    );
    el(
      "rect",
      { x: X1 - 24, y: 206, width: 48, height: 30, fill: "url(#tone)", opacity: 0.3 },
      switchBox,
    );
    for (const y of [176, 224]) {
      el(
        "circle",
        { cx: X1, cy: y, r: 6.5, fill: "#cfd3d6", stroke: INK, "stroke-width": 2 },
        switchBox,
      );
    }
    lever = el("g", { style: `transform-box:view-box;transform-origin:${X1}px 224px` });
    el(
      "line",
      {
        x1: X1,
        y1: 224,
        x2: X1,
        y2: 178,
        stroke: INK,
        "stroke-width": 5,
        "stroke-linecap": "round",
      },
      lever,
    );
    el(
      "circle",
      { cx: X1, cy: 174, r: 7, fill: "var(--accbg)", stroke: INK, "stroke-width": 2 },
      lever,
    );
    inkTxt(X1 - 36, 206, "switch", { "text-anchor": "end", "font-size": 18, fill: "var(--soft)" });
    // a big invisible tap area, so it's easy to hit with a finger
    const switchTarget = el("rect", {
      x: X1 - 50,
      y: 150,
      width: 100,
      height: 100,
      fill: "transparent",
      style: "cursor:pointer",
    });
    switchTarget.addEventListener("click", (event) => {
      const tap = svgPt(event);
      ring(tap.x, tap.y);
      if (navigator.vibrate) navigator.vibrate(8);
      toggle();
    });
    // battery, with a window that shows its energy blocks
    const battery = el("g", { filter: "url(#wob)" });
    el("rect", { x: 240, y: Y1 - 30, width: 160, height: 60, rx: 12, fill: "#f3e6c8" }, battery);
    el(
      "rect",
      { x: 240, y: Y1 + 8, width: 160, height: 22, fill: "url(#tone)", opacity: 0.35 },
      battery,
    );
    el("rect", { x: 374, y: Y1 - 30, width: 26, height: 60, fill: "var(--copper)" }, battery);
    el(
      "rect",
      {
        x: 240,
        y: Y1 - 30,
        width: 160,
        height: 60,
        rx: 12,
        fill: "none",
        stroke: INK,
        "stroke-width": 2.8,
      },
      battery,
    );
    el(
      "line",
      { x1: 374, y1: Y1 - 30, x2: 374, y2: Y1 + 30, stroke: INK, "stroke-width": 2.2 },
      battery,
    );
    el(
      "rect",
      {
        x: 400,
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
    el(
      "rect",
      {
        x: 266,
        y: Y1 - 14,
        width: 104,
        height: 28,
        rx: 4,
        fill: "var(--card2)",
        stroke: INK,
        "stroke-width": 2,
      },
      battery,
    );
    // the battery's window holds one gold cell per energy block
    inkTxt(254, Y1 + 8, "−", { "font-size": 24 });
    inkTxt(387, Y1 + 8, "+", { "font-size": 24 });
    batteryCells = [];
    for (let i = 0; i < FULL; i++)
      batteryCells.push(
        el("rect", { x: 270 + i * 4.8, y: Y1 - 9, width: 3.6, height: 18, fill: GOLD }),
      );
    inkTxt(320, Y1 + 56, "battery", { "font-size": 18, fill: "var(--soft)" });
    // bulb
    // light rays, shown when the bulb is lit
    rays = el("g", { opacity: 0 });
    for (let i = 0; i < 16; i++) {
      const angle = -Math.PI * 1.05 + (i / 15) * Math.PI * 1.1,
        inner = 46 + (i % 2) * 6,
        outer = inner + 18 + (i % 3) * 7;
      el(
        "line",
        {
          x1: 320 + Math.cos(angle) * inner,
          y1: Y0 - 50 + Math.sin(angle) * inner,
          x2: 320 + Math.cos(angle) * outer,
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
        x: 307,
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
        { x1: 308, y1: Y0 + dy, x2: 332, y2: Y0 + dy, stroke: INK, "stroke-width": 1.4 },
        bulb,
      );
    const bulbShape = `M310 ${Y0 - 12} C306 ${Y0 - 24} 290 ${Y0 - 34} 290 ${Y0 - 56} A30 30 0 0 1 350 ${Y0 - 56} C350 ${Y0 - 34} 334 ${Y0 - 24} 330 ${Y0 - 12} Z`;
    bulbGlass = el("path", { d: bulbShape, fill: "var(--card2)" }, bulb);
    state.fil = el(
      "path",
      {
        d: `M314 ${Y0 - 12} L314 ${Y0 - 44} q3 -8 6 0 q3 8 6 0 L326 ${Y0 - 12}`,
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
        d: `M302 ${Y0 - 62} q2 -10 10 -14`,
        fill: "none",
        stroke: "#fff",
        "stroke-width": 3,
        "stroke-linecap": "round",
      },
      bulb,
    );
    inkTxt(320, Y0 + 36, "bulb", { "font-size": 18, fill: "var(--soft)" });
    // moving energy blocks, the x-ray electron count, and effects go on top
    blockLayer = el("g", {});
    electronCount = inkTxt(320, 205, "", { fill: E, "font-size": 20 });
    fxG = el("g", { "pointer-events": "none" });
  }

  // ---- Switch ----
  /** Flip the switch. The first time, he guesses where the energy will go first. */
  function toggle() {
    if (busy) return nudge();
    if (!state.on && state.bat <= 0) {
      state.on = true;
      update();
      sfx(X1 + 46, 150, "CLICK", 8, 24);
      return say("The switch is on, but the bulb stays dark. Try a new battery.");
    }
    const flip = () => {
      state.on = !state.on;
      update();
      sfx(X1 + 46, 150, "CLICK", 8, 24);
      if (state.on && !state.seen.first) {
        state.seen.first = 1;
        say("It's on! Switch on the energy lens and watch where the blocks go.", [
          ["Show me", () => lensOn(true), 1],
        ]);
      } else if (!state.on)
        say(state.bat > 0 ? "Switched off. Watch the battery's blocks now." : "Switched off.");
    };
    if (!state.on && !state.guessed.first) {
      state.guessed.first = 1;
      ask(
        "When the bulb is on, where will the battery's energy go?",
        [
          ["stay", "into the bulb, and it stays there"],
          ["light", "out as light"],
          ["both", "out as light and warmth"],
          ["unsure", "not sure"],
        ],
        "Switched it on",
        flip,
      );
    } else flip();
  }

  // ---- Energy lens ----
  /**
   * Show or hide the energy lens (or flip it, with no argument). The first time it's
   * on, Volt waits a few seconds and then asks where the blocks are ending up.
   * @param {boolean} [show]
   */
  function lensOn(show) {
    state.lens = show === undefined ? !state.lens : show;
    $("lens").hidden = !state.lens;
    $("blens").classList.toggle("on", !!state.lens);
    $("blens").setAttribute("aria-pressed", !!state.lens);
    update();
    if (state.lens && !state.lensAsked) {
      state.lensAsked = true;
      const askWhenQuiet = () => {
        if (busy) return (lensTimer = setTimeout(askWhenQuiet, 500));
        if (!state.on || state.bat <= 0) return;
        think(
          "Watch the blocks for a bit.",
          "Where are they ending up?",
          [
            [
              "light",
              "out as light",
              'Keep an eye on "Blocks in all" under the lens. Watch it as the battery runs down.',
            ],
            [
              "both",
              "out as light and warmth",
              "Count the light row and the warmth row, and see which one gets more.",
            ],
            [
              "vanish",
              "some of them vanish",
              'Watch "Blocks in all" under the lens. If any vanished, that number would drop.',
            ],
            ["unsure", "not sure yet", "Watch one block go round, all the way to the bulb."],
          ],
          "Where do the blocks end up?",
        );
      };
      lensTimer = setTimeout(askWhenQuiet, 4500);
    }
  }

  /**
   * Make a lens row show `count` blocks of `colour`, or "none".
   * @param {string} rowId
   * @param {number} count
   * @param {string} colour
   */
  function showBlocks(rowId, count, colour) {
    const row = $(rowId);
    let none = row.querySelector("em");
    const blocks = row.getElementsByTagName("i");
    while (blocks.length > count) blocks[blocks.length - 1].remove();
    while (blocks.length < count) {
      const block = document.createElement("i");
      block.style.background = colour;
      row.appendChild(block);
    }
    if (!count && !none) {
      none = document.createElement("em");
      none.textContent = "none";
      row.appendChild(none);
    } else if (count && none) none.remove();
  }

  /** Bring the switch, bulb, battery window, lens and electron count up to date. */
  function update() {
    lever.style.transform = state.on ? "rotate(0deg)" : "rotate(36deg)";
    const lit = state.on && state.bat > 0;
    bulbGlass.setAttribute("fill", lit ? LIGHT : "var(--card2)");
    state.fil.setAttribute("stroke", lit ? "#b5651d" : INK);
    halo.setAttribute("opacity", lit ? 0.55 : 0);
    rays.setAttribute("opacity", lit ? 1 : 0);
    batteryCells.forEach((cell, i) => cell.setAttribute("opacity", i < state.bat ? 1 : 0.1));
    showBlocks("lb", state.bat, GOLD);
    showBlocks("lm", state.moving.length, GOLD);
    showBlocks("ll", state.light, LIGHT);
    showBlocks("lw", state.warm, WARM);
    $("ltot").textContent = `${state.bat + state.moving.length + state.light + state.warm}`;
    electronCount.textContent = state.xray ? `electrons in the wire: ${dots.length}` : "";
  }

  // ---- The moving picture ----
  // Electrons drift round the loop while it's switched on. Every 0.7 s the battery
  // sends out one energy block; it rides the wire to the bulb and leaves as light
  // (1 in 20) or warmth (the rest), about the share in a real filament bulb.
  let lastTime = performance.now(),
    tick = 0,
    lastDraw = 0;
  const FRAME_MS = 1000 / 24;

  /** One animation frame. Moves things every frame, redraws at most 24 times a second. */
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    tick += dt;
    const flowing = state.on && state.bat > 0;
    if (flowing) state.off -= 30 * dt;
    const drawNow = now - lastDraw >= FRAME_MS;
    if (drawNow) lastDraw = now;
    if (drawNow)
      for (let i = 0; i < dots.length; i++) {
        const pos = wrap(i * DOT_GAP + state.off),
          dot = dots[i];
        const hide =
          !state.xray ||
          (pos >= IN_BATTERY[0] && pos <= IN_BATTERY[1]) ||
          (pos > AT_SWITCH - 20 && pos < AT_SWITCH + 20 && !state.on);
        if (hide) {
          dot.setAttribute("opacity", 0);
          continue;
        }
        const [x, y] = pointAt(pos);
        dot.setAttribute("cx", x + Math.sin(tick * 3 + i) * 1);
        dot.setAttribute("cy", y + Math.cos(tick * 2.7 + i * 1.3) * 1);
        dot.setAttribute("opacity", 1);
      }
    if (flowing) {
      state.spawnT += dt;
      if (state.spawnT > 0.7) {
        state.spawnT = 0;
        state.bat--;
        state.sent++;
        const block = el(
          "rect",
          { width: 13, height: 13, x: -6.5, y: -6.5, fill: GOLD, stroke: INK, "stroke-width": 1.8 },
          blockLayer,
        );
        state.moving.push({ r: block, s: 1290, n: state.sent });
        update();
        if (state.bat === 0) setTimeout(() => batteryDead(), 2200);
      }
    }
    for (const block of [...state.moving]) {
      block.s = block.s + 260 * dt;
      const pos = wrap(block.s);
      if (block.s >= LOOP + AT_BULB) {
        state.moving.splice(state.moving.indexOf(block), 1);
        block.r.remove();
        const isLight = block.n === 10;
        if (isLight) state.light++;
        else state.warm++;
        flyOut(isLight);
        update();
        if (!state.seen.out && state.light + state.warm >= 1) {
          state.seen.out = 1;
          queueAside(
            "swan",
            "Back in time · 1879 and 1880",
            "Joseph Swan in England and Thomas Edison in America both made working light bulbs, each with a thin glowing thread inside. Soon whole streets were lit by electricity.",
          );
        }
        continue;
      }
      if (drawNow) {
        const [x, y] = pointAt(pos);
        block.r.setAttribute("transform", `translate(${x} ${y})`);
      }
    }
    requestAnimationFrame(loop);
  }

  /** An energy block leaving the bulb as light (straight up) or warmth (spreading out). */
  function flyOut(isLight) {
    const square = el(
      "rect",
      {
        width: 11,
        height: 11,
        x: -5.5,
        y: -5.5,
        fill: isLight ? LIGHT : WARM,
        stroke: INK,
        "stroke-width": 1.6,
      },
      blockLayer,
    );
    const angle = isLight
        ? -Math.PI / 2 + (Math.random() - 0.5) * 1.6
        : -Math.PI / 2 + (Math.random() - 0.5) * 0.8,
      start = performance.now();
    (function frame(now) {
      const t = Math.min(1, (Math.floor((now - start) / FPS2) * FPS2) / 900);
      const distance = 40 + t * 90;
      square.setAttribute(
        "transform",
        `translate(${320 + Math.cos(angle) * distance} ${Y0 - 40 + Math.sin(angle) * distance * (isLight ? 1 : 0.7)})`,
      );
      square.setAttribute("opacity", 1 - t);
      if (t < 1) requestAnimationFrame(frame);
      else square.remove();
    })(start);
  }

  // ---- When the battery runs out ----
  /** The battery is empty: ask what ran out, then point him to x-ray to check. */
  function batteryDead() {
    update();
    if (!state.guessed.dead) {
      state.guessed.dead = 1;
      ask(
        "The bulb's gone out. What ran out?",
        [
          ["electrons", "the electrons"],
          ["energy", "the battery's energy"],
          ["bothran", "both"],
          ["unsure", "not sure"],
        ],
        "The bulb went out",
        () => {
          say(
            "Let's check like a detective. Turn on x-ray and count the electrons. Then look at the battery and the energy lens.",
            [
              [
                "Turn on x-ray",
                () => {
                  if (!state.xray) xray();
                },
                1,
              ],
            ],
          );
        },
      );
    } else say("Out again, just like last time.");
    if (!asideShown.waste)
      queueAside(
        "waste",
        "Real world",
        "A bulb like this turns only about 1 in every 20 blocks into light. The rest just warms the room. People spent the next hundred years trying to make bulbs that waste less. You'll get to try one later.",
      );
    else
      queueAside(
        "phone",
        "Real world",
        "Your phone works the same way. Charging puts energy into its battery, and using it lets the energy out as light, sound and warmth. That's why phones get warm when you play games.",
      );
  }

  // ---- Tools ----
  /** X-ray: show the electrons. Volt's questions here test "are electrons used up?" */
  function xray() {
    if (busy) return nudge();
    state.xray = !state.xray;
    $("bx").classList.toggle("on", state.xray);
    $("bx").setAttribute("aria-pressed", state.xray);
    update();
    if (!state.xray) return say("X-ray's off. The electrons are still in there.");
    if (!state.asked.xray1) sfx(150, 200, "X-RAY!", -4, 32);
    if (state.bat === 0 && state.guessed.dead && !state.asked.ran) {
      state.asked.ran = 1;
      state.asked.xray1 = 1;
      return think(
        `Still ${dots.length} electrons in the wire, the same as before.`,
        "So what ran out?",
        [
          [
            "electrons",
            "the electrons",
            `Count them on screen: ${dots.length}. Now look at the battery's window, and compare it with a new battery.`,
          ],
          [
            "energy",
            "the battery's energy",
            "Check the battery's window and the energy lens, then try a new battery and watch them fill up.",
          ],
          [
            "bothran",
            "both",
            `Count them on screen: ${dots.length}. Then look at the battery's window and compare it with a new battery.`,
          ],
          [
            "unsure",
            "not sure yet",
            "Look at the battery's window, then try a new battery and compare.",
          ],
        ],
        "What ran out, after x-ray?",
      );
    }
    if (!state.asked.xray1) {
      state.asked.xray1 = 1;
      return think(
        "There are the electrons.",
        "When the battery's energy goes, do the electrons go too?",
        [
          [
            "leave",
            "yes, they leave",
            "Remember how many there are now. Let the battery run down, then count again.",
          ],
          [
            "stayin",
            "no, they stay in the wire",
            "Remember how many there are now. Let the battery run down, then count again.",
          ],
          [
            "unsure",
            "not sure yet",
            "Remember how many there are now. Let the battery run down, then count again.",
          ],
        ],
        "Do the electrons go too?",
      );
    }
    say("X-ray's on. There are the electrons.");
  }

  /** Feel the bulb: it's hot, because most blocks turn into warmth. */
  function feel() {
    if (busy) return nudge();
    if (!state.warm) return say("Not warm yet. Try switching it on for a bit first.");
    sfx(380, -10, "HOT!", 8, 30);
    if (state.asked.feel) return say("Still hot. Most of the blocks are turning into warmth.");
    state.asked.feel = 1;
    think(
      "Ouch, that's hot! Just like the bumps on the marble run.",
      "Is warming up what a bulb is for?",
      [
        [
          "yes",
          "yes",
          "Hmm! Count on the energy lens how many blocks turn into light, and how many into warmth.",
        ],
        [
          "light",
          "no, it's for light",
          "Count on the energy lens how many blocks turn into light, and how many into warmth.",
        ],
        [
          "unsure",
          "not sure yet",
          "Count on the energy lens how many blocks turn into light, and how many into warmth.",
        ],
      ],
      "Is a bulb for warming?",
    );
  }

  /** A fresh battery. Everything he's found out so far stays. */
  function newBattery() {
    if (busy) return nudge();
    const keptGuessed = state.guessed,
      keptSeen = state.seen,
      keptAsked = state.asked,
      keptLens = state.lens,
      keptXray = state.xray,
      keptLensAsked = state.lensAsked;
    state.on = false;
    reset();
    Object.assign(state, {
      guessed: keptGuessed,
      seen: keptSeen,
      asked: keptAsked,
      lens: keptLens,
      xray: keptXray,
      lensAsked: keptLensAsked,
    });
    update();
    say("Fresh battery. Over to you.");
  }

  // toolbar and header buttons
  $("bx").onclick = xray;
  $("blens").onclick = () => lensOn();
  $("bfeel").onclick = feel;
  $("bnew").onclick = newBattery;
  $("bpoyn").onclick = () => {
    $("bpoyn").hidden = true;
    addAside(
      "poynting",
      "Back in time · 1884",
      "John Henry Poynting worked out something amazing: the energy doesn't really ride inside the wire at all. It travels through the space around it! The blocks are just our way of counting.",
      true,
    );
  };
  $("breset").onclick = () =>
    confirmReset(() => {
      clearLog();
      $("bpoyn").hidden = false;
      reset();
      state.lens = false;
      $("lens").hidden = true;
      $("blens").classList.remove("on");
      $("bx").classList.remove("on");
    });
  reset();
  requestAnimationFrame(loop);
}

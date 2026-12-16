// @ts-check
// Step 1 · Energy detective
//
// A ball on a curved ramp. He puts it anywhere, lets it go, and watches each
// roll turn around a little lower than the last. Feeling the track (warm) and
// listening (a rumble) show where the missing "up high" energy went. The energy
// lens shows it as 10 blocks: up high, moving, warmth and sound, always 10 in all.
// Three tracks (smooth, bumpy, super-slippery) change only the friction.
//
// Sections: the ramp · the story so far · drawing the scene · placing the ball ·
// rolling · after it stops · energy lens · tools.
{
  // ---- The ramp ----
  // The ramp is one cubic Bézier curve. It's sampled into SAMPLES points with the
  // distance along the curve to each, so the ball can move by distance (pos).
  const CURVE = [
      [60, 80],
      [125, 370],
      [515, 370],
      [580, 80],
    ],
    FLOOR_Y = 303;

  /** The [x, y] point at t (0 to 1) along the curve. @param {number} t */
  const bezierPoint = (t) => {
    const inv = 1 - t;
    return [0, 1].map(
      (axis) =>
        inv * inv * inv * CURVE[0][axis] +
        3 * inv * inv * t * CURVE[1][axis] +
        3 * inv * t * t * CURVE[2][axis] +
        t * t * t * CURVE[3][axis],
    );
  };
  const SAMPLES = 1200,
    points = [],
    distances = [0];
  for (let i = 0; i <= SAMPLES; i++) {
    points.push(bezierPoint(i / SAMPLES));
    if (i)
      distances.push(
        distances[i - 1] +
          Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
      );
  }
  const LENGTH = distances[SAMPLES];

  /**
   * The point at distance s along the ramp, and the slope there (dx, dy per px).
   * @param {number} s
   */
  function trackAt(s) {
    s = Math.max(0, Math.min(LENGTH, s));
    let low = 0,
      high = SAMPLES;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (distances[mid] < s) low = mid;
      else high = mid;
    }
    const frac = (s - distances[low]) / (distances[high] - distances[low] || 1),
      x = points[low][0] + (points[high][0] - points[low][0]) * frac,
      y = points[low][1] + (points[high][1] - points[low][1]) * frac;
    const dx = (points[high][0] - points[low][0]) / (distances[high] - distances[low] || 1),
      dy = (points[high][1] - points[low][1]) / (distances[high] - distances[low] || 1);
    return { x, y, dx, dy };
  }

  // Physics, in screen px: GRAVITY pulls, FRICTION (per track) slows the ball.
  const GRAVITY = 700,
    FRICTION = { smooth: 0.06, bumpy: 0.11, slippery: 0.02 },
    TRACK_NAME = { smooth: "smooth", bumpy: "bumpy", slippery: "super-slippery" };

  // energy lens colours
  const BLOCK_COLOUR = { up: "#6f8fa8", moving: "#e8b84a", warm: "#ef5b3a", sound: "#b9b6ae" };
  const BALL_RADIUS = 14;

  // ---- The story so far ----
  // `state` is everything about this run: the track, where the ball is (s) and how
  // fast (v), its starting energy (E0), and which questions he's met. The asked… /
  // seen… / lens… flags are saved on the device.
  let state,
    ball,
    ballSpin,
    startLine,
    marks,
    frame = 0;

  // ---- Drawing the scene ----
  /** Draw the page, the ramp, the height lines, the ball and the warmth tag. */
  function build() {
    sv.innerHTML = "";
    sketchDefs();
    el("rect", { x: -20, y: -20, width: 680, height: 430, fill: "var(--paper)" });
    el("rect", { x: -20, y: -20, width: 680, height: 430, fill: "url(#ruled)" });
    el("line", { x1: 34, y1: -20, x2: 34, y2: 410, stroke: "var(--margin)", "stroke-width": 1.2 });
    const rampPath = `M${CURVE[0]} C${CURVE[1]} ${CURVE[2]} ${CURVE[3]}`;
    const ramp = el("g", { filter: "url(#wob)" });
    el(
      "path",
      { d: rampPath + ` L580 ${FLOOR_Y + 70} L60 ${FLOOR_Y + 70}Z`, fill: "var(--paper)" },
      ramp,
    );
    el(
      "path",
      {
        d: rampPath + ` L580 ${FLOOR_Y + 70} L60 ${FLOOR_Y + 70}Z`,
        fill: "url(#tone2)",
        opacity: 0.32,
      },
      ramp,
    );
    el(
      "path",
      { d: rampPath, fill: "none", stroke: INK, "stroke-width": 3.4, "stroke-linecap": "round" },
      ramp,
    );
    el(
      "path",
      {
        d: `M60 ${FLOOR_Y + 70} H580`,
        fill: "none",
        stroke: INK,
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      },
      ramp,
    );
    el(
      "path",
      {
        d: `M60 80 V${FLOOR_Y + 70} M580 80 V${FLOOR_Y + 70}`,
        fill: "none",
        stroke: INK,
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      },
      ramp,
    );
    if (state.track === "bumpy") {
      for (let s = 30; s < LENGTH - 30; s += 22) {
        const point = trackAt(s);
        let nx = point.dy,
          ny = -point.dx;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        el(
          "path",
          {
            d: `M${point.x - point.dx * 6} ${point.y - point.dy * 6} Q${point.x + nx * 7} ${point.y + ny * 7} ${point.x + point.dx * 6} ${point.y + point.dy * 6}`,
            fill: "none",
            stroke: INK,
            "stroke-width": 2.2,
            "stroke-linecap": "round",
          },
          ramp,
        );
      }
    }
    if (state.track === "slippery") {
      for (let s = 60; s < LENGTH - 40; s += 70) {
        const point = trackAt(s);
        let nx = point.dy,
          ny = -point.dx;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        const x = point.x + nx * 9,
          y = point.y + ny * 9;
        el(
          "path",
          {
            d: `M${x - point.dx * 8} ${y - point.dy * 8} L${x + point.dx * 8} ${y + point.dy * 8}`,
            stroke: "#6f8fa8",
            "stroke-width": 3,
            "stroke-linecap": "round",
          },
          ramp,
        );
      }
      for (const [x, y] of [
        [150, 250],
        [470, 262],
        [320, 300],
      ])
        el(
          "path",
          {
            d: `M${x} ${y - 9}l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z`,
            fill: "var(--card2)",
            stroke: INK,
            "stroke-width": 1.6,
            "stroke-linejoin": "round",
          },
          ramp,
        );
    }
    const heightLines = el("g", { filter: "url(#wob)" });
    el(
      "line",
      { x1: 612, y1: 70, x2: 612, y2: FLOOR_Y, stroke: INK, "stroke-width": 1.6 },
      heightLines,
    );
    for (let y = FLOOR_Y; y >= 70; y -= 46)
      el("line", { x1: 605, y1: y, x2: 619, y2: y, stroke: INK, "stroke-width": 1.6 }, heightLines);
    inkTxt(612, 58, "height", { "font-size": 17 }, heightLines);
    startLine = el("line", {
      x1: 40,
      x2: 600,
      y1: 0,
      y2: 0,
      stroke: "var(--acc)",
      "stroke-width": 2,
      "stroke-dasharray": "7 6",
      "stroke-linecap": "round",
      opacity: 0,
    });
    marks = el("g", {});
    const rampTarget = el("path", {
      d: rampPath,
      fill: "none",
      stroke: "transparent",
      "stroke-width": 60,
      "pointer-events": "stroke",
      style: "cursor:pointer",
    });
    rampTarget.addEventListener("click", place);
    ball = el("g", { filter: "url(#wob)", opacity: 0 });
    const body = el("g", {}, ball);
    ball._body = body;
    el("circle", { r: BALL_RADIUS, fill: "var(--bal)" }, body);
    el(
      "circle",
      {
        cx: 5,
        cy: 5,
        r: BALL_RADIUS - 1,
        fill: "url(#tone)",
        opacity: 0.5,
        "clip-path": "url(#ballClip)",
      },
      body,
    );
    ballSpin = el(
      "path",
      {
        d: `M${-BALL_RADIUS + 2} 0 H${BALL_RADIUS - 2}`,
        stroke: INK,
        "stroke-width": 1.6,
        "stroke-linecap": "round",
        opacity: 0.7,
      },
      body,
    );
    el("circle", { r: BALL_RADIUS, fill: "none", stroke: INK, "stroke-width": 2.6 }, body);
    el(
      "path",
      {
        d: "M-8 -5 q2 -5 7 -7",
        fill: "none",
        stroke: "#fff",
        "stroke-width": 3,
        "stroke-linecap": "round",
      },
      body,
    );
    state.heatTag = el("g", { opacity: 0 });
    el(
      "rect",
      {
        x: 240,
        y: 180,
        width: 160,
        height: 34,
        rx: 17,
        fill: "var(--card2)",
        stroke: INK,
        "stroke-width": 2,
      },
      state.heatTag,
    );
    state.heatTxt = inkTxt(320, 203, "", { "font-size": 20 }, state.heatTag);
    state.heatLines = el("g", { opacity: 0, filter: "url(#wob)" });
    for (const x of [236, 272, 368, 404])
      el(
        "path",
        {
          d: `M${x} 352 q6 -8 0 -16 q-6 -8 0 -16 q6 -8 0 -16`,
          fill: "none",
          stroke: "var(--bal)",
          "stroke-width": 2.4,
          "stroke-linecap": "round",
        },
        state.heatLines,
      );
    state.hint = inkTxt(320, 200, "Tap anywhere on the ramp to put the ball there", {
      "font-size": 21,
      fill: "var(--soft)",
    });
    fxG = el("g", { "pointer-events": "none" });
    drawBall();
  }

  // the ball's clip for its dot shading
  function ballClip() {
    sv.querySelector("defs").insertAdjacentHTML(
      "beforeend",
      `<clipPath id="ballClip"><circle r="${BALL_RADIUS}"/></clipPath>`,
    );
  }

  /** Where the ball's centre sits when it touches the ramp at s. @param {number} s */
  function ballPosition(s) {
    const point = trackAt(s);
    let nx = point.dy,
      ny = -point.dx;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    return { x: point.x + nx * (BALL_RADIUS + 2), y: point.y + ny * (BALL_RADIUS + 2), p: point };
  }

  /** Put the ball where it is now, rolled round by how far it has travelled. */
  function drawBall() {
    if (state.s == null) {
      ball.setAttribute("opacity", 0);
      return;
    }
    const where = ballPosition(state.s);
    ball.setAttribute("transform", `translate(${where.x} ${where.y})`);
    ball.setAttribute("opacity", 1);
    ballSpin.setAttribute(
      "transform",
      `rotate(${(((state.s / BALL_RADIUS) * 180) / Math.PI) % 360})`,
    );
    state.bx = where.x;
    state.by = where.y;
  }

  // height above the lowest point of the ramp
  const lowY = Math.max(...points.map((point) => point[1]));
  const heightAt = (s) => lowY - trackAt(s).y;
  keep(
    () => state,
    [
      "lensUnlocked",
      "guessedTrack",
      "askedWhere",
      "seenGalileo",
      "countAsked",
      "askedWarm",
      "askedSound",
      "askedSlip",
    ],
  );

  // ---- One obvious next step ----
  /** @type {any} */ (window).toolHints = [
    [/let go/i, "bgo"],
    [/feel/i, "bfeel"],
    [/listen/i, "blisten"],
    [/energy lens|row by row/i, "blens"],
    [/bumpy/i, "t2"],
    [/slippery/i, "t3"],
  ];
  /** @type {any} */ (window).nextTool = () => {
    if (state.run || state.s == null) return null; // rolling, or he still has to place the ball
    if (!state.stopped) return "bgo";
    if (!state.felt) return "bfeel";
    if (!state.heard) return "blisten";
    if (state.lensUnlocked && !state.lensOn) return "blens";
    return { smooth: "t2", bumpy: "t3", slippery: "t1" }[state.track];
  };

  /**
   * Start (or start over) with no ball placed. Choosing a track also calls this;
   * what he's found out so far is kept.
   * @param {string} [keepTrack]  the track to use (defaults to smooth)
   */
  function reset(keepTrack) {
    cancelAnimationFrame(frame);
    const firstTime = !state;
    document.body.classList.remove("acting");
    state = {
      track: keepTrack || "smooth",
      s: null,
      v: 0,
      run: false,
      E0: 0,
      peaks: 0,
      stopped: false,
      lensOn: state && state.lensOn,
      lensUnlocked: state && state.lensUnlocked,
      guessedTrack: (state && state.guessedTrack) || {},
      askedWhere: state && state.askedWhere,
      seenGalileo: state && state.seenGalileo,
      countAsked: state && state.countAsked,
      askedWarm: state && state.askedWarm,
      askedSound: state && state.askedSound,
      askedSlip: state && state.askedSlip,
      felt: false,
      heard: false,
    };
    if (firstTime) restore(state);
    ["t1", "t2", "t3"].forEach((id, i) =>
      $(id).classList.toggle("on", ["smooth", "bumpy", "slippery"][i] === state.track),
    );
    $("bgo").disabled = true;
    $("bfeel").disabled = true;
    $("blisten").disabled = true;
    $("ask").hidden = true;
    busy = false;
    document.body.classList.remove("asking");
    build();
    ballClip();
    updateLens();
    if (!state.lensUnlocked)
      say(
        "Here's a fun one. Tap somewhere on the ramp to put the ball there. Up high, down low, wherever you like.",
      );
    else
      say(
        `A ${TRACK_NAME[state.track]} track this time. Put the ball somewhere and let's see what happens.`,
      );
  }

  // ---- Placing the ball ----
  /** Put the ball where he tapped on the ramp (not right at the bottom), with a little drop. @param {MouseEvent} event */
  function place(event) {
    if (state.run) return;
    if (busy) return nudge();
    const tap = svgPt(event),
      x = tap.x,
      y = tap.y;
    ring(x, y);
    let nearest = 0,
      nearestDistance = 1e9;
    for (let i = 0; i <= SAMPLES; i++) {
      const distance = Math.hypot(points[i][0] - x, points[i][1] - y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = i;
      }
    }
    let s = distances[nearest];
    if (heightAt(s) < 25)
      return say(
        "That's right at the bottom. It wouldn't roll anywhere from there! Try somewhere higher up.",
      );
    s = Math.min(Math.max(s, 22), LENGTH - 22);
    state.s = s;
    state.v = 0;
    state.peaks = 0;
    state.stopped = false;
    state.E0 = GRAVITY * heightAt(s);
    marks.innerHTML = "";
    state.heatTag.setAttribute("opacity", 0);
    state.heatLines.setAttribute("opacity", 0);
    const startY = trackAt(s).y;
    startLine.setAttribute("y1", startY);
    startLine.setAttribute("y2", startY);
    state.hint.setAttribute("opacity", 0);
    drawBall();
    updateLens();
    // drop it in: a little fall, a squash, a PLOP
    const dropX = state.bx,
      dropY = state.by;
    tween(
      330,
      (t) => {
        const u = Math.min(1, t / 0.7);
        ball.setAttribute("transform", `translate(${dropX} ${dropY - 34 * (1 - u * u)})`);
        squash(ball, t < 0.7 ? -0.08 : t < 0.85 ? 0.22 : 0.08);
      },
      () => {
        squash(ball, 0);
        startLine.setAttribute("opacity", 1);
        sfx(dropX + (dropX > 320 ? -46 : 46), dropY - 26, "PLOP", dropX > 320 ? -8 : 8, 24);
        $("bgo").disabled = false;
        say("Nice spot. The dashed line shows how high it starts. Ready? Tap Let go!");
      },
    );
  }

  // ---- Rolling ----
  /** Let go. The first time on each track, he guesses how high it will get first. */
  function letGo() {
    if (state.run || state.s == null) return;
    if (busy) return nudge();
    if (!state.guessedTrack[state.track]) {
      return ask(
        `How high up the other side will it get on the ${TRACK_NAME[state.track]} track?`,
        [
          ["higher", "higher than it started"],
          ["same", "just as high"],
          ["lower", "not as high"],
          ["unsure", "not sure"],
        ],
        `Rolled on the ${TRACK_NAME[state.track]} track`,
        (guess) => {
          state.guessedTrack[state.track] = guess;
          go();
        },
      );
    }
    go();
  }
  let lastTime = 0,
    lastTrail = 0,
    lastDraw = 0;
  const FRAME_MS = 1000 / 24;

  function go() {
    state.run = true;
    $("bgo").disabled = true;
    $("bfeel").disabled = true;
    $("blisten").disabled = true;
    document.body.classList.add("acting");
    say("Here it goes… watch where it turns around.");
    sfx(
      state.bx + (state.bx > 320 ? -40 : 40),
      state.by - 34,
      "WHOOSH",
      state.bx > 320 ? 8 : -8,
      28,
    );
    state.t0 = performance.now();
    lastTime = performance.now();
    lastDraw = 0;
    frame = requestAnimationFrame(roll);
  }

  /**
   * One animation frame of rolling: 8 small physics steps, then a redraw at 24 fps.
   * Each time the ball turns around, markTurn() draws a line at that height.
   * @param {number} now
   */
  function roll(now) {
    // once the rolls he compares are done, skip the long wobble: the ball settles at the bottom
    if (state.peaks >= ROLLS_BEFORE_SETTLE[state.track] && !state.settling) return settle();
    let dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    const substeps = 8;
    dt /= substeps;
    for (let i = 0; i < substeps; i++) {
      const point = trackAt(state.s),
        slope = -point.dy,
        cos = Math.abs(point.dx);
      const pull = -GRAVITY * slope,
        rub = FRICTION[state.track] * GRAVITY * Math.max(cos, 0.25);
      if (Math.abs(state.v) < 3 && Math.abs(pull) < rub) {
        state.v = 0;
        break;
      }
      const accel = pull - Math.sign(state.v || pull) * rub;
      const speedBefore = state.v;
      state.v += accel * dt;
      if (speedBefore && Math.sign(state.v) !== Math.sign(speedBefore) && Math.abs(pull) > rub) {
        markTurn();
      }
      state.s += state.v * dt;
      if (state.s < 4) {
        state.s = 4;
        state.v = Math.abs(state.v) * 0.2;
      }
      if (state.s > LENGTH - 4) {
        state.s = LENGTH - 4;
        state.v = -Math.abs(state.v) * 0.2;
      }
    }
    // drawn "on twos" like a cartoon, so the motion reads as hand-drawn
    if (now - lastDraw >= FRAME_MS) {
      lastDraw = now;
      drawBall();
      updateLens();
      if (Math.abs(state.v) > 260 && now - lastTrail > 260) {
        lastTrail = now;
        trail();
      }
    }
    const still =
      state.v === 0 &&
      Math.abs(GRAVITY * trackAt(state.s).dy) <
        FRICTION[state.track] * GRAVITY * Math.max(Math.abs(trackAt(state.s).dx), 0.25);
    if (still || performance.now() - state.t0 > 40000) {
      state.run = false;
      state.v = 0;
      drawBall();
      updateLens();
      document.body.classList.remove("acting");
      stopped();
      return;
    }
    frame = requestAnimationFrame(roll);
  }
  const ROLLS_BEFORE_SETTLE = { smooth: 4, bumpy: 4, slippery: 8 };
  const lowestPos = distances[points.findIndex((p) => p[1] === lowY)];

  /** After the rolls he compares, glide the ball to the bottom instead of a long wobble. */
  function settle() {
    state.settling = true;
    const from = state.s,
      start = performance.now(),
      SETTLE_MS = 900;
    (function glide(now) {
      const t = Math.min(1, (now - start) / SETTLE_MS),
        eased = 1 - Math.pow(1 - t, 3);
      state.s = from + (lowestPos - from) * eased;
      state.v = 0;
      if (now - lastDraw >= FRAME_MS || t >= 1) {
        lastDraw = now;
        drawBall();
        updateLens();
      }
      if (t < 1) frame = requestAnimationFrame(glide);
      else {
        state.run = false;
        state.settling = false;
        document.body.classList.remove("acting");
        stopped();
      }
    })(start);
  }

  // speed lines trailing the ball
  function trail() {
    const point = trackAt(state.s),
      dir = Math.sign(state.v),
      lines = el("g", {}, fxG);
    let nx = point.dy,
      ny = -point.dx;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    for (const offset of [-9, 0, 9]) {
      const x = state.bx + nx * offset - point.dx * dir * (BALL_RADIUS + 6),
        y = state.by + ny * offset - point.dy * dir * (BALL_RADIUS + 6),
        length = 18 + Math.abs(offset) * -1 + 12;
      el(
        "line",
        {
          x1: x,
          y1: y,
          x2: x - point.dx * dir * length,
          y2: y - point.dy * dir * length,
          stroke: INK,
          "stroke-width": 1.8,
          "stroke-linecap": "round",
        },
        lines,
      );
    }
    const start = performance.now();
    (function fade(now) {
      const t = Math.min(1, (Math.floor((now - start) / FPS2) * FPS2) / 300);
      lines.setAttribute("opacity", 1 - t);
      if (t < 1) requestAnimationFrame(fade);
      else lines.remove();
    })(start);
  }

  /** Mark where the ball turned around ("roll 1", "roll 2"…). */
  function markTurn() {
    state.peaks++;
    const point = trackAt(state.s);
    if (state.peaks > 8) return;
    const turnMark = el("g", { filter: "url(#wob)" }, marks);
    el(
      "line",
      {
        x1: point.x - 18,
        x2: point.x + 18,
        y1: point.y,
        y2: point.y,
        stroke: "var(--acc)",
        "stroke-width": 3,
        "stroke-linecap": "round",
      },
      turnMark,
    );
    if (state.peaks <= 4)
      inkTxt(
        point.x + (point.x > 320 ? -46 : 46),
        point.y + 6,
        "roll " + state.peaks,
        { fill: "var(--acc)", "font-size": 18 },
        turnMark,
      );
  }

  // ---- After it stops ----
  /** The ball has stopped: ask how high it got, then open up feel and listen. */
  function stopped() {
    state.stopped = true;
    $("bfeel").disabled = false;
    $("blisten").disabled = false;
    if (state.lensUnlocked) $("blens").hidden = false;
    if (!state.askedWhere) {
      state.askedWhere = true;
      ask(
        "It stopped! Look at roll 1 and the dashed line. How high did the ball get?",
        [
          ["lower", "not as high as it started"],
          ["same", "just as high"],
          ["higher", "higher than it started"],
          ["unsure", "not sure"],
        ],
        "Roll 1 compared with the start",
        () => {
          say(
            "Have a close look: roll 1 sits a little under the dashed line, and every roll after it came back a bit lower still.",
          );
          setTimeout(() => {
            if (busy) return;
            ask(
              "Each roll was a bit lower, and now it's stopped. So where did all that go-power go?",
              [
                ["vanish", "it just disappeared"],
                ["track", "into the track"],
                ["air", "into the air"],
                ["unsure", "not sure"],
              ],
              "Where did the go-power go?",
              () => {
                say(
                  "Ooh, interesting idea! Be a detective and check it: feel the track, or listen closely.",
                );
                if (!state.seenGalileo) {
                  state.seenGalileo = true;
                  queueAside(
                    "past",
                    "Back in time · the 1600s",
                    "Galileo rolled balls down ramps just like this one. He noticed they never quite came back up as high as they started, and he wondered what a perfectly smooth ramp would do.",
                  );
                }
                queueAside(
                  "now",
                  "Real world",
                  "Ever noticed the first hill of a roller coaster is always the tallest one? There's a reason, and you're getting close to it.",
                );
              },
            );
          }, 3400);
        },
      );
    } else if (state.track === "slippery" && !state.askedSlip) {
      state.askedSlip = true;
      think(
        "That took ages to stop!",
        "Why do you think it kept going so long on this track?",
        [
          [
            "slip",
            "it's slippery, so less rubbing",
            "Nice. You can check: tap Feel track and see if it got as warm as before.",
          ],
          [
            "heavy",
            "the ball got faster",
            "Hmm, it started from the same kind of spot. Feel the track and see if anything's different this time.",
          ],
          [
            "air",
            "less air in the way",
            "Could be part of it! Feel the track too, and see how warm it got.",
          ],
          [
            "unsure",
            "not sure yet",
            "That's fine. Feel the track and compare it with the smooth one.",
          ],
        ],
        "Why the slippery track kept going",
      );
    } else say("Stopped. Now feel the track, or listen.");
  }

  /** Feel the track: a little warmer, more on bumpy, barely on slippery. */
  function feel() {
    if (!state.stopped) return;
    state.felt = true;
    state.heatTxt.textContent =
      state.track === "slippery"
        ? "barely warmer"
        : state.track === "bumpy"
          ? "a bit warmer"
          : "a tiny bit warmer";
    state.heatTag.setAttribute("opacity", 1);
    tween(
      500,
      (t) => state.heatLines.setAttribute("opacity", t),
      () => {},
    );
    if (!state.askedWarm) {
      state.askedWarm = true;
      think(
        "Feel that? The track is a tiny bit warmer than before.",
        "Where could that warmth come from?",
        [
          [
            "track",
            "the ball rubbing on the track",
            "Ooh, rubbing! Try it: rub your hands together fast, and notice what you feel.",
          ],
          [
            "air",
            "the air around it",
            "Could be! Keep that idea in your notebook, and try Listen next.",
          ],
          [
            "vanish",
            "out of nowhere",
            "Hmm, can warmth pop up out of nowhere? Rub your hands together fast and see if that gives you a clue.",
          ],
          [
            "unsure",
            "not sure yet",
            "That's fine. Try rubbing your hands together fast and see what you feel.",
          ],
        ],
        "Where did the warmth come from?",
        unlock,
      );
    } else {
      say("Warmer again. Listen too.");
      unlock();
    }
  }

  /** Listen: the rumble was sound, another place the energy went. */
  function listen() {
    if (!state.stopped) return;
    state.heard = true;
    sfx(320, 330, "rumble rumble…", -3, 24);
    if (!state.askedSound) {
      state.askedSound = true;
      think(
        "While it rolled, it made a quiet rumbling sound.",
        "Where did that sound come from?",
        [
          [
            "shake",
            "the ball shaking the track",
            "Here's a test: hum, and put your fingers on your throat. Feel the buzz? Sounds come from things shaking.",
          ],
          [
            "ball",
            "the ball itself",
            "Try this: hum with your fingers on your throat. Feel the buzz? Sounds come from things shaking.",
          ],
          [
            "air",
            "the air",
            "Air carries sound to your ears! Hum with your fingers on your throat. Feel the buzz? That's where it starts.",
          ],
          [
            "unsure",
            "not sure yet",
            "Try this: hum with your fingers on your throat. Feel the buzz? Sounds come from things shaking.",
          ],
        ],
        "Where did the sound come from?",
        unlock,
      );
    } else {
      say("Rumble rumble. Same sound again. Hmm.");
      unlock();
    }
  }

  /** Once he's felt and listened, Volt names it "energy" and offers the energy lens. */
  function unlock() {
    if (state.lensUnlocked) return;
    state.lensUnlocked = true;
    const askWhenQuiet = () => {
      if (busy || document.body.classList.contains("acting")) return setTimeout(askWhenQuiet, 500);
      say(
        "Scientists have one word for go-power in all its forms: energy. Height, moving, warmth and sound are all kinds of it. Want a lens that shows it?",
        [["Show me the energy lens", () => toggleLens(true), 1]],
      );
      $("blens").hidden = false;
    };
    setTimeout(askWhenQuiet, 1400);
  }

  // ---- Energy lens ----
  /** @param {boolean} [show] */
  function toggleLens(show) {
    state.lensOn = show === undefined ? !state.lensOn : show;
    $("lens").hidden = !state.lensOn;
    $("blens").classList.toggle("on", !!state.lensOn);
    updateLens();
    if (state.lensOn && !state.countAsked) {
      state.countAsked = true;
      say("Count all the blocks at the start. Then count all the blocks right now.", [
        ["I counted!", counted, 1],
      ]);
    }
  }

  /** After he's counted the blocks: did any vanish? */
  function counted() {
    think(
      "Nice counting.",
      "What did you notice?",
      [
        [
          "sameN",
          "same number of blocks",
          "Hmm! Try a bumpy or super-slippery track and count again, to see if it happens every time.",
        ],
        [
          "fewer",
          "fewer blocks now",
          "Count once more, and don't forget the warmth and sound rows. Then try another track.",
        ],
        [
          "more",
          "more blocks now",
          "Count once more, row by row. Then try another track and count again.",
        ],
        [
          "unsure",
          "not sure yet",
          "Take your time. Count the start, then right now, row by row. Then try another track.",
        ],
      ],
      "Counting energy blocks",
      () => {
        queueAside(
          "past",
          "Back in time · the 1840s",
          "James Joule spun a paddle in a tub of water and measured the water getting warmer. He found that the same amount of movement always made the same amount of warmth.",
        );
      },
    );
  }

  /**
   * Share 10 blocks out between the parts in proportion, rounding so they add up
   * to exactly 10 (largest remainders get the spare blocks).
   * @param {[string, number][]} parts
   */
  function toTenBlocks(parts) {
    const total = parts.reduce((a, b) => a + b[1], 0) || 1,
      scaled = parts.map(([k, v]) => /** @type {[string, number]} */ ([k, (v * 10) / total]));
    const whole = scaled.map(
      ([k, v]) => /** @type {[string, number, number]} */ ([k, Math.floor(v), v - Math.floor(v)]),
    );
    let left = 10 - whole.reduce((a, b) => a + b[1], 0);
    [...whole]
      .sort((a, b) => b[2] - a[2])
      .forEach((part) => {
        if (left > 0) {
          part[1]++;
          left--;
        }
      });
    return whole;
  }

  /** The lens rows' HTML for these parts. @param {[string, number][]} parts */
  function lensRows(parts) {
    const LABEL = { up: "up high", moving: "moving", warm: "warmth", sound: "sound" };
    return toTenBlocks(parts)
      .map(
        ([k, n]) =>
          `<div class="row"><b>${LABEL[k]}</b><span class="blk">${n ? Array(n).fill(`<i style="background:${BLOCK_COLOUR[k]}"></i>`).join("") : "<em>none</em>"}</span></div>`,
      )
      .join("");
  }
  let lastNowRows = "";

  /** "At the start" and "now" rows: up high, moving, warmth and sound. */
  function updateLens() {
    if (!state.lensOn || !state.E0) {
      $("l0").innerHTML = state.E0 ? "" : '<em class="lab">Put the ball on the ramp first.</em>';
      $("l1").innerHTML = "";
      lastNowRows = "";
      return;
    }
    const upHigh = GRAVITY * heightAt(state.s),
      moving = 0.5 * state.v * state.v,
      heat = Math.max(0, state.E0 - upHigh - moving);
    $("l0").innerHTML = lensRows([
      ["up", state.E0],
      ["moving", 0],
      ["warm", 0],
      ["sound", 0],
    ]);
    const nowRows = lensRows([
      ["up", upHigh],
      ["moving", moving],
      ["warm", heat * 0.85],
      ["sound", heat * 0.15],
    ]);
    if (nowRows !== lastNowRows) {
      $("l1").innerHTML = nowRows;
      lastNowRows = nowRows;
    }
  }

  // ---- Tools ----
  /** @param {string} track */
  function setTrack(track) {
    if (state.run) return;
    if (busy) return nudge();
    reset(track);
  }
  $("bgo").onclick = letGo;
  $("bfeel").onclick = feel;
  $("blisten").onclick = listen;
  $("blens").onclick = () => toggleLens();
  $("breset").onclick = () =>
    confirmReset(() => {
      state = null;
      clearLog();
      $("lens").hidden = true;
      $("blens").hidden = true;
      $("blens").classList.remove("on");
      reset();
    });
  $("t1").onclick = () => setTrack("smooth");
  $("t2").onclick = () => setTrack("bumpy");
  $("t3").onclick = () => setTrack("slippery");
  reset();
}

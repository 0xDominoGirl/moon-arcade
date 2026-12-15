"use strict";

// All times in milliseconds, horizontal distances in block widths.
const openStash = (() => {
  const tiers = [
    { id: "SOL", name: "Solana", max: 799, time: "Under 0.8s", mult: 10, color: "#47ec9a", shade: "#129965" },
    { id: "POL", name: "Polygon", max: 1999, time: "0.8–2s", mult: 5, color: "#ce91ff", shade: "#7936c8" },
    { id: "TRX", name: "TRON", max: 7999, time: "2–8s", mult: 3, color: "#ff4768", shade: "#b80d50" },
    { id: "ETH", name: "Ethereum", max: 15000, time: "8–15s", mult: 2, color: "#829dff", shade: "#424fc1" },
    { id: "BTC", name: "Bitcoin", max: Infinity, time: "Over 15s", mult: 1, color: "#ffae44", shade: "#cd5b13" },
  ];
  const genesis = { id: "GENESIS", mult: 1, color: "#d3a1ff", shade: "#7647c4" };
  const pending = { ...genesis, id: "TX" };
  const tierFor = (ms) => tiers.find((t) => ms <= t.max);
  const seconds = (ms) => (ms / 1000).toFixed(3).replace(/0$/, "") + "s";
  const flight = 180;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  // Each seam supports all the mass above it. Equal masses let us use the
  // average of their centers, constrained to the actual contact patch.
  function stability(blocks) {
    let sum = 0,
      margin = Infinity,
      pivot = 0,
      dir = 1;
    for (let i = blocks.length - 1; i >= 0; i--) {
      const x = blocks[i].x;
      sum += x;
      const center = sum / (blocks.length - i);
      const below = blocks[i - 1]?.x ?? 0;
      const radius = i ? 0.5 : 0.85;
      const left = center - Math.max(x - 0.5, below - radius);
      const right = Math.min(x + 0.5, below + radius) - center;
      if (Math.min(left, right) < margin) {
        margin = Math.min(left, right);
        pivot = i;
        dir = left < right ? -1 : 1;
      }
    }
    return { margin, pivot, dir };
  }

  const sheet = new Image(),
    moon = new Image(),
    sad = new Image();
  sheet.src = "assets/stash.png";
  sad.src = "assets/stashsad.png";
  moon.src = "assets/stashmoon.png";
  function sprite(c, crop, x, y, w, h) {
    if (sheet.naturalWidth) c.drawImage(sheet, ...crop, x - w / 2, y, w, h);
  }
  const crane = [90, 96, 1072, 420],
    pad = [87, 625, 1080, 160];
  const astronaut = [308, 879, 190, 302];

  // Bitmap type for the crates keeps all tickers legible at small sizes.
  const glyphs = {
    A: [14, 27, 27, 31, 27, 27, 27],
    B: [30, 27, 27, 30, 27, 27, 30],
    C: [15, 24, 24, 24, 24, 24, 15],
    E: [31, 24, 24, 30, 24, 24, 31],
    G: [15, 24, 24, 27, 27, 27, 15],
    H: [27, 27, 27, 31, 27, 27, 27],
    I: [15, 6, 6, 6, 6, 6, 15],
    L: [24, 24, 24, 24, 24, 24, 31],
    N: [27, 27, 31, 31, 31, 27, 27],
    O: [14, 27, 27, 27, 27, 27, 14],
    P: [30, 27, 27, 30, 24, 24, 24],
    R: [30, 27, 27, 30, 28, 30, 27],
    S: [15, 24, 24, 14, 3, 3, 30],
    T: [63, 12, 12, 12, 12, 12, 12],
    X: [27, 27, 14, 4, 14, 27, 27],
  };
  function type(c, word, x, y, size) {
    for (const ch of word) {
      glyphs[ch].forEach((bits, row) => {
        for (let j = 0; j < 6; j++) if (bits & (32 >> j)) c.fillRect(x + j * size, y + row * size, size, size);
      });
      x += size * 6;
    }
  }
  function icon(c, id) {
    const ink = "#1b0b32";
    function path(points, fill, line) {
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(x, y));
      c.closePath();
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (line) {
        c.lineWidth = 1.6;
        c.strokeStyle = line;
        c.stroke();
      }
    }
    if (id === "SOL") {
      for (let i = 0; i < 3; i++) {
        const y = 2 + 5 * i,
          d = i === 1 ? -3 : 3;
        path(
          [
            [3 + d / 2, y],
            [17 + d / 2, y],
            [17 - d / 2, y + 3.5],
            [3 - d / 2, y + 3.5],
          ],
          ink,
        );
      }
    } else if (id === "ETH") {
      path(
        [
          [10, 0],
          [4, 10],
          [10, 13],
          [16, 10],
        ],
        "#ffffff",
      );
      path(
        [
          [10, 0],
          [10, 13],
          [16, 10],
        ],
        "#c1d3ff",
      );
      path(
        [
          [4, 11],
          [10, 14.5],
          [16, 11],
          [10, 19],
        ],
        "#fff",
      );
    } else if (id === "POL") {
      for (const [x, y] of [
        [5, 8],
        [14, 12],
      ])
        path(
          [
            [x, y - 5],
            [x - 4.5, y - 2.5],
            [x - 4.5, y + 2.5],
            [x, y + 5],
            [x + 4.5, y + 2.5],
            [x + 4.5, y - 2.5],
          ],
          null,
          ink,
        );
    } else if (id === "TRX") {
      path(
        [
          [1, 1],
          [15, 4],
          [19, 8],
          [8, 19],
        ],
        null,
        "#fff",
      );
      path(
        [
          [1, 1],
          [11, 9],
          [15, 4],
          [11, 9],
          [19, 8],
          [11, 9],
          [8, 19],
          [11, 9],
        ],
        null,
        "#fff",
      );
    } else if (id === "BTC") {
      c.translate(10, 10);
      c.rotate(0.23);
      c.fillStyle = ink;
      type(c, "B", -8, -7, 2);
      for (const x of [-5, 0]) c.fillRect(x, -10, 2, 20);
      for (const y of [-7, 5]) c.fillRect(-9, y, 5, 2);
    } else {
      path(
        [
          [13, 0],
          [6, 2],
          [2, 7],
          [2, 13],
          [6, 18],
          [14, 18],
          [18, 14],
          [11, 14],
          [7, 10],
          [7, 6],
        ],
        ink,
      );
      c.fillRect(15, 2, 2, 6);
      c.fillRect(13, 4, 6, 2);
    }
  }
  function makeBlock(t) {
    const bitmap = document.createElement("canvas");
    bitmap.width = 480;
    bitmap.height = 108;
    const c = bitmap.getContext("2d");
    c.scale(4, 4);
    function rect(color, x, y, w, h) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    function bevel(color, x, y, w, h) {
      rect(color, x + 2, y, w - 4, h);
      rect(color, x, y + 2, w, h - 4);
    }
    bevel("#190a34", 0, 0, 120, 27);
    bevel(t.shade, 1, 1, 118, 25);
    bevel(t.color, 2, 1, 116, 22);
    rect("#fff7", 4, 1, 112, 2);
    rect("#fff9", 6, 1, 38, 1);
    rect("#24033924", 4, 21, 112, 2);
    rect("#fff5", 2, 4, 1, 15);
    for (const x of [6, 111])
      for (const y of [5, 16]) {
        rect("#22104088", x, y, 3, 3);
        rect("#fff9", x + 1, y, 2, 1);
        rect("#26043388", x + 1, y + 2, 1, 1);
      }
    c.fillStyle = "#1b0b32";
    const size = t === genesis ? 1.5 : 2;
    const start = (120 - t.id.length * 6 * size + (t === pending ? 0 : 24)) / 2;
    type(c, t.id, start, 12 - 3.5 * size, size);
    if (t !== pending) {
      c.translate(start - 24, 2.5);
      icon(c, t.id);
    }
    return bitmap;
  }
  for (const t of [...tiers, genesis, pending]) t.art = makeBlock(t);
  function brick(c, t, x, y, w, h, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.drawImage(t.art, -w * 0.5, -h * 0.5, w, h + 0.5);
    c.restore();
  }

  // Static scenery is rasterized once per resize on a coarse pixel grid.
  function scenery(w, h, layerName = "scene") {
    const orbit = layerName === "stars";
    const terrain = layerName === "terrain";
    const ridge = layerName === "ridge";
    const bg = document.createElement("canvas");
    bg.height = terrain ? 350 : 240;
    bg.width = Math.round((240 * w) / h);
    const c = bg.getContext("2d"),
      W = bg.width;
    let seed = orbit ? 422 : 71;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    function rect(color, x, y, dx, dy) {
      c.fillStyle = color;
      c.fillRect(Math.floor(x), Math.floor(y), dx, dy);
    }
    const sky = c.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, "#10071e");
    sky.addColorStop(0.7, orbit ? "#221245" : "#1b0831");
    sky.addColorStop(1, orbit ? "#10071e" : "#421461");
    rect(sky, 0, 0, W, 240);
    for (let i = 0; i < W * (orbit ? 0.33 : 0.16); i++) {
      const x = rand() * W,
        y = rand() * (orbit ? 240 : 209);
      rect("#ba82e788", x, y, 1, 1);
      if (i % 6 === 0 && x > 5 && x < W - 5 && (x > W * 0.57 || y > 188)) {
        const col = i % 12 ? "#ffda88" : "#d0a3ff";
        rect(col, x - 1, y, 3, 1);
        rect(col, x, y - 2, 1, 5);
        rect("#fff", x, y, 1, 1);
      }
    }
    if (orbit) return bg;
    if (terrain || ridge) c.clearRect(0, 0, W, bg.height);
    for (let layer = 0; layer < 2; layer++) {
      const colors = layer ? ["#30114f", "#45196a", "#642787"] : ["#4f1f78", "#692e94", "#8a43bd"];
      let noise = 0;
      for (let x = 0; x < W; x++) {
        noise = clamp(noise + rand() * 1.5 - 0.75, -3, 3);
        const k = x + layer * 36;
        const y = 203 + layer * 9 + noise - 13 * Math.cos(k / 22) - 6 * Math.sin(k / 10) - 4 * Math.cos(k / 7);
        rect(colors[0], x, y, 1, ridge ? bg.height : 70);
        const slope = Math.sin(k / 22) - Math.cos(k / 10);
        rect(colors[1], x, y, 1, Math.max(1, Math.floor(5 + slope * 5 + rand() * 3)));
        rect(colors[2], x, y, 1, slope > 0.4 ? 3 : 1);
      }
    }
    if (ridge) return bg;
    for (let y = 211; y < 240; y++) {
      const fill = y < 216 ? "#9f50c7" : y < 224 ? "#8038ae" : y < 232 ? "#652695" : "#481470";
      rect(fill, 0, y, W, 1);
      for (let n = 0; n < W / 14; n++)
        rect(rand() > 0.6 ? "#dfa0fe88" : "#31114980", rand() * W, y, 1 + Math.floor(rand() * 9), 1);
    }
    for (let i = 0; i < W / 10; i++) {
      const x = rand() * W,
        y = 216 + rand() * 25,
        r = Math.ceil(rand() * (y - 211) * 0.25);
      rect("#340c56", x - r, y, 4 * r, 1);
      for (let j = 0; j < r; j++) {
        const span = Math.floor(r - j * 0.6);
        rect("#271043", x - span, y - j, span * 2, 1);
        rect("#531a83", x - span, y - j, span, 1);
        rect("#a74ed4", x - span, y - j, 1, 1);
      }
    }
    if (terrain) {
      // Shaded lunar rock below the platform in the opening view.
      for (let y = 240; y < bg.height; y++) {
        const depth = (y - 240) / 110;
        rect(depth < 0.09 ? "#37115a" : depth < 0.25 ? "#260f43" : "#1c0b33", 0, y, W, 1);
        for (let j = 0; j < W / 26; j++) {
          rect(rand() > 0.6 ? "#9e57bd28" : "#16092770", rand() * W, y, Math.floor(rand() * 9) + 1, 1);
        }
      }
    }
    return bg;
  }
  function cover() {
    const c = document.querySelector("#stash-cover").getContext("2d");
    c.drawImage(scenery(440, 180), 0, 0, 440, 180);
    if (moon.naturalWidth) c.drawImage(moon, 329, 14, 70, 70);
    sprite(c, pad, 228, 149, 209, 29);
    sprite(c, astronaut, 109, 88, 49, 78);
    [tiers[4], tiers[3], tiers[2], tiers[0]].forEach((t, i) =>
      brick(c, t, [222, 238, 220, 246][i], 138 - 32 * i, 142, 32),
    );
    brick(c, tiers[1], 270, 10, 142, 32, 0.13);
  }
  cover();
  sheet.onload = moon.onload = cover;

  return function openStash(root, note, saveRecord, onGameOver) {
    const legend = tiers
      .map(
        (t) => `<li style="--tier:${t.color}">
      <canvas width="480" height="108" role="img" aria-label="${t.name}"></canvas>
      <span>${t.time}</span><b>×${t.mult}</b><span>${10 * t.mult} pts</span></li>`,
      )
      .join("");
    root.innerHTML = `<section class="stash" data-phase="intro">
      <canvas class="bs-world" aria-hidden="true"></canvas>
      <img class="bs-moon" src="${moon.src}" alt="" draggable="false">
      <div class="bs-start">
        <h2 id="cabinet-title" tabindex="-1">Block Stash</h2>
        <p>Tap to drop a block. Keep the tower balanced.<br>10 points per block. Stack faster to multiply.</p>
        <ul aria-label="Time between landings and points per block">${legend}</ul>
        <button class="bs-btn bs-play">Play</button>
      </div>
      <div class="bs-hud" hidden>
        <div class="bs-stats">
          <strong>Block Stash</strong>
          <div>Height<b class="bs-height"></b></div>
          <div>Score<b class="bs-score"></b></div>
          <div>Fastest<b class="bs-fast"></b></div>
        </div>
        <div class="bs-pace">Last 3 blocks<b></b></div>
        <div class="bs-time"></div>
        <div class="bs-hit" role="status"></div>
        <button class="bs-btn bs-drop">Drop <kbd>Space</kbd></button>
      </div>
      <div class="bs-over" hidden>
        <h2>You Lost!</h2>
        <p>Your tower collapsed.</p>
        <div class="bs-results"></div>
        ${endActions()}
      </div>
    </section>`;
    const $ = (selector) => root.querySelector(selector);
    const stage = $(".stash"),
      canvas = $(".bs-world"),
      c = canvas.getContext("2d");
    const intro = $(".bs-start"),
      hud = $(".bs-hud"),
      over = $(".bs-over");
    const stats = $(".bs-stats"),
      timer = $(".bs-time"),
      popup = $(".bs-hit"),
      pace = $(".bs-pace b");
    intro.querySelectorAll("canvas").forEach((el, i) => el.getContext("2d").drawImage(tiers[i].art, 0, 0));
    $("#cabinet-title").focus({ preventScroll: true });
    const controller = new AbortController(),
      opts = { signal: controller.signal };
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W,
      H,
      bg,
      space,
      terrain,
      ridge,
      portrait,
      frame,
      phase,
      blocks,
      score,
      fastest,
      times,
      spawn,
      drop,
      hit,
      fall,
      hiddenAt;
    function setPhase(value) {
      phase = stage.dataset.phase = value;
      intro.hidden = phase !== "intro";
      hud.hidden = phase !== "play";
      over.hidden = phase !== "over";
    }
    function updateStats() {
      $(".bs-height").textContent = blocks.length + (blocks.length === 1 ? " block" : " blocks");
      $(".bs-score").textContent = score.toLocaleString("en-US");
      $(".bs-fast").textContent = fastest ? seconds(fastest) : "—";
      const avg = times.length === 3 ? tierFor(Math.round((times[0] + times[1] + times[2]) / 3)) : null;
      pace.textContent = avg?.name || "—";
      pace.style.color = avg?.color || "";
    }
    function startRound() {
      blocks = [];
      score = 0;
      fastest = 0;
      times = [];
      hit = fall = drop = null;
      spawn = performance.now();
      setPhase("play");
      updateStats();
      timer.textContent = "0.00s";
      popup.hidden = true;
      $(".bs-drop").focus({ preventScroll: true });
      note();
      redraw();
    }
    function position(now) {
      const period = Math.max(1030, 1970 - Math.floor(blocks.length / 5) * 95);
      // The first pass after every landing is reachable within the SOL window.
      return (
        (blocks.length % 2 ? -1 : 1) *
        1.03 *
        Math.sin(((now - spawn) * Math.PI * 2) / period - (blocks.length ? 1.15 : 0.65))
      );
    }
    function release() {
      const now = performance.now();
      if (phase !== "play" || document.hidden) return;
      if (drop && now >= drop.at + flight) land();
      if (drop || phase !== "play") return;
      drop = { x: position(now), at: now };
      note();
    }
    function land() {
      const at = drop.at + flight,
        ms = Math.round(at - spawn);
      const t = blocks.length ? tierFor(ms) : genesis;
      const prev = blocks.at(-1)?.x || 0;
      const perfect = Math.abs(drop.x - prev) < 0.065;
      const x = perfect ? prev : drop.x;
      const next = { x, t };
      const balance = stability([...blocks, next]);
      if (balance.margin <= 0) {
        // Keep the score and the actual stack intact. Only the three lowest
        // blocks survive the disintegration wave and hit the platform.
        const missed = { x, t: pending };
        const cascade = blocks.length >= 5;
        const debris = cascade ? blocks.slice(0, 3) : [...blocks, missed];
        const layers = cascade ? [...blocks.slice(Math.max(3, blocks.length - 20)), missed] : [];
        fall = { at, ...balance, debris, layers, impact: cascade ? 0.96 : 0 };
        setPhase("fall");
        note("shift");
        return;
      }
      if (blocks.length) {
        fastest = fastest ? Math.min(fastest, ms) : ms;
        times.push(ms);
        if (times.length > 3) times.shift();
        saveRecord("stashFast", fastest, true);
      }
      blocks.push(next);
      score += 10 * t.mult;
      saveRecord("stash", score);
      saveRecord("stashHeight", blocks.length);
      updateStats();
      popup.style.color = t.color;
      popup.innerHTML = `<span>${t === genesis ? "Genesis" : seconds(ms) + " " + t.id + " ×" + t.mult}</span>
        <b style="background:${t.color}">+${10 * t.mult} pts</b>${perfect ? "<small>Perfect!</small>" : ""}`;
      popup.hidden = false;
      hit = { at, gap: hit ? at - hit.at : Infinity, perfect, delta: x - prev, margin: balance.margin };
      spawn = at;
      drop = null;
      note(perfect ? "win" : "correct");
    }
    function finish() {
      $(".bs-results").innerHTML = stats.innerHTML;
      if (fastest) $(".bs-results .bs-fast").textContent += " " + tierFor(fastest).id;
      setPhase("over");
      $(".bs-again").focus({ preventScroll: true });
      onGameOver(score);
    }

    // The aiming point stays put. Each landing contributes exactly one block
    // of camera travel, even when a second block lands during the easing.
    function cameraLag(elapsed) {
      if (reduced || elapsed >= 360) return 0;
      const t = clamp(elapsed / 360, 0, 1);
      return 1 - t * t * (3 - 2 * t);
    }

    function drawLandscape(aim, travel, floorY) {
      const skyShift = Math.round(travel * 0.13) % H;
      c.drawImage(space, 0, skyShift - H, W, H);
      c.drawImage(space, 0, skyShift, W, H);
      // The hills recede more slowly than the launch pad. Draw the rock
      // face down to the moving foreground so no horizon edge is exposed.
      const unit = H / 240;
      for (const speed of [0.37, 0.65]) {
        const line = Math.round(aim + travel * speed + H * (speed === 0.37 ? 0.07 : 0.145));
        if (line > H + 40 * unit) continue;
        const back = speed === 0.37;
        c.globalAlpha = back ? 0.72 : 1;
        c.save();
        if (back) {
          c.translate(W, 0);
          c.scale(-1, 1);
        }
        c.fillStyle = "#30114f";
        c.fillRect(0, line, W, H);
        c.drawImage(ridge, 0, line - H, W, H + 1);
        c.restore();
        c.globalAlpha = 1;
      }
      const floor = Math.round(floorY);
      if (floor < H + 56 * unit)
        c.drawImage(terrain, 0, 155, terrain.width, 195, 0, floor - 56 * unit, W, 195 * unit);
    }

    function ease(t) {
      const p = clamp(t, 0, 1);
      return p * p * (3 - 2 * p);
    }

    function drawScene(now) {
      const demo = phase === "intro",
        end = phase === "over" || phase === "fall";
      const time = now / 1000;
      const width = demo
        ? portrait
          ? Math.min(W * 0.307, H * 0.168)
          : Math.min(W * 0.189, H * 0.343)
        : portrait
          ? Math.min(W * 0.307, H * 0.22)
          : Math.min(W * 0.18, H * 0.25);
      const age = end ? (now - fall.at) / 1000 : 0;
      const blockHeight = demo ? width * 0.223 : Math.min(width * 0.223, H * 0.046);
      // Track the break down the tower at gameplay scale. Short stacks
      // fall straight away. Reduced motion goes directly to the resting pose.
      const zoom = !end ? 0 : reduced ? 1 : fall.impact ? ease((age - 0.18) / (fall.impact - 0.18)) : ease(age / 0.62);
      const scale = 1 - zoom * (portrait ? 0.12 : 0.22);
      const bw = width * scale;
      const bh = blockHeight * scale;
      const center = demo && !portrait ? W * 0.746 : W * 0.5;
      const base = H * (portrait ? (demo ? 0.832 : 0.845) : 0.875);
      const lift = portrait && !demo ? H * 0.155 : 0;
      const sceneTop = demo && portrait ? H * 0.448 : lift;
      const gripH = demo && portrait ? bw * 0.53 : Math.min(bw * 0.76, H * 0.224);
      const hang = sceneTop + gripH * 0.755 + bh * 0.5;

      const stack = demo
        ? [genesis, ...tiers.slice().reverse()].map((t, i) => ({ t, x: [0, 0.035, -0.045, -0.02, 0.051, 0.09][i] }))
        : blocks;
      const since = hit ? now - hit.at : 10000;
      const aim = H * (portrait ? 0.565 : 0.57);
      const elapsed = end && hit ? fall.at - hit.at : since;
      const lag = hit ? cameraLag(elapsed) + cameraLag(elapsed + hit.gap) : 0;
      const climb = demo ? 0 : (stack.length - lag) * blockHeight;
      const ground = demo ? base : aim + climb;
      const top = ground - stack.length * bh;
      // Keep every block crossing the bottom edge until it is fully out
      // of frame. On a miss, start the fall at the same screen coordinates.
      const first = Math.max(0, Math.floor((ground - H) / blockHeight));
      // Compress the offscreen middle of long runs so the ending stays brief.
      const visibleCount = end ? fall.debris.length + fall.layers.length - 1 : 0;
      const startY = end && fall.impact ? aim + (visibleCount - lag) * blockHeight : ground;
      const floorY = startY + (base - startY) * zoom;
      c.imageSmoothingEnabled = false;
      if (demo) c.drawImage(bg, 0, 0, W, H);
      else drawLandscape(aim + (base - aim) * zoom, climb * (1 - zoom), floorY);
      c.imageSmoothingEnabled = true;
      const showBase = ground < H + bw || end;
      if (showBase) {
        const y = floorY;
        sprite(c, pad, center, y - bw * 0.047, bw * 1.85, bw * 0.25);
        if (end) {
          drawCollapse(age, center, floorY, bw, bh);
          if (fall.impact && !reduced) drawCascade(age, center, floorY, bw, bh);
        }
        const size = bw * 0.49;
        const ax = center - bw * (portrait ? 1.17 : 1.42);
        if (end && sad.naturalWidth) {
          // Sit in front of the rubble, with room for the helmet on small screens.
          const h = Math.min(W * 0.173, H * 0.125);
          const left = Math.max(0.04 * W, center - Math.max(bw * 1.55, h * 2.7) - h * 0.45);
          const feet = y + h * 0.67;
          c.fillStyle = "#1c0a36a6";
          c.fillRect(left, feet - h * 0.05, h * 0.95, h * 0.08);
          c.drawImage(sad, 200, 208, 794, 870, left, feet - h, h * 0.91, h);
          // A single pixel tear rolls off the visor as the rubble settles.
          const tear = reduced ? 0 : ease((age - fall.impact - 0.82) / 0.67);
          const dot = Math.max(2, Math.round(h / 24));
          const tx = Math.round(left + h * (0.72 + 0.05 * tear));
          const ty = Math.round(feet - h * 0.4 * (1 - tear));
          c.fillStyle = "#32ceff";
          c.fillRect(tx, ty, dot, dot * 1.6);
          c.fillStyle = "#ddffff";
          c.fillRect(tx, ty, Math.ceil(dot / 2), dot);
        } else {
          sprite(c, astronaut, ax, y + size * 0.34 - size, size * 0.63, size);
        }
      }
      if (end) return;
      const current = demo ? 0.04 + (reduced ? 0 : Math.sin(time * 1.8) * 0.105) : (drop?.x ?? position(now));
      const x = center + bw * current;
      const wobble =
        hit && !reduced
          ? hit.delta *
            Math.sin(since * 0.019) *
            Math.exp(-since / 370) *
            (0.12 + 0.22 * Math.max(0, 1 - hit.margin * 5))
          : 0;
      for (let i = first; i < stack.length; i++) {
        const b = stack[i],
          drift = wobble * ((i + 1) / stack.length) ** 1.6;
        brick(c, b.t, center + bw * (b.x + drift), ground - (i + 0.5) * bh, bw, bh, drift * 0.17);
      }
      const p = drop ? clamp((now - drop.at) / flight, 0, 1) : 0;
      const slide = demo || reduced ? 1 : clamp(since / 140, 0, 1);
      const shift = gripH * (1 - slide) ** 2;
      const y = hang + (top - bh * 0.5 - hang) * p * p - shift * (1 - p);
      c.setLineDash([3, 7]);
      c.strokeStyle = "#dfc3ffb0";
      c.lineWidth = 1.75;
      c.beginPath();
      c.moveTo(x, y + bh * 0.5);
      c.lineTo(x, top);
      c.stroke();
      c.setLineDash([]);
      const gripW = bw * 2.79;
      c.save();
      c.beginPath();
      c.rect(0, sceneTop - 1, W, H);
      c.clip();
      sprite(c, crane, x, sceneTop - gripH * 0.08 - shift - gripH * 0.15 * p, gripW, gripH);
      brick(c, pending, x, y, bw, bh);
      c.restore();
      if (!demo) {
        const timerText = stack.length ? seconds(Math.max(0, Math.floor(now - spawn))) : "0.00s";
        if (timer.textContent !== timerText) timer.textContent = timerText;
        const right = x < W * 0.5;
        timer.style.left = x + (right ? 1 : -1) * (bw * 0.57) + "px";
        timer.style.top = Math.max(sceneTop + bh * 0.5, hang - shift) + "px";
        timer.style.transform = right ? "translateY(-50%)" : "translate(-100%,-50%)";
        if (hit) {
          const bx = center + stack.at(-1).x * bw;
          popup.hidden = since > 1000 || (portrait && p > 0.5);
          if (!popup.hidden) {
            const side = bx <= W * 0.55;
            const dy = reduced ? 0 : Math.min(since / 950, 1) * bh * 0.55;
            popup.style.left = (portrait ? W / 2 : bx + (side ? 1 : -1) * bw * 0.61) + "px";
            popup.style.top = (portrait ? top - bh * 0.22 - dy : top + bh * 0.25 - dy) + "px";
            popup.style.transform = portrait ? "translate(-50%,-100%)" : side ? "none" : "translateX(-100%)";
            popup.style.opacity = clamp((1000 - since) / 200, 0, 1);
          }
        }
      }
      if (demo || (hit && since < 450)) {
        const b = stack.at(-1),
          f = demo ? (reduced ? 0.55 : (time * 0.8) % 1) : since / 450;
        if (!reduced || demo) {
          c.globalAlpha = 1 - f;
          for (let i = 0; i < (hit?.perfect ? 22 : 12); i++) {
            c.fillStyle = i % 3 ? b.t.color : "#fffbe3";
            const d = (i % 2 ? -1 : 1) * (0.43 + f * (0.12 + 0.16 * Math.cos(i * 2)));
            const s = Math.ceil(bw * (0.012 + (i % 4) * 0.004));
            c.fillRect(center + (b.x + d) * bw, top + bh * (0.14 - f * (1.4 + Math.sin(i)) + 0.9 * f * f), s, s);
          }
          c.globalAlpha = 1;
        }
      }
    }
    // Break the upper blocks in sequence. Each has its own release time
    // along the same eased path the camera follows, even on a slow frame.
    function drawCascade(age, cx, base, bw, bh) {
      const layers = fall.layers;
      if (age > fall.impact + 0.65) return;
      for (let i = 0; i < layers.length; i++) {
        const { x, t } = layers[i];
        const depth = layers.length - 1 - i;
        const fraction = depth / layers.length;
        // Inverse smoothstep gives the time the camera reaches this course.
        const release = 0.18 + (fall.impact - 0.18) * (0.5 - Math.sin(Math.asin(1 - 2 * fraction) / 3));
        const dt = age - release;
        const y = base - (i + fall.debris.length + 0.5) * bh;
        if (dt > 0.55 || y > H + bw) continue;
        const side = depth % 2 ? -fall.dir : fall.dir;
        const tip = ease(1 + dt / (depth ? 0.09 : 0.18));
        const px = cx + bw * (x + side * tip * (depth ? 0.15 : 0.38));
        const py = y + tip * bh * (depth ? -0.15 : 0.52);
        if (dt < 0) {
          brick(c, t, px, py, bw, bh, side * tip * (depth ? 0.2 : 0.72));
          continue;
        }

        // Each burst starts across the width of its original block. The
        // squares coast away, drop under gravity, then fade like stardust.
        for (let j = 0; j < 18; j++) {
          const seed = i * 41 + j * 17;
          const life = dt / (0.4 + 0.14 * Math.sin(seed * 3));
          if (life >= 1) continue;
          const u = j / 17 - 0.5;
          const vx = u * 4 + Math.cos(seed) + side * 0.85;
          const vy = -1.3 + 1.14 * Math.sin(seed * 7);
          const size = Math.ceil(bw * (0.028 + 0.031 * (1 + Math.sin(seed))) * (1 - life));
          c.globalAlpha = 1 - ease(life);
          c.fillStyle = j % 5 === 0 ? "#fff6d9" : j % 3 ? t.color : t.shade;
          const dx = u * (depth ? 0.98 : 0.75) + vx * dt;
          const dy = u * side * (depth ? 0.2 : 0.66) + dt * (vy + 4 * dt);
          c.fillRect(Math.round(px + bw * dx), Math.round(py + bw * dy), size, size);
        }
        c.globalAlpha = 1;
      }
    }

    // Switch to free rigid bodies after the balance test fails. Use a
    // fixed-step world independent of rendering speed and device resolution.
    function startCollapse() {
      const { Engine, Bodies, Body, Composite } = Matter;
      const engine = Engine.create({ positionIterations: 10, velocityIterations: 8, enableSleeping: true });
      const count = fall.debris.length;
      engine.gravity.y = 1.55;
      const limit = portrait || fall.impact ? 272 : 470;
      const floor = Bodies.rectangle(0, 79, limit * 2 + 80, 100, { isStatic: true });
      const platform = Bodies.rectangle(0, 15, 278, 30, { isStatic: true });
      const pieces = fall.debris.map((block, i) => {
        const loose = i === blocks.length;
        const anchored = i === 0 && !loose;
        const body = Bodies.rectangle(block.x * 160, -18 - 36 * i, 160, 36, {
          isStatic: anchored,
          friction: 0.23,
          restitution: 0.2,
          frictionAir: 0.011,
        });
        if (!anchored) {
          // The unsupported section tips together. Lower courses break away
          // in small groups, with the transaction that missed tumbling free.
          const side = fall.impact ? (i === 1 ? -1 : 1) : i >= fall.pivot ? fall.dir : -fall.dir;
          const speed = fall.impact ? (i === 1 ? 12 : 7.5) : 4.8 + 5 * i / count + 2 * Math.sin(i * 2.3);
          Body.setVelocity(body, { x: side * (loose ? 3.5 : speed), y: loose ? 3 : -1.4 });
          Body.setAngularVelocity(body, side * (loose ? 0.06 : 0.012 + 0.012 * i / count));
        }
        return { t: block.t, body };
      });
      const wallHeight = count * 36 + 250;
      const sides = [-1, 1].map((sign) =>
        Bodies.rectangle(sign * (limit + 12), 40 - wallHeight / 2, 24, wallHeight, { isStatic: true }));
      Composite.add(engine.world, [floor, platform, ...sides, ...pieces.map((piece) => piece.body)]);
      Object.assign(fall, { engine, pieces, ticks: 0 });
    }
    function drawCollapse(age, cx, base, bw, bh) {
      if (!fall.engine) startCollapse();
      const elapsed = Math.max(0, age - fall.impact);
      const target = reduced ? 300 : Math.min(300, Math.floor(elapsed * 120));
      while (fall.ticks < target) {
        Matter.Engine.update(fall.engine, 1000 / 120);
        fall.ticks++;
      }
      for (const { t, body } of fall.pieces) {
        brick(c, t, cx + (body.position.x * bw) / 160, base + (body.position.y * bh) / 36, bw, bh, body.angle);
      }
    }
    function paint() {
      const now = hiddenAt ?? performance.now();
      if (phase === "play" && drop && now >= drop.at + flight) land();
      if (phase === "fall" && now - fall.at >= (reduced ? 100 : fall.impact ? 1380 : 780)) finish();
      drawScene(now);
      if (
        !document.hidden &&
        (phase === "play" ||
          phase === "fall" ||
          (phase === "intro" && !reduced) ||
          (phase === "over" && !reduced && now - fall.at < 2530 + fall.impact * 1000))
      )
        frame = requestAnimationFrame(paint);
    }
    function redraw() {
      cancelAnimationFrame(frame);
      if (W && H) paint();
    }
    const observer = new ResizeObserver(() => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      portrait = W / H < 1.23;
      const scale = Math.min(2, devicePixelRatio);
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
      c.setTransform(scale, 0, 0, scale, 0, 0);
      bg = scenery(W, H);
      space = scenery(W, H, "stars");
      terrain = scenery(W, H, "terrain");
      ridge = scenery(W, H, "ridge");
      redraw();
    });
    setPhase("intro");
    observer.observe(stage);
    for (const img of [sheet, sad]) img.addEventListener("load", redraw, opts);
    root.parentElement.querySelector("#pizza-sound").addEventListener(
      "click",
      (event) => {
        if (event.detail)
          $(phase === "play" ? ".bs-drop" : phase === "over" ? ".bs-again" : "#cabinet-title").focus({
            preventScroll: true,
          });
      },
      opts,
    );
    $(".bs-play").addEventListener("click", startRound, opts);
    $(".bs-again").addEventListener("click", startRound, opts);
    stage.addEventListener(
      "pointerdown",
      (e) => {
        if (phase === "play" && e.isPrimary && e.button === 0) {
          e.preventDefault();
          release();
        }
      },
      opts,
    );
    $(".bs-drop").addEventListener(
      "click",
      (e) => {
        if (!e.detail) release();
      },
      opts,
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.code !== "Space" || e.altKey || e.metaKey || e.ctrlKey || e.target.closest(".cabinet-top, .round-actions [data-action]")) return;
        e.preventDefault();
        if (e.repeat) return;
        if (phase === "play") release();
        else if (phase === "intro" || phase === "over") startRound();
      },
      opts,
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) {
          hiddenAt = performance.now();
          cancelAnimationFrame(frame);
        } else if (hiddenAt != null) {
          const gap = performance.now() - hiddenAt;
          spawn += gap;
          for (const state of [drop, hit, fall]) if (state) state.at += gap;
          hiddenAt = null;
          redraw();
        }
      },
      opts,
    );
    return {
      summary() {
        const height = blocks.length + (blocks.length === 1 ? " block" : " blocks");
        const speed = fastest ? ` My fastest block took ${seconds(fastest)}.` : "";
        return `I stacked ${height} for ${score.toLocaleString("en-US")} points in Block Stash on Moon Arcade.${speed} Can you beat my score?`;
      },
      destroy() {
        controller.abort();
        observer.disconnect();
        cancelAnimationFrame(frame);
      },
    };
  };
})();

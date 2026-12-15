"use strict";
const rushSprite = new Image();
rushSprite.src = "assets/rush.png";
const rushUp = "#0cba95",
  rushDown = "#f34558";
function rushCover() {
  const c = document.querySelector("#rush-cover")?.getContext("2d");
  if (!c) return;
  c.fillStyle = "#101a24";
  c.fillRect(0, 0, 490, 200);
  c.fillStyle = "#21313e";
  for (let i = 0; i < 490; i += 38) {
    c.fillRect(i, 0, 1, 200);
    c.fillRect(0, i, 490, 1);
  }
  let y = 176;
  [12, 19, -8, 5, 22, -18, -10, 16, 8, -11, 30, 10, -18, 20, 51, -23, 19, -9, 25, 14, -23, 17, 22, -21, 17].forEach(
    (v, i) => {
      const x = i * 20 + 4;
      c.fillStyle = v > 0 ? rushUp : rushDown;
      c.fillRect(x, y, 13, -v);
      c.fillRect(x + 6, Math.min(y, y - v) - 7, 2, Math.abs(v) + 15);
      y -= v;
    },
  );
  if (rushSprite.naturalWidth) c.drawImage(rushSprite, 104, 23, 182, 103);
}
rushSprite.addEventListener("load", rushCover);
rushCover();

function openRush(root, note, record, onGameOver) {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const amount = (x) => (x >= 1000 ? (x / 1000).toFixed(4) + "B" : x.toFixed(2) + "M");
  const cash = (x) => "$" + amount(x);
  const price = (x) => (x / 348986).toFixed(7);
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const touch = matchMedia("(pointer:coarse)").matches;
  const controller = new AbortController();
  function on(el, name, fn) {
    el.addEventListener(name, fn, { signal: controller.signal });
  }
  root.innerHTML = `<section class="cr">
 <h2 id="cabinet-title" hidden>Candle Rush</h2>
 <div class="cr-info cr-row">
 <div class="cr-coin cr-row"><img src="assets/favicon.png" alt=""><div><b>$ARCADE</b><small>Simulation</small></div></div>
 <div><small>Market cap</small><b class="cr-cap"></b></div>
 <div><small>Price</small><b class="cr-price"></b></div>
 <div class="cr-vol"><small>Volume · 4h</small><b></b></div>
 <div><small>ATH target</small><b class="cr-goal"></b></div>
 <div><small>Score</small><b class="cr-score">0</b></div></div>
 <div class="cr-tools cr-row"><span class="cr-period">4H</span>
 <button class="cr-market" aria-pressed="true">Market cap</button><button class="cr-token" aria-pressed="false">Price</button>
 <div class="cr-read"></div><span class="cr-level">Level <b></b></span><span class="cr-left"></span>
 <span class="cr-life" role="img"></span><button class="cr-pause cr-soft" aria-label="Pause">Ⅱ</button></div>
 <div class="cr-play"><canvas tabindex="0" aria-label="Hold to fly up. Release to dive. Each bar segment takes one shot. Avoid both edges. Space for a bomb."></canvas>
 <div class="cr-launch"><strong>Hold to fly</strong><span></span></div>
 <div class="cr-modal" hidden><div class="cr-panel" role="dialog" aria-labelledby="cr-title"></div></div></div>
 <div class="cr-foot">
 <span class="cr-desktop"><strong>Hold ↑ or W to rise. Release to dive.</strong> Auto-fire drains red candles. Touch either edge and you're out.</span>
 <span class="cr-mobile"><strong>Hold to rise. Release to dive.</strong> Avoid the top and bottom.</span>
 <button class="cr-bomb"></button><button class="cr-soft cr-help">How to play</button>
 </div></section>`;
  const $ = (s) => root.querySelector(".cr " + s),
    canvas = $("canvas"),
    ctx = canvas.getContext("2d"),
    modal = $(".cr-modal"),
    panel = $(".cr-panel");
  const levels = [
    { goal: 8, total: 12, pace: 5.3, base: 520 },
    { goal: 12, total: 17, pace: 6.7, base: 930 },
    { goal: 16, total: 22, pace: 8.2, base: 1540 },
  ];
  const launch = $(".cr-launch"),
    bombButton = $(".cr-bomb"),
    pauseButton = $(".cr-pause");
  const controls = new Set();
  const rand = (a, b) => a + Math.random() * (b - a);
  const fmt = (x) => (priceMode ? price(x) : amount(x));
  const playerX = 0.205;
  const ship = {};
  let state,
    prior,
    level,
    config,
    bank = 0,
    score,
    hits,
    misses,
    lives,
    streak,
    bombs,
    goal,
    center,
    bars,
    targets,
    bolts,
    sparks,
    labels,
    cursor,
    time,
    fireIn,
    invincible,
    finishTime,
    cause,
    endBar,
    W,
    H,
    R,
    B,
    dx,
    size,
    frame,
    prev,
    priceMode = false,
    clock = 0,
    lastRead;
  const X = (b) => playerX * R + (b.index - cursor) * dx;
  const quote = (y) => center + 100 * (0.5 - y);
  const speed = () => config.pace * (1 + (0.22 * (hits + misses)) / config.total);

  // Heights are fractions of the plot. Keep the incoming flight path independent of
  // market-cap gains so that a big breakout never flattens later obstacles.
  function makeCourse() {
    bars = [];
    targets = [];
    let y = 0.77;
    function add(close, red = false) {
      const top = Math.min(y, close),
        bottom = Math.max(y, close);
      const b = {
        index: bars.length,
        open: y,
        close,
        red,
        high: Math.max(0.085, top - rand(0.008, red ? 0.09 : 0.06)),
        low: Math.min(0.88, bottom + rand(0.008, red ? 0.1 : 0.05)),
        volume: rand(2, 14) + Math.abs(close - y) * rand(110, 230),
      };
      bars.push(b);
      if (red) {
        b.hp = b.maxHP = 5 + level;
        targets.push(b);
      }
      y = close;
    }
    function climb(to, n) {
      const weights = Array.from({ length: n }, () => Math.pow(Math.random(), 2) + 0.04);
      let sum = weights.reduce((a, b) => a + b);
      for (const w of weights) {
        add(y + ((to - y) * w) / sum);
        sum -= w;
      }
    }
    climb(0.245, 18);
    for (let i = 0; i < config.total; i++) {
      if (i) {
        // Alternate high and low runs, with short rests between bursts.
        const high = (i + level) % 4 < 2;
        const open = Math.min(y - 0.035, high ? rand(0.15, 0.235) : rand(0.385, 0.49));
        climb(Math.max(0.135, open), Math.floor(rand(6, 11)));
      }
      const close = i === 0 ? 0.66 : Math.min(0.845, y + rand(0.335, 0.49));
      add(close, true);
    }
    climb(0.16, 50);
  }
  function reset(i) {
    level = i;
    config = levels[i];
    score = bank;
    goal = config.base + config.goal * 50;
    center = config.base;
    hits = misses = streak = invincible = time = fireIn = 0;
    lives = 3;
    bombs = 2;
    cursor = 9;
    endBar = null;
    lastRead = "";
    controls.clear();
    Object.assign(ship, { y: 0.53, vy: 0 });
    bolts = [];
    sparks = [];
    labels = [];
    makeCourse();
    state = "ready";
    modal.hidden = true;
    launch.hidden = false;
    $(".cr-launch span").textContent = "Flip " + config.goal + " of " + config.total + " reds to hit ATH";
    $(".cr-level b").textContent = level + 1 + " / 3";
    $(".cr-goal").textContent = cash(goal);
    status();
  }
  function status() {
    $(".cr-score").textContent = score.toLocaleString("en-US");
    $(".cr-left").textContent = hits + "/" + config.goal + " flipped";
    const health = $(".cr-life");
    health.innerHTML = "♥".repeat(lives) + "<i>" + "♥".repeat(3 - lives) + "</i>";
    health.setAttribute("aria-label", lives + " lives left");
    bombButton.innerHTML = "Bomb × " + bombs + " <kbd>Space</kbd>";
    bombButton.disabled = state !== "run" || !bombs;
    pauseButton.disabled = state !== "run" && state !== "paused";
    pauseButton.textContent = state === "paused" ? "▶" : "Ⅱ";
    pauseButton.setAttribute("aria-label", state === "paused" ? "Resume" : "Pause");
    $(".cr-help").disabled = !["run", "ready"].includes(state);
  }
  function resize() {
    W = Math.max(1, canvas.clientWidth);
    H = Math.max(1, canvas.clientHeight);
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = W - (W < 640 ? 69 : 96);
    B = H - (H < 300 ? 23 : 34);
    dx = R / clamp(R / 28, 24, 44);
    size = Math.min(R * 0.27, B * 0.3, 152);
  }
  function burst(b, y, color, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++)
      sparks.push({
        index: b.index,
        y,
        color,
        vx: rand(-5, 5),
        vy: rand(-0.7, 0.4),
        life: rand(0.22, 0.58),
        size: rand(2, 6),
      });
  }
  function pop(b, y, label, color) {
    labels.push({ index: b.index, y: clamp(y, 0.13, 0.85), label, color, life: 0.86 });
  }
  function finish(won, reason) {
    state = won ? "breakout" : "crash";
    cause = reason;
    finishTime = time;
    controls.clear();
    bolts = [];
    const index = Math.floor(cursor + ((0.91 - playerX) * R) / dx);
    endBar = { index, open: bars[index].open };
    endBar.close = endBar.open;
    record(score);
    note(won ? "win" : "shift");
    status();
  }
  function hit(b, y, bomb = false) {
    if (state !== "run" || !b.red || b.passed) return;
    b.hp = bomb ? 0 : b.hp - 1;
    if (b.hp > 0) {
      b.damageAt = time;
      b.damageY = y;
      burst(b, y, "#ffbb58", 4);
      return;
    }
    const perfect = !bomb && Math.abs(y - (b.close + b.open) / 2) < 0.033;
    if (!bomb) streak++;
    const mega = !bomb && streak % 3 === 0;
    const points = mega ? 1000 : perfect ? 500 : 100;
    score += points;
    hits++;
    b.red = false;
    b.hitAt = time;
    b.mega = mega || perfect;
    b.from = b.open;
    b.to = b.close + (b.mega ? 0.85 : 0.32);
    b.volume *= b.mega ? 2 : 1.3;
    burst(b, y, "#2cf8af", b.mega ? 32 : 15);
    pop(
      b,
      y,
      (mega ? "GOD CANDLE " : perfect ? "PERFECT " : bomb ? "BOOM " : "") + "+" + points,
      b.mega ? "#ffdb60" : "#55ffbe",
    );
    if (hits === config.goal) finish(true);
    else {
      if (!bomb) note("correct");
      status();
    }
  }
  function inRange() {
    return targets.filter((b) => b.red && !b.passed && X(b) > R * playerX - size * 0.12 && X(b) < R);
  }
  function bomb() {
    if (state !== "run" || !bombs) return;
    const list = inRange().slice(0, 2);
    if (!list.length) return;
    bombs--;
    note("correct");
    for (const b of list) hit(b, (b.open + b.close) * 0.5, true);
  }
  function pass(b, collision) {
    b.passed = true;
    misses++;
    streak = 0;
    if (collision) {
      lives--;
      invincible = 1.05;
      ship.vy = ship.y < 0.5 ? 0.3 : -0.3;
      note("wrong");
      burst(b, ship.y, "#ff5667", 26);
      pop(b, ship.y, "−1 LIFE", "#ff7587");
    } else pop(b, b.open, "DODGED", "#e0c1ff");
    if (!lives) finish(false, "Three collisions crashed $ARCADE.");
    else if (config.total - misses < config.goal) finish(false, "Too many reds got away. $ARCADE missed its ATH.");
    else status();
  }
  // Boundaries follow the helmet and boots and exclude the exhaust trail.
  const edgeInset = () => (size * 0.215 + 2) / B;
  const firePeriod = 0.08;
  function advance(dt) {
    time += dt;
    for (const s of sparks) {
      s.life -= dt;
      s.index += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += dt * 1.9;
    }
    sparks = sparks.filter((s) => s.life > 0);
    for (const l of labels) {
      l.life -= dt;
      l.y -= dt * 0.11;
    }
    labels = labels.filter((l) => l.life > 0);
    for (const b of targets) {
      if (b.hitAt === undefined || b.settled) continue;
      const t = clamp((time - b.hitAt) / 0.22, 0, 1);
      b.open = b.from + (b.to - b.from) * (1 - (1 - t) ** 3);
      b.high = Math.min(b.open, b.close) - 0.023;
      b.low = Math.max(b.open, b.close) + 0.019;
      b.settled = t === 1;
    }
    if (state === "breakout" || state === "crash") {
      const p = clamp((time - finishTime) / 0.85, 0, 1),
        win = state === "breakout";
      const e = win ? 1 - (1 - p) ** 3 : p * p;
      endBar.close = endBar.open + ((win ? 0.07 : 0.93) - endBar.open) * e;
      center += (config.base + hits * 50 - (win ? 0 : config.base * 0.35 * e) - center) * (1 - Math.exp(-dt * 12));
      ship.y += (win ? -0.74 : 1.2) * dt * p;
      if (time - finishTime > 1.18) {
        state = win ? "won" : "lost";
        showPanel();
      }
      return;
    }
    const thrust = controls.size > 0;
    // Let a tap reverse a dive quickly enough to recover in the warning zone.
    const reversing = thrust ? ship.vy > 0 : ship.vy < 0;
    const accel = reversing ? 5.2 : thrust ? 3.25 : 2.85;
    ship.vy = clamp(ship.vy + dt * (thrust ? -accel : accel), -0.76, 0.76);
    ship.y += ship.vy * dt;
    const limit = edgeInset();
    if (ship.y <= limit || ship.y >= 1 - limit) {
      const top = ship.y <= limit;
      ship.y = top ? limit : 1 - limit;
      lives = 0;
      burst({ index: cursor }, ship.y, "#ffa742", 25);
      finish(false, top ? "You hit the ceiling. Release sooner to dive." : "You hit the floor. Hold to climb sooner.");
      return;
    }
    invincible = Math.max(0, invincible - dt);
    cursor += dt * speed();
    center += (config.base + hits * 50 - center) * (1 - Math.exp(-dt * 8));
    // Shots travel in chart units. Only the body can be flipped. A late
    // approach, or flying through an unbroken wick, costs a heart.
    fireIn -= dt;
    if (fireIn <= 0) {
      bolts.push({ index: cursor + (size * 0.36) / dx, y: ship.y, age: 0 });
      fireIn += firePeriod;
    }
    for (const bolt of bolts) {
      const old = bolt.index;
      bolt.index += dt * 27;
      bolt.age += dt;
      const b = targets.find((t) => t.red && !t.passed);
      if (
        b &&
        b.index >= old - 0.34 &&
        b.index <= bolt.index + 0.34 &&
        bolt.y >= b.open - 0.008 &&
        bolt.y <= b.close + 0.008
      ) {
        bolt.age = 1;
        hit(b, bolt.y);
        if (state !== "run") return;
      }
    }
    bolts = bolts.filter((s) => s.age < 0.42 && X(s) < R);
    for (const b of targets) {
      if (!b.red || b.passed) continue;
      const x = (b.index - cursor) * dx;
      const body =
        Math.abs(x) < size * 0.165 + dx * 0.32 &&
        ship.y >= b.open - (size * 0.105) / B &&
        ship.y <= b.close + (size * 0.105) / B;
      const wick =
        Math.abs(x) < size * 0.14 && ship.y >= b.high - (size * 0.09) / B && ship.y <= b.low + (size * 0.09) / B;
      if ((body || wick) && !invincible) pass(b, true);
      else if (x < -(size * 0.17 + dx * 0.34)) pass(b, false);
      if (state !== "run") return;
    }
  }
  async function challenge(btn) {
    const text =
      "I scored " + score.toLocaleString("en-US") + " on Candle Rush at level " + (level + 1) + ". Can you beat it?";
    const msg = text + (location.protocol === "https:" ? "\n" + location.href : "");
    try {
      if (navigator.share && touch) await navigator.share({ text: msg });
      else {
        await navigator.clipboard.writeText(msg);
        btn.textContent = "Copied!";
      }
    } catch (e) {
      if (e.name !== "AbortError") prompt("Copy your challenge", msg);
    }
  }
  function line(x, y, u, v, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  function text(s, x, y, color, size, align = "left", pixel = false) {
    ctx.fillStyle = color;
    ctx.font = pixel ? "700 " + size + "px Silkscreen, monospace" : size + "px Arial, sans-serif";
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(s, x, y);
  }
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function readout(b) {
    const value = quote(b.close),
      id = [b.index, priceMode, value.toFixed(2)].join("/");
    if (id === lastRead) return;
    lastRead = id;
    $(".cr-cap").textContent = cash(value);
    $(".cr-price").textContent = "$" + price(value);
    $(".cr-vol b").textContent = b.volume.toFixed(2) + "M";
    $(".cr-read").innerHTML = ["open", "high", "low", "close"]
      .map(
        (k, i) =>
          "<span>" +
          "OHLC"[i] +
          ' <b style="color:' +
          (b.close > b.open ? rushDown : rushUp) +
          '">' +
          fmt(quote(b[k])) +
          "</b></span>",
      )
      .join("");
  }
  // A flip lifts the rest of the market. Keep future obstacles stable in
  // screen space and fit the connected, completed candles below the breakout.
  function history(min, max) {
    const visible = bars.slice(0, max + 1);
    // Reflow the cleared section between the bottom of the viewport and
    // the next live candle. Keep all unbroken targets at their physics Y.
    const next = targets.find((b) => b.red && !b.passed);
    const end = next ? next.index : bars.length - 1;
    const anchor = bars[end].open;
    let offset = 0,
      bottom = 0.91;
    for (let i = end - 1; i >= min; i--) {
      const b = bars[i];
      if (offset || b.hitAt !== undefined) {
        visible[i] = {
          ...b,
          open: b.open + offset,
          close: b.close + offset,
          high: b.high + offset,
          low: b.low + offset,
        };
        bottom = Math.max(bottom, visible[i].low);
      }
      if (b.hitAt !== undefined) offset += b.open - b.from;
    }
    if (offset) {
      const scale = (0.91 - anchor) / (bottom - anchor);
      for (let i = min; i < end; i++) {
        const b = { ...visible[i] };
        for (const key of ["open", "high", "low", "close"]) b[key] = anchor + (b[key] - anchor) * scale;
        visible[i] = b;
      }
    }
    return visible;
  }
  function drawHealth(b) {
    const compact = W < 640 || B < 280;
    const step = compact ? 6 : 8;
    const width = step * b.maxHP + (compact ? 18 : 22);
    const height = compact ? 16 : 20;
    const left = Math.round(clamp(X(b) - width / 2, 2, R - width - 2));
    const above = b.high * B - height - 5;
    const top = Math.round(above < 29 && b.low * B + height + 6 < B ? b.low * B + 5 : Math.max(29, above));
    const recent = !reduce && time - b.damageAt < 0.15;
    const fill = b.hp === 1 ? "#ffd056" : "#ff5266";
    box(left - 1, top - 1, width + 2, height + 2, recent ? "#fff1ce" : "#703244");
    box(left, top, width, height, "#17111b");
    for (let i = 0; i < b.maxHP; i++) {
      box(left + 3 + i * step, top + 4, step - 2, height - 8, i < b.hp ? fill : "#50313c");
    }
    ctx.fillStyle = "#fff8ed";
    ctx.font = "bold " + (compact ? 11 : 14) + "px monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(String(b.hp), left + width - (compact ? 8 : 10), top + height / 2 + 1);
  }
  function drawEdges() {
    if (endBar) return;
    const limit = edgeInset();
    for (const top of [true, false]) {
      const edge = top ? 0 : B;
      const gap = (top ? ship.y : 1 - ship.y) - limit;
      const intensity = clamp(1 - gap / 0.245, 0, 1);
      if (intensity > 0) {
        const gradient = ctx.createLinearGradient(0, edge, 0, edge + (top ? 1 : -1) * B * 0.2);
        gradient.addColorStop(0, "rgba(255,40,72," + intensity * 0.6 + ")");
        gradient.addColorStop(1, "rgba(255,40,72,0)");
        box(0, 0, R, B, gradient);
      }
      box(0, top ? 0 : B - 3, R, 3, intensity > 0 ? "#ff5364" : "#722539");
      if (intensity > 0.1 && state === "run") {
        const x = R * playerX,
          y = top
            ? Math.min(B * 0.42, ship.y * B + size * 0.32 + 12)
            : Math.max(B * 0.58, ship.y * B - size * 0.32 - 12);
        box(x - 37, y - 11, 74, 22, "#83142d");
        text(top ? "↓ DIVE" : "↑ RISE", x, y, "#fff", 13, "center");
      }
    }
  }
  function chart() {
    const small = W < 640,
      font = small ? 11 : 14,
      step = B < 330 ? 25 : 10;
    box(0, 0, W, H, "#0e1016");
    const min = Math.max(0, Math.floor(cursor - (playerX * R) / dx));
    const max = endBar ? endBar.index : Math.floor(cursor + ((1 - playerX) * R) / dx - 0.5);
    const labelEvery = small ? 6 : Math.ceil(132 / dx);
    for (let i = min; i <= max; i++) {
      if (i % labelEvery) continue;
      const x = X(bars[i]);
      line(x, 0, x, B, "#252833");
      if (x > 35 && x < R - 35)
        text(
          (Math.floor(i / 6) % 31) + 1 + (i < 186 ? " Dec " : " Jan ") + String((i * 4) % 24).padStart(2, "0") + "h",
          x,
          B + (H - B) / 2,
          "#a3a7b6",
          font,
          "center",
        );
    }
    for (let value = Math.ceil(quote(1) / step) * step; value < quote(0); value += step) {
      const y = (0.5 + (center - value) / 100) * B;
      line(0, y, R, y, "#252833");
      if (y > 9 && y < B - 9) text(fmt(value), R + 6, y, "#a3a7b6", font);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, R, B);
    ctx.clip();
    const visible = history(min, max);
    const last = endBar || visible[max];
    if (endBar) {
      Object.assign(last, {
        high: Math.min(last.close, last.open) - 0.025,
        low: Math.max(last.close, last.open) + 0.02,
        volume: 235,
      });
    }
    for (let i = min; i <= max; i++) {
      const b = i === max ? last : visible[i],
        x = Math.round(X(b)),
        w = Math.round(dx * 0.69);
      const color =
        b === endBar
          ? state === "won" || state === "breakout"
            ? "#20ef9f"
            : rushDown
          : b.red
            ? rushDown
            : b.mega
              ? "#35fca5"
              : rushUp;
      ctx.globalAlpha = 0.39;
      box(x - w / 2, B, w, -Math.min(0.15, b.volume * 0.0014) * B, color);
      ctx.globalAlpha = 1;
      if (b.red && !b.passed && b.index - cursor < speed() * 1.05 && state === "run") {
        ctx.shadowBlur = 14;
        ctx.shadowColor = "#ff183b";
      }
      box(x - 1, b.high * B, 2, (b.low - b.high) * B, color);
      box(x - Math.floor(w / 2), Math.min(b.open, b.close) * B, w, Math.max(2, Math.abs(b.open - b.close) * B), color);
      ctx.shadowBlur = 0;
      if (b.red && !b.passed && !reduce && time - b.damageAt < 0.042) {
        box(x - Math.floor(w / 2), b.damageY * B - 2, w, 4, "#ffdc92");
      }
    }
    const ath = (0.5 + (center - goal) / 100) * B;
    if (ath > 0 && ath < B) {
      ctx.setLineDash([7, 5]);
      line(0, ath, R, ath, "#ffc84a");
      ctx.setLineDash([]);
      text("ATH", R - 8, ath + 12, "#ffd264", font, "right");
    }
    const color = last.close > last.open ? rushDown : rushUp;
    ctx.setLineDash([3, 4]);
    line(0, last.close * B, R, last.close * B, color);
    ctx.setLineDash([]);
    drawEdges();
    if (!endBar)
      for (const b of targets) {
        if (b.red && !b.passed && b.index <= max) drawHealth(b);
      }
    ctx.restore();
    line(0, B, R, B, "#41444e");
    line(R, 0, R, B, "#41444e");
    box(R, last.close * B - 12, W - R, 24, color);
    text(fmt(quote(last.close)), R + (W - R) / 2, last.close * B, "#fff", font, "center");
    text(
      (W < 370 ? "$ARCADE · " : "$ARCADE / USD  ·  4h  ·  ") + (priceMode ? "Price" : "Market cap"),
      14,
      19,
      "#d7dbe4",
      small ? 12 : 16,
    );
    if (!endBar) {
      const left = config.total - hits - misses,
        tight = left === config.goal - hits;
      const remaining = left + " red" + (left === 1 ? "" : "s") + " left";
      text(remaining, R - 10, 19, tight ? "#ffbc58" : "#ff7886", small ? 11 : 15, "right");
    }
    readout(last);
  }
  function drawPlayer() {
    const thrust = controls.size > 0;
    const sx = R * playerX,
      sy = ship.y * B + (state === "ready" && !reduce ? 4 * Math.sin(clock * 4) : 0);
    const angle = state === "crash" ? (time - finishTime) * 6 : state === "breakout" ? -0.48 : ship.vy * 0.2 - 0.11;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);
    if (invincible && Math.floor(time * 10) % 2) ctx.globalAlpha = 0.35;
    if (!reduce) {
      for (let i = 0; i < 16; i++) {
        let p = (clock * 2.4 + i * 0.063) % 1;
        ctx.globalAlpha = 1 - p;
        box(
          -size * (0.31 + p * (thrust ? 0.47 : 0.32)),
          size * (0.115 + 0.13 * p + p * 0.07 * Math.sin(i * 19)),
          size * 0.043 * (1 - p) + 1,
          3,
          i % 2 ? "#ff8920" : "#ffcb46",
        );
      }
      ctx.globalAlpha = invincible && Math.floor(time * 10) % 2 ? 0.35 : 1;
    }
    if (rushSprite.naturalWidth) ctx.drawImage(rushSprite, -size * 0.57, -size * 0.283, size, size * 0.567);
    else box(-12, -12, 24, 24, "#d5b4ff");
    ctx.restore();
    for (const s of bolts) {
      const x = X(s),
        y = s.y * B;
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#ff9300";
      const length = Math.min(19, dx * 1.06);
      box(x - length, y - 2, length + 1, 5, "#ffa629");
      box(x - length * 0.68, y - 1, length * 0.68 + 2, 3, "#fff8c7");
      ctx.shadowBlur = 0;
    }
    for (const s of sparks) box(X(s), s.y * B, s.size, s.size, s.color);
    for (const l of labels) {
      ctx.globalAlpha = clamp(l.life * 4, 0, 1);
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 6;
      const pad = Math.min(R / 2, l.label.length * (W < 600 ? 6.7 : 9.7) + 5);
      text(l.label, clamp(X(l), pad, R - pad), Math.max(38, l.y * B), l.color, W < 600 ? 13 : 19, "center", true);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }
  function render() {
    ctx.save();
    if (!reduce && invincible > 0.84 && state === "run") ctx.translate(rand(-3, 3), rand(-3, 3));
    chart();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, R, B);
    ctx.clip();
    drawPlayer();
    ctx.restore();
    ctx.restore();
    if (invincible > 0.77 && state === "run") box(0, 0, W, H, "rgba(255,28,60," + (invincible - 0.77) * 0.53 + ")");
    if (state === "run" && bombs) {
      const unavailable = !inRange().length;
      if (bombButton.disabled !== unavailable) bombButton.disabled = unavailable;
    }
    if (state === "crash" || state === "breakout") {
      const win = state === "breakout";
      text(
        win ? "ALL-TIME HIGH!" : "MARKET CRASH",
        W * 0.5,
        H * 0.36,
        win ? "#5ff9ae" : "#ff5269",
        Math.min(W * 0.065, 48),
        "center",
        true,
      );
    }
  }
  function showPanel() {
    modal.hidden = false;
    const paused = state === "paused",
      lost = state === "lost",
      final = level === levels.length - 1;
    const title = paused
      ? prior === "ready"
        ? "How to play"
        : "Flight paused"
      : lost
        ? "You lost!"
        : "All-time high!";
    const info = paused
      ? "Hold the chart, W or ↑ to climb. Release to dive. Touching the top or bottom ends the run. Auto-fire takes one segment per shot. Stay lined up until the red candle flips or dodge the wick. Three collisions end the run. Space clears up to two reds."
      : lost
        ? cause
        : "$ARCADE broke " +
          cash(goal) +
          ". " +
          (final ? "You cleared all three levels!" : "The next chart moves faster.");
    panel.innerHTML =
      "<small>LEVEL " +
      (level + 1) +
      " / 3 &nbsp; • &nbsp; " +
      score.toLocaleString("en-US") +
      ' PTS</small><h2 id="cr-title">' +
      title +
      "</h2><p>" +
      info +
      "</p><p>" +
      hits +
      " / " +
      config.goal +
      " flipped &nbsp; • &nbsp; " +
      (config.total - hits - misses) +
      " reds left</p>" +
      (paused
        ? '<button class="cr-cta" data-rush="resume">' + (prior === "ready" ? "Got it" : "Resume") + "</button>"
        : '<div class="cr-actions"><button class="cr-cta" data-rush="' +
          (lost ? "retry" : final ? "again" : "next") +
          '">' +
          (lost ? "Try again" : final ? "Play again" : "Next level") +
          '</button><button data-rush="games">More games</button><button class="cr-yellow" data-rush="share">Challenge a friend</button></div>');
    panel.querySelector("button").focus({ preventScroll: true });
    if (lost || (state === "won" && final)) onGameOver(score);
  }
  function pause() {
    if (state !== "run" && state !== "ready") return;
    prior = state;
    state = "paused";
    controls.clear();
    launch.hidden = true;
    status();
    showPanel();
  }
  function resume() {
    if (state !== "paused") return;
    modal.hidden = true;
    state = prior;
    launch.hidden = state !== "ready";
    prev = performance.now();
    status();
    canvas.focus({ preventScroll: true });
  }
  function lift(key) {
    if (state === "ready") {
      state = "run";
      launch.hidden = true;
      prev = performance.now();
      note("tap");
      status();
    }
    if (state === "run") {
      controls.add(key);
      canvas.focus({ preventScroll: true });
    }
  }
  on(canvas, "pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    lift(e.pointerId);
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    on(canvas, name, (e) => controls.delete(e.pointerId));
  const flyKeys = ["KeyW", "ArrowUp"];
  on(window, "keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.code === "KeyP") {
      if (!e.repeat) state === "paused" ? resume() : pause();
      return;
    }
    if (state !== "ready" && state !== "run") return;
    if (flyKeys.includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) lift(e.code);
    }
    if (e.code === "Space" && state === "run") {
      e.preventDefault();
      if (!e.repeat) bomb();
    }
  });
  on(window, "keyup", (e) => controls.delete(e.code));
  on(window, "blur", () => {
    if (state === "run") pause();
  });
  on(document, "visibilitychange", () => {
    if (document.hidden && state === "run") pause();
  });
  on(bombButton, "click", bomb);
  on(pauseButton, "click", () => (state === "paused" ? resume() : pause()));
  on($(".cr-help"), "click", pause);
  for (const name of ["market", "token"])
    on($(".cr-" + name), "click", () => {
      priceMode = name === "token";
      $(".cr-market").setAttribute("aria-pressed", !priceMode);
      $(".cr-token").setAttribute("aria-pressed", priceMode);
      render();
    });
  on(panel, "click", (e) => {
    switch (e.target.dataset.rush) {
      case "resume":
        resume();
        break;
      case "retry":
        reset(level);
        break;
      case "again":
        bank = 0;
        reset(0);
        break;
      case "next":
        bank = score;
        reset(level + 1);
        break;
      case "games":
        document.querySelector(".cabinet-back").click();
        break;
      case "share":
        challenge(e.target);
        break;
    }
  });
  function tick(now) {
    let dt = clamp((now - prev) / 1000, 0, 0.1);
    prev = now;
    clock += dt;
    if (["run", "breakout", "crash"].includes(state)) {
      while (dt > 0 && state !== "won" && state !== "lost") {
        const step = Math.min(dt, 1 / 120);
        advance(step);
        dt -= step;
      }
      render();
    } else if (state === "ready") render();
    frame = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(() => {
    resize();
    render();
  });
  resize();
  reset(0);
  observer.observe(canvas);
  prev = performance.now();
  frame = requestAnimationFrame(tick);
  return {
    destroy() {
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
  };
}

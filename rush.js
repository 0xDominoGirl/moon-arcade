"use strict";
// Four-hour levels based on a December 2026 sample. O/H/L/C in millions
// from hourly CoinGecko market caps, volume in millions from Coinbase.
// $ARCADE is fictional. No exchange connection or live quotes.
const rushBars = [
  [992.2913, 1004.5994, 992.2913, 1004.5994, 120.36],
  [1004.5994, 1004.5994, 927.0296, 927.0296, 741.25],
  [927.0296, 934.0746, 905.1038, 908.8441, 464.58],
  [908.8441, 951.6164, 897.4529, 951.6164, 648.68],
  [951.6164, 951.6164, 893.5071, 893.5071, 392.42],
  [893.5071, 922.6544, 893.5071, 912.1333, 177.48],
  [912.1333, 931.0546, 907.7768, 908.5816, 111.18],
  [908.5816, 908.5816, 895.7525, 900.5152, 110.42],
  [900.5152, 907.2836, 897.0607, 897.0607, 70.5],
  [897.0607, 918.2733, 894.5469, 894.5469, 134.91],
  [894.5469, 900.7583, 868.8488, 868.8488, 111.2],
  [868.8488, 868.8488, 771.6141, 771.6141, 648.29],
  [771.6141, 785.3032, 748.8972, 785.3032, 704.99],
  [785.3032, 802.0941, 785.3032, 800.9155, 137.0],
  [800.9155, 804.2391, 774.3959, 774.3959, 475.85],
  [774.3959, 774.3959, 733.6842, 733.6842, 376.74],
  [733.6842, 775.6785, 733.6842, 755.0065, 554.08],
  [755.0065, 772.221, 755.0065, 772.1218, 83.75],
  [772.1218, 777.9341, 769.4692, 774.0128, 204.76],
  [774.0128, 776.2744, 765.1814, 776.2744, 55.56],
  [776.2744, 805.1321, 773.9925, 805.1321, 106.08],
  [805.1321, 819.6169, 805.1321, 819.2901, 253.94],
  [819.2901, 830.7406, 811.9336, 830.7406, 122.77],
  [830.7406, 836.7942, 821.9846, 829.7137, 220.74],
  [829.7137, 842.1303, 824.4342, 839.2367, 214.4],
  [839.2367, 845.9731, 836.3649, 839.3391, 47.59],
  [839.3391, 844.0923, 826.7879, 830.4034, 58.49],
  [830.4034, 830.4034, 813.137, 829.7179, 298.86],
  [829.7179, 829.7179, 816.8336, 818.015, 296.91],
  [818.015, 820.4388, 815.2746, 815.3584, 96.45],
  [815.3584, 817.8691, 810.228, 817.8691, 73.46],
  [817.8691, 822.3654, 817.5431, 822.3654, 25.96],
  [822.3654, 863.4, 822.3654, 863.4, 197.91],
  [863.4, 866.0299, 820.8237, 820.8237, 186.92],
  [820.8237, 850.0843, 820.8237, 842.2525, 131.93],
  [842.2525, 842.2525, 831.0056, 831.0056, 63.3],
  [831.0056, 831.0056, 820.044, 827.1381, 92.93],
  [827.1381, 833.1489, 822.6388, 833.1489, 49.48],
  [833.1489, 836.808, 826.1183, 834.3901, 114.9],
  [834.3901, 889.0153, 834.3901, 876.0329, 268.88],
  [876.0329, 876.0329, 854.9441, 854.9441, 434.27],
  [854.9441, 876.6911, 854.9441, 876.6911, 227.12],
  [876.6911, 876.6911, 852.321, 873.9202, 29.08],
  [873.9202, 879.8989, 870.1074, 876.995, 39.11],
  [876.995, 876.995, 863.5909, 875.8948, 64.24],
  [875.8948, 880.1276, 858.1247, 858.1247, 104.66],
  [858.1247, 860.6223, 851.4883, 851.4883, 61.44],
  [851.4883, 851.4883, 832.4919, 833.8215, 108.71],
  [833.8215, 835.8692, 825.8436, 830.5229, 71.74],
  [830.5229, 830.671, 812.6222, 812.6222, 172.99],
  [812.6222, 824.8825, 812.6222, 823.5899, 84.79],
  [823.5899, 823.5899, 792.4034, 807.9555, 263.29],
  [807.9555, 822.9262, 807.9555, 810.0114, 116.5],
  [810.0114, 821.4469, 810.0114, 821.4469, 53.78],
  [821.4469, 822.6311, 816.1751, 822.6311, 64.47],
  [822.6311, 822.6311, 816.7007, 816.7007, 28.52],
  [816.7007, 817.1755, 808.5833, 817.1755, 74.63],
  [817.1755, 817.1755, 806.5901, 816.9567, 96.94],
  [816.9567, 827.3533, 810.437, 820.7039, 83.29],
  [820.7039, 828.3405, 818.2134, 823.9745, 60.16],
  [823.9745, 832.5866, 823.9745, 824.6604, 78.82],
  [824.6604, 871.4699, 824.6604, 866.6168, 101.14],
  [866.6168, 866.6168, 844.229, 844.229, 52.61],
  [844.229, 848.1455, 841.5873, 841.5873, 31.11],
  [841.5873, 850.6529, 836.515, 850.6529, 31.58],
  [850.6529, 850.6529, 840.6737, 845.2845, 55.72],
  [845.2845, 864.9914, 845.2845, 864.9914, 157.56],
  [864.9914, 864.9914, 861.9715, 863.2011, 26.65],
  [863.2011, 866.5439, 853.3256, 860.5726, 63.6],
  [860.5726, 871.2693, 860.5726, 865.9218, 66.08],
  [865.9218, 865.9218, 830.666, 830.666, 75.38],
  [830.666, 830.666, 802.1665, 808.3263, 89.48],
  [808.3263, 808.3263, 780.4736, 787.7382, 48.55],
  [787.7382, 793.3163, 777.8657, 781.9119, 133.04],
  [781.9119, 816.5561, 781.9119, 816.5561, 102.14],
  [816.5561, 834.1734, 799.2196, 799.2196, 134.24],
  [799.2196, 805.8415, 799.2196, 805.8415, 24.69],
];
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

function openRush(root, note, record) {
  const levels = [
    [45, 77],
    [15, 65],
    [0, 77],
  ];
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
 </div>
 <div class="cr-play"><canvas tabindex="0" aria-label="Fly with WASD or the arrow keys. Click red candles or press F to fire. Space launches a bomb."></canvas>
 <div class="cr-modal" hidden><div class="cr-panel" role="dialog" aria-labelledby="cr-title"></div></div></div>
 <div class="cr-foot">
 <span class="cr-desktop"><strong>Click red candles to flip them.</strong></span>
 <span class="cr-mobile"><strong>Tap red candles.</strong> Drag to fly.</span>
 <span class="cr-key"><kbd>WASD</kbd> Fly</span><span class="cr-key"><kbd>Space</kbd> Bomb</span>
 <button class="cr-bomb" aria-pressed="false"></button><button class="cr-soft cr-help">How to play</button>
 </div></section>`;
  const $ = (s) => root.querySelector(".cr " + s),
    canvas = $("canvas"),
    ctx = canvas.getContext("2d"),
    modal = $(".cr-modal"),
    panel = $(".cr-panel");
  const keys = new Set(),
    ship = { x: 0.31, y: 0.29, vx: 0, vy: 0 },
    aim = { x: 0, y: 0, active: false };
  let W,
    H,
    R,
    B,
    dx,
    lo,
    hi,
    frame,
    last = 0,
    time = 0,
    level = -1,
    score = 0,
    goal,
    series,
    shots,
    particles,
    labels,
    targets,
    bombs,
    armed,
    priceMode = false,
    streak,
    wonAt,
    mode,
    drag,
    inspect;
  const format = (x) => (priceMode ? price(x) : amount(x));
  const remaining = () => series.filter((b) => b.red);
  const X = (i) => (i + 0.9) * dx,
    Y = (v) => B - ((v - lo) / (hi - lo)) * B;
  function describe(bar) {
    if (!bar) return;
    const text = ["o", "h", "l", "c"]
      .map(
        (key) =>
          "<span>" +
          key.toUpperCase() +
          ' <b style="color:' +
          (bar.red ? rushDown : rushUp) +
          '">' +
          format(bar[key]) +
          "</b></span>",
      )
      .join("");
    if (text !== inspect) {
      $(".cr-read").innerHTML = text;
      inspect = text;
      $(".cr-vol b").textContent = bar.v.toFixed(2) + "M";
    }
  }
  function update() {
    const cap = series.at(-1).c;
    $(".cr-cap").textContent = cash(cap);
    $(".cr-price").textContent = "$" + price(cap);
    $(".cr-goal").textContent = cash(goal);
    $(".cr-score").textContent = score.toLocaleString("en-US");
    $(".cr-left").textContent = remaining().length + " red left";
    $(".cr-level b").textContent = level + 1 + " / " + levels.length;
    $(".cr-bomb").textContent = armed ? "Pick target" : "Bomb × " + bombs;
    $(".cr-bomb").disabled = bombs === 0 || mode !== "play";
    $(".cr-bomb").setAttribute("aria-pressed", String(armed));
    $(".cr-market").setAttribute("aria-pressed", String(!priceMode));
    $(".cr-token").setAttribute("aria-pressed", String(priceMode));
    $(".cr-help").disabled = mode !== "play";
    inspect = null;
    describe(series.at(-1));
  }
  function bounds() {
    const min = Math.min(...series.map((b) => b.dl)),
      max = Math.max(goal, ...series.map((b) => b.dh));
    const range = Math.max(50, max - min);
    lo = Math.max(0, min - range * 0.25);
    hi = max + range * 0.25;
  }
  function start(i) {
    level = i;
    if (!i) score = 0;
    const [from, to] = levels[i];
    series = rushBars.slice(from, to).map(([o, h, l, c, v], j) => ({
      i: j,
      o,
      h,
      l,
      c,
      v,
      do: o,
      dh: h,
      dl: l,
      dc: c,
      red: c < o,
      when: (from + j) * 4,
    }));
    const peak = Math.max(...series.map((b) => b.h));
    const finish = series[0].o + series.reduce((sum, b) => sum + Math.abs(b.c - b.o), 0);
    goal = Math.round(peak + (finish - peak) * 0.32);
    bombs = [2, 3, 4][level];
    armed = false;
    streak = 0;
    shots = [];
    particles = [];
    labels = [];
    targets = [];
    mode = "play";
    wonAt = null;
    keys.clear();
    drag = null;
    aim.active = false;
    Object.assign(ship, { x: 0.3, y: 0.29, vx: 0, vy: 0 });
    modal.hidden = true;
    bounds();
    resize();
    update();
    canvas.focus({ preventScroll: true });
  }
  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = W - (W < 640 ? 66 : 96);
    B = H - (H < 310 ? 23 : 34);
    dx = R / (series.length + 1.5);
  }
  function pick(x, y, limit = true) {
    let best = null,
      dist = Infinity;
    for (const bar of series) {
      if (!bar.red || bar.pending) continue;
      const a = Math.abs(X(bar.i) - x),
        b = Math.max(0, Y(bar.do) - y, y - Y(bar.dc));
      const d = Math.hypot(a, b);
      if (d < dist) {
        dist = d;
        best = bar;
      }
    }
    return !limit || dist <= Math.max(touch || W < 650 ? 24 : 14, dx * 0.64) ? best : null;
  }
  function center(bar) {
    return { x: X(bar.i), y: Y((bar.do + bar.dc) / 2) };
  }
  function fire(x, y, bomb = false, auto = false) {
    if (mode !== "play" || wonAt !== null || (bomb && !bombs)) return;
    const bar = pick(x, y, !bomb && !auto);
    if (!bar) {
      streak = 0;
      shots.push({ at: time, x: ship.x * R, y: ship.y * B, to: { x, y }, duration: 0.17, hit: [] });
      note("tap");
      return;
    }
    const to = center(bar);
    const perfect =
      !bomb &&
      !auto &&
      Math.abs(x - to.x) < clamp(dx * 0.19, 3, 8) &&
      Math.abs(y - to.y) < clamp(Math.abs(Y(bar.do) - Y(bar.dc)) * 0.22, 4, 12);
    const hit = bomb
      ? remaining()
          .filter((b) => !b.pending)
          .sort((a, b) => Math.abs(a.i - bar.i) - Math.abs(b.i - bar.i))
          .slice(0, 3)
      : [bar];
    if (bomb) {
      bombs--;
      armed = false;
      update();
    }
    hit.forEach((b) => (b.pending = true));
    const distance = Math.hypot(to.x - ship.x * R, to.y - ship.y * B);
    shots.push({
      at: time,
      x: ship.x * R,
      y: ship.y * B,
      to,
      hit,
      bar,
      perfect,
      bomb,
      duration: reduce ? 0.05 : clamp(distance / 2350, 0.12, 0.32),
    });
    note("tap");
  }
  function burst(bar, color, count) {
    if (reduce) return;
    const p = center(bar);
    for (let j = 0; j < count; j++) {
      const a = j * 2.4,
        r = 45 + Math.random() * 160;
      particles.push({
        x: p.x,
        y: p.y,
        vx: r * Math.cos(a),
        vy: r * Math.sin(a) - 35,
        at: time,
        color: [color, "#fff6d9", "#ffca43", "#ff5060"][j % 4],
        size: 2 + Math.random() * 4,
      });
    }
  }
  function land(shot) {
    if (!shot.hit.length) return;
    streak = shot.perfect ? streak + 1 : 0;
    const god = streak === 3;
    if (god) streak = 0;
    const special = god || shot.perfect;
    const pts = god ? 1000 : shot.perfect ? 500 : 100 * shot.hit.length;
    for (const b of shot.hit) {
      const height = Math.max(b.o - b.c, god ? 600 : shot.perfect ? 300 : 3);
      const move = b.o + height - b.c;
      b.c = b.o + height;
      b.h = Math.max(b.h, b.c + height * 0.025);
      b.red = false;
      b.pending = false;
      b.lit = time;
      for (let j = b.i + 1; j < series.length; j++) {
        const next = series[j];
        for (const k of ["o", "h", "l", "c"]) next[k] += move;
      }
      burst(b, rushUp, special ? 42 : 18);
    }
    score += pts;
    record(score);
    labels.push({
      at: time,
      bar: shot.bar,
      title: god ? "GOD CANDLE" : shot.perfect ? "PERFECT HIT" : shot.bomb ? "BLAST" : "",
      pts,
    });
    note(special ? "win" : "correct");
    if (!remaining().length && series.at(-1).c >= goal) {
      mode = "cleared";
      wonAt = time;
      keys.clear();
      armed = false;
      drag = null;
      note("win");
    }
    update();
  }
  function showPanel(help) {
    keys.clear();
    drag = null;
    mode = help ? "help" : "won";
    modal.hidden = false;
    const final = level === levels.length - 1;
    panel.innerHTML = help
      ? `<small>CANDLE RUSH · $ARCADE</small><h2 id="cr-title">Turn it green</h2>
 <p>Clear every red candle and push the simulated market cap past the all-time high target.</p>
 <p>Fly with WASD, arrow keys or a drag. Click or tap a red candle to flip it for 100 points. F targets the nearest red.</p>
 <p>Hit the center for a <b>Perfect Hit</b> worth 500. Three in a row earn a <b>God Candle</b> worth 1,000. Space or Bomb flips up to three reds.</p>
 <button class="cr-cta" data-rush="resume">Resume</button>`
      : `<small>LEVEL ${level + 1} COMPLETE · ${remaining().length} RED LEFT</small><h2 id="cr-title">All-time high!</h2>
 <p>${final ? "You cleared all three charts. " : ""} $ARCADE reached <b>${cash(series.at(-1).c)}</b> in the game. Your score is <b>${score.toLocaleString("en-US")}</b>.</p>
 <div class="cr-actions">${final ? "" : '<button class="cr-cta" data-rush="next">Next level</button>'}
 <button class="${final ? "cr-cta" : ""}" data-rush="replay">Play again</button>
 <button data-rush="games">More games</button><button class="cr-yellow" data-rush="share">Challenge a friend</button></div>`;
    update();
    panel.querySelector("button").focus({ preventScroll: true });
  }
  async function challenge(btn) {
    const text =
      "I scored " +
      score.toLocaleString("en-US") +
      " on Candle Rush and cleared level " +
      (level + 1) +
      ". Can you beat it?";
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
  function chart() {
    const small = W < 640 || H < 300,
      fs = small ? 11 : 14;
    const axis = "#a8adbe",
      grid = "#242730",
      width = Math.max(2, Math.floor(dx * (dx > 26 ? 0.56 : 0.72)));
    const cap = series.at(-1).dc,
      cy = Y(cap),
      gy = Y(goal),
      color = series.at(-1).red ? rushDown : rushUp;
    const raw = (hi - lo) / Math.max(4, Math.floor(B / (small ? 41 : 62))),
      unit = 10 ** Math.floor(Math.log10(raw)),
      step = unit * [1, 2, 2.5, 5, 10].find((n) => n * unit >= raw);
    box(0, 0, W, H, "#0e1015");
    for (let v = Math.ceil(lo / step) * step; v < hi; v += step) {
      const y = Math.round(Y(v)) + 0.5;
      line(0, y, R, y, grid);
      if (y > 14 && y < B - 14 && Math.abs(y - cy) > 21 && Math.abs(y - gy) > 18)
        text(priceMode ? price(v) : v >= 1000 ? (v / 1000).toFixed(2) + "B" : +v.toFixed(1) + "M", R + 7, y, axis, fs);
    }
    const skip = Math.max(1, Math.ceil((small ? 74 : 115) / dx));
    const maxVol = Math.max(...series.map((b) => b.v));
    for (const b of series) {
      const x = X(b.i),
        color = b.red ? rushDown : rushUp;
      if (b.i % skip === Math.floor(skip / 2) && x < R - 22) {
        line(Math.round(x) + 0.5, 0, Math.round(x) + 0.5, B, grid);
        const day = 3 + Math.floor(b.when / 24),
          hour = String(b.when % 24).padStart(2, "0");
        text(day + " Dec " + hour + "h", x, B + (H - B) / 2, axis, fs, "center");
      }
      const h = (B * 0.125 * b.v) / maxVol;
      box(x - width / 2, B - h, width, h, color + "72");
    }
    line(R, 0, R, B, "#383a42");
    line(0, B, W, B, "#383a42");
    ctx.setLineDash([5, 5]);
    line(0, gy, R, gy, "#d3a64baf");
    ctx.setLineDash([]);
    if (Math.abs(gy - cy) > 22) text("ATH", R + 8, gy, "#ffcf5c", fs);
    const label = small ? "$ARCADE · 4h" : "$ARCADE / USD  ·  4h  ·  " + (priceMode ? "Price" : "Market cap");
    text(label, 16, small ? 16 : 24, "#d8dce8", small ? 12 : 17);
    const reds = remaining();
    const hovered = aim.active && mode === "play" ? pick(aim.x, aim.y) : null;
    const target =
      hovered ||
      (!aim.active && mode === "play" ? reds.find((b) => b.i > series.length * 0.51 && !b.pending) || reds[0] : null);
    const underPointer =
      aim.active && aim.x < R && aim.y < B ? series[clamp(Math.round(aim.x / dx - 0.9), 0, series.length - 1)] : null;
    describe(hovered || underPointer || series.at(-1));
    for (const b of series) {
      const x = Math.round(X(b.i)) + 0.5,
        top = Y(Math.max(b.do, b.dc)),
        h = Math.max(2, Math.abs(Y(b.do) - Y(b.dc)));
      const lit = time - b.lit < 0.56,
        ink = b.red ? rushDown : lit ? "#25f9b1" : rushUp;
      if (lit && !reduce) {
        ctx.shadowColor = "#08ed99";
        ctx.shadowBlur = 13;
      }
      line(x, Y(b.dh), x, Y(b.dl), ink, 1.25);
      box(x - width / 2, top, width, h, ink);
      ctx.shadowBlur = 0;
      if (target === b || b.pending) {
        const a = width / 2 + Math.min(dx * 0.2, 6),
          d = Math.min(7, a * 0.65);
        for (const side of [-1, 1])
          for (const end of [-1, 1]) {
            const u = x + a * side,
              v = top + h / 2 + (h / 2 + 5) * end;
            line(u, v, u - side * d, v, "#ffdb6a", 2);
            line(u, v, u, v - end * d, "#ffdb6a", 2);
          }
        if (width > 7) box(x - 1.5, top + h / 2 - 1.5, 3, 3, "#fff5d5");
      }
    }
    ctx.setLineDash([2, 4]);
    line(0, cy, R, cy, color);
    ctx.setLineDash([]);
    box(R, cy - 12, W - R, 24, color);
    text(format(cap), R + (W - R) / 2, cy, "#fff", fs, "center");
    drawPlayer(target);
  }
  function drawPlayer(target) {
    const sx = ship.x * R,
      sy = ship.y * B + (reduce ? 0 : Math.sin(time * 3.5) * 3);
    const t = target ? center(target) : aim.active ? aim : { x: sx + 150, y: sy + 20 };
    const dir = t.x < sx ? -1 : 1;
    const w = Math.min(R * 0.29, Math.max(86, Math.min(170, B * 0.34))),
      h = w * 0.567;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(dir, 1);
    ctx.rotate(clamp(Math.atan2(t.y - sy, Math.abs(t.x - sx)) - 0.17, -1.35, 1.26));
    if (rushSprite.naturalWidth) ctx.drawImage(rushSprite, -w * 0.57, -h * 0.5, w, h);
    else {
      box(-13, -12, 25, 25, "#e1c3ff");
      box(-1, -9, 14, 10, "#ffbd36");
    }
    ctx.restore();
    for (const shot of shots) {
      const p = clamp((time - shot.at) / shot.duration, 0, 1),
        to = shot.bar ? center(shot.bar) : shot.to;
      const x = shot.x + (to.x - shot.x) * p,
        y = shot.y + (to.y - shot.y) * p;
      if (shot.bomb) {
        ctx.beginPath();
        ctx.arc(x, y - 45 * Math.sin(p * Math.PI), 9, 0, Math.PI * 2);
        ctx.fillStyle = "#ffd263";
        ctx.fill();
      } else {
        const angle = Math.atan2(to.y - shot.y, to.x - shot.x);
        const u = Math.cos(angle) * 16,
          v = Math.sin(angle) * 16;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#fa8310";
        line(x - u, y - v, x, y, "#ffb728", 5);
        ctx.shadowBlur = 0;
        line(x - u, y - v, x, y, "#fff6b9", 2);
      }
    }
    for (const pt of particles) {
      const t = time - pt.at;
      ctx.globalAlpha = Math.max(0, 1 - t / 0.6);
      box(pt.x + pt.vx * t, pt.y + pt.vy * t + 210 * t * t, pt.size, pt.size, pt.color);
    }
    ctx.globalAlpha = 1;
    for (const l of labels) {
      const t = time - l.at,
        x = clamp(X(l.bar.i), 80, W - 88),
        y = clamp(Y(l.bar.dh) - 36 - (reduce ? 0 : 22 * t), 43, B - 20);
      ctx.globalAlpha = clamp((1.05 - t) * 4, 0, 1);
      ctx.shadowBlur = 6;
      ctx.shadowColor = "#07060b";
      text(l.title, x, y - 18, "#ffcf56", W < 700 ? 14 : 20, "center", true);
      text("+" + l.pts, x, y + 5, "#fff6d8", W < 700 ? 19 : 25, "center", true);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (mode === "play" || mode === "cleared") {
      time += dt;
      const key = (...ids) => Number(ids.some((k) => keys.has(k)));
      const ax = key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
        ay = key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp");
      const power = Math.min(R * 0.8, B * 1.25) / Math.max(1, Math.hypot(ax, ay));
      ship.vx += (ax * power - ship.vx) * (1 - Math.exp(-dt * 13));
      ship.vy += (ay * power - ship.vy) * (1 - Math.exp(-dt * 13));
      if (!drag) {
        ship.x = clamp(ship.x + (ship.vx * dt) / R, 0.045, 0.96);
        ship.y = clamp(ship.y + (ship.vy * dt) / B, 0.08, 0.94);
      }
      shots = shots.filter((s) => {
        if (time - s.at < s.duration) return true;
        land(s);
        return false;
      });
      labels = labels.filter((l) => time - l.at < 1.05);
      particles = particles.filter((p) => time - p.at < 0.6);
      const ease = reduce ? 1 : 1 - Math.exp(-dt * 11);
      for (const b of series) for (const k of ["o", "c", "l", "h"]) b["d" + k] += (b[k] - b["d" + k]) * ease;
      if (mode === "cleared" && time - wonAt > (reduce ? 0.15 : 1.18)) showPanel(false);
    }
    if (W && H) {
      bounds();
      chart();
    }
    if (mode === "play" || mode === "cleared") frame = requestAnimationFrame(tick);
  }
  function resume() {
    modal.hidden = true;
    mode = "play";
    update();
    canvas.focus({ preventScroll: true });
    run();
  }
  function run() {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  on(canvas, "pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0 || mode !== "play") return;
    e.preventDefault();
    canvas.focus({ preventScroll: true });
    const p = point(e);
    Object.assign(aim, p, { active: true });
    if (e.pointerType === "touch" || (Math.hypot(ship.x * R - p.x, ship.y * B - p.y) < 24 && !pick(p.x, p.y))) {
      drag = { ...p, id: e.pointerId, moving: false };
      canvas.setPointerCapture(e.pointerId);
    } else fire(p.x, p.y, armed);
  });
  on(canvas, "pointermove", (e) => {
    if (!e.isPrimary) return;
    const p = point(e);
    Object.assign(aim, p, { active: true });
    if (!drag || drag.id !== e.pointerId) return;
    if (Math.hypot(p.x - drag.x, p.y - drag.y) > 9) drag.moving = true;
    if (drag.moving) {
      ship.x = clamp(p.x / R, 0.05, 0.95);
      ship.y = clamp(p.y / B, 0.09, 0.93);
    }
  });
  on(canvas, "pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moving) fire(drag.x, drag.y, armed);
    drag = null;
    aim.active = false;
  });
  on(canvas, "pointercancel", () => (drag = null));
  on(canvas, "pointerleave", () => (aim.active = false));
  on(window, "blur", () => {
    keys.clear();
    drag = null;
  });
  on(document, "keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || mode !== "play") return;
    const key = e.code;
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) {
      e.preventDefault();
      keys.add(key);
      return;
    }
    if (key === "Space" && e.target.closest("button,a")) return;
    if (!["Space", "KeyF"].includes(key)) return;
    e.preventDefault();
    if (e.repeat) return;
    const p = aim.active ? aim : { x: ship.x * R, y: ship.y * B };
    fire(p.x, p.y, key === "Space", true);
  });
  on(document, "keyup", (e) => keys.delete(e.code));
  on(root.closest("dialog").querySelector("#pizza-sound"), "click", (e) => {
    if (e.detail && mode === "play") canvas.focus({ preventScroll: true });
  });
  on($(".cr-help"), "click", () => showPanel(true));
  on($(".cr-bomb"), "click", () => {
    armed = !armed;
    update();
    canvas.focus({ preventScroll: true });
  });
  for (const key of ["market", "token"])
    on($(".cr-" + key), "click", () => {
      priceMode = key === "token";
      update();
      canvas.focus({ preventScroll: true });
      run();
    });
  on(panel, "click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    switch (btn.dataset.rush) {
      case "resume":
        resume();
        break;
      case "next":
        start(level + 1);
        run();
        break;
      case "replay":
        start(0);
        run();
        break;
      case "games":
        root.closest("dialog").querySelector(".cabinet-back").click();
        break;
      case "share":
        challenge(btn);
        break;
    }
  });
  const observer = new ResizeObserver(() => {
    resize();
    run();
  });
  start(0);
  observer.observe(canvas);
  run();
  return {
    destroy() {
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
  };
}

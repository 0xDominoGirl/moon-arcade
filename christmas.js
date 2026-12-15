"use strict";

// A Very Crypto Christmas
const openChristmas = (() => {
  const values = { BTC: 100, ETH: 100, SOL: 100, SHIB: 25, PEPE: 25, airdrop: 500, elf: -150 };
  const white = "#fffaff",
    gold = "#ffdc62";
  const images = ["village", "coinlogos", "pizzashop"].map((name) => {
    const image = new Image();
    image.src = "assets/" + name + ".png";
    return image;
  });
  const [village, atlas, shop] = images;
  const ready = Promise.all(images.map((img) => img.decode()));
  const sprites = {};
  function makeSprite(type) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const info = {
      BTC: ["#ffac12", "#fff495", "#ad4302", 25],
      SHIB: ["#ff5832", "#ffbb73", "#9c002c", 144],
      PEPE: ["#53c837", "#cdfd60", "#126439", 122],
      SOL: ["#2cffcf"],
      ETH: ["#d989ff"],
    };
    function box(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function star(x, y, k, col = white) {
      box(x - k / 2, y - k * 3.5, k, 7 * k, col);
      box(x - 3.5 * k, y - k / 2, 7 * k, k, col);
      box(x - 1.5 * k, y - 1.5 * k, 3 * k, 3 * k, col);
    }
    function disk(x, y, r, c) {
      for (let j = -r; j <= r; j++) {
        let dx = Math.round(Math.sqrt(r * r - j * j));
        box(x - dx, y + j, 2 * dx + 1, 1, c);
      }
    }
    function rect(x, y, w, h, k, c) {
      box(x + 2 * k, y, w - 4 * k, h, c);
      box(x + k, y + k, w - 2 * k, h - 2 * k, c);
      box(x, y + 2 * k, w, h - 4 * k, c);
    }
    function ring(x, y, sz, type) {
      let [main, hi, shade, id] = info[type];
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(sz / 80, sz / 80);
      ctx.imageSmoothingEnabled = false;
      if (type === "SOL" || type === "ETH") {
        ctx.drawImage(shop, type === "SOL" ? 768 : 0, type === "SOL" ? 0 : 192, 192, 192, -43, -43, 86, 86);
      } else {
        disk(0, 1, 39, "#17042b");
        disk(0, 0, 38, shade);
        disk(0, -1, 37, main);
        for (let j = -37; j < 37; j++) {
          let a = Math.round(Math.sqrt(37 * 37 - j * j));
          if (Math.abs(j) < 32)
            for (let side of [-1, 1])
              box(
                side === 1 ? a - 4 : -a,
                j,
                5,
                1,
                Math.abs(j) % 13 < 2 ? shade : Math.abs(j) % 13 < 5 ? hi : main,
              );
        }
        disk(0, -1, 35, hi);
        disk(0, 0, 34, main);
        disk(0, 0, 31, shade);
        disk(0, 1, 30, hi);
        disk(0, 0, 30, main);
        for (let j = -29; j < 30; j++) {
          let a = Math.round(Math.sqrt(29 * 29 - j * j));
          ctx.globalAlpha = (0.42 * (j + 30)) / 60;
          box(-a, j, 2 * a + 1, 1, shade);
        }
        ctx.globalAlpha = 1;
        if (type === "BTC") {
          ctx.translate(0, 0);
          ctx.rotate(0.22);
          for (const [col, y] of [
            [shade, 2],
            ["#fff7cb", 0],
          ]) {
            box(-14, -18 + y, 21, 5, col);
            box(-10, -14 + y, 7, 29, col);
            box(-14, 13 + y, 22, 5, col);
            box(-6, -3 + y, 15, 6, col);
            for (let x of [-7, 2]) {
              box(x, -23 + y, 4, 6, col);
              box(x, 17 + y, 4, 6, col);
            }
            for (let k of [-17, 0]) {
              box(5, y + k, 6, 17, col);
              box(10, k + 3 + y, 4, 11, col);
              box(13, k + 5 + y, 2, 7, col);
            }
          }
        } else {
          ctx.drawImage(atlas, (id % 16) * 64, Math.floor(id / 16) * 64, 64, 64, -30, -30, 60, 60);
        }
      }
      ctx.restore();
    }

    // Pixel sleigh with a stack of parcels, the MoonPay mark and a curved gold runner.
    function sleigh(x, y, width) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(width / 48, width / 48);
      ctx.translate(-24, -18);
      const ink = "#180635",
        honey = "#ffad1b",
        light = "#ffeda0";
      function parcel(x, y, w, h, body, side, ribbon) {
        const mid = x + Math.floor(w / 2) - 1;
        rect(x, y, w, h, 1, ink);
        box(x + 1, y + 1, w - 2, h - 2, side);
        box(x + 1, y + 2, w - 4, h - 4, body);
        box(x + 1, y + 4, w - 2, 1, side);
        box(x, y + 1, w, 3, ink);
        box(x + 1, y + 1, w - 2, 2, body);
        box(x + 1, y + 1, w - 2, 1, white + "88");
        box(mid, y, 2, h - 1, ribbon);
        box(mid - 2, y - 2, 2, 2, ribbon);
        box(mid + 2, y - 2, 2, 2, ribbon);
        box(mid - 3, y - 1, 8, 1, ribbon);
      }
      parcel(16, 4, 13, 14, "#ff3656", "#a11045", light);
      parcel(6, 9, 13, 10, "#44efab", "#00a989", light);
      parcel(26, 10, 10, 10, "#ffc042", "#de6513", "#ff315a");
      for (const a of [11, 32]) {
        box(a, 27, 5, 8, ink);
        box(a + 1, 28, 3, 5, honey);
        box(a + 1, 29, 1, 4, light);
      }
      rect(1, 32, 41, 4, 1, ink);
      box(2, 33, 39, 2, honey);
      box(3, 33, 38, 1, light);
      box(41, 30, 4, 4, ink);
      box(43, 26, 4, 6, ink);
      box(40, 32, 3, 2, honey);
      box(42, 30, 3, 2, light);
      box(44, 27, 2, 4, honey);
      box(44, 27, 2, 1, light);
      // High back, low seat and upturned nose.
      const hull = [
        [2, 12],
        [1, 13],
        [1, 13],
        [2, 13],
        [3, 14],
        [3, 15],
        [4, 16],
        [4, 17],
        [4, 39],
        [4, 40],
        [4, 42],
        [4, 43],
        [4, 43],
        [5, 42],
        [5, 41],
        [6, 40],
        [7, 39],
        [8, 38],
        [10, 36],
        [12, 34],
      ];
      hull.forEach(([l, r], j) => {
        box(l, 10 + j, r - l, 1, ink);
        if (j > 0 && j < 19) box(l + 1, 10 + j, r - l - 2, 1, j < 4 ? "#d19aff" : j > 15 ? "#4c0baa" : "#892eff");
      });
      rect(36, 13, 9, 11, 2, ink);
      rect(37, 14, 7, 9, 1, "#9b4bff");
      rect(37, 14, 7, 4, 1, honey);
      box(38, 14, 5, 1, light);
      box(3, 11, 8, 2, honey);
      box(3, 11, 8, 1, light);
      box(5, 14, 2, 9, "#bd6eff");
      box(7, 23, 2, 2, "#bd6eff");
      box(13, 18, 24, 1, "#d496ff");
      box(10, 27, 25, 1, honey);
      box(12, 28, 21, 1, light);
      disk(22, 21, 7, "#4707a0");
      disk(22, 21, 6, "#871bff");
      disk(20, 23, 3, white);
      box(23, 17, 3, 3, white);
      star(31, 22, 0.7, light);
      star(12, 21, 0.7, light);
      ctx.restore();
    }

    function elf() {
      ctx.scale(4, 4);
      const ink = "#19062c",
        plum = "#4d0a9e",
        purple = "#902cff",
        skin = "#ffcb93",
        rose = "#ff856b";
      // Collar, mittens and the elf's pointed ears.
      rect(9, 35, 30, 13, 3, ink);
      rect(11, 36, 26, 12, 2, "#088775");
      rect(14, 38, 20, 7, 1, "#19d491");
      box(22, 42, 4, 4, gold);
      for (const mirror of [false, true]) {
        ctx.save();
        if (mirror) {
          ctx.translate(48, 0);
          ctx.scale(-1, 1);
        }
        for (let j = 0; j < 10; j++) {
          const x = 1 + Math.floor(j * 0.72);
          box(x, 23 + j, 13 - x, 1, ink);
          if (j > 1 && j < 9) box(x + 1, 23 + j, 12 - x, 1, j < 6 ? skin : rose);
        }
        rect(5, 39, 11, 9, 2, ink);
        rect(6, 40, 9, 7, 2, "#e12950");
        box(8, 41, 5, 2, "#ff958a");
        ctx.restore();
      }
      rect(9, 15, 30, 25, 3, ink);
      rect(11, 19, 26, 19, 3, "#b24b28");
      rect(13, 22, 22, 16, 2, rose);
      rect(13, 22, 22, 14, 2, skin);
      for (const x of [16, 29]) {
        box(x, 26, 3, 5, ink);
        box(x, 26, 1, 1, white);
        box(x - 1, 24, 4, 1, "#8a351b");
      }
      box(14, 31, 4, 2, rose);
      box(30, 31, 4, 2, rose);
      box(21, 32, 6, 2, ink);
      box(22, 34, 4, 2, ink);
      box(23, 34, 2, 1, "#ff7888");
      // Pom-pom hat with a white MoonPay mark.
      for (let j = 0; j < 17; j++) {
        let x = 9 + Math.floor((16 - j) ** 1.18),
          end = j < 5 ? 39 + j : 36 + Math.floor(j / 5);
        box(x, 2 + j, end - x, 1, ink);
        if (j > 0) {
          box(x + 1, 2 + j, end - x - 2, 1, plum);
          box(x + 2, 2 + j, Math.max(1, end - x - 7), 1, purple);
          box(x + 2, 2 + j, 2, 1, "#ce9aff");
        }
      }
      rect(36, 6, 10, 10, 2, ink);
      rect(37, 7, 8, 8, 2, gold);
      box(39, 8, 4, 2, white);
      disk(23, 14, 3, white);
      disk(28, 9, 1, white);
      rect(7, 18, 34, 7, 2, ink);
      rect(8, 19, 32, 5, 1, "#bfa7f1");
      rect(9, 19, 29, 3, 1, white);
    }
    function airdrop() {
      ctx.scale(4, 4);
      const ink = "#052143",
        light = "#bcfffb";
      for (const anchor of [3, 16, 31, 44]) {
        for (let j = 0; j < 17; j++) {
          const x = Math.round(anchor + ((anchor < 24 ? 16 - anchor : 31 - anchor) * j) / 16);
          box(x - 1, 14 + j, 3, 2, ink);
          box(x, 14 + j, 1, 2, light);
        }
      }
      // Alternating mint and cream panels above the parachute lines.
      for (let x = 1; x < 47; x++) {
        const h = Math.floor(Math.sqrt(1 - ((x - 23.5) / 23) ** 2) * 15);
        const band = Math.floor((x - 1) / 9.2),
          bottom = 20 - Math.round(Math.abs(((x - 1) % 9.2) - 4.6) * 0.6);
        box(x, 16 - h, 1, bottom - 16 + h, ink);
        if (x === 1 || x === 46) continue;
        const seam = Math.abs(x - 24) < h * 0.42 || Math.abs(x - 24) > h * 1.05;
        box(x, 17 - h, 1, bottom - 18 + h, seam ? "#10e799" : "#faffde");
        box(x, 17 - h, 1, 2, seam ? "#93ffca" : "#ffffff");
        box(x, bottom - 4, 1, 3, band % 2 ? "#81c7c9" : "#0b987c");
      }
      rect(12, 28, 24, 19, 2, ink);
      rect(13, 29, 22, 17, 1, "#c36021");
      box(14, 30, 20, 13, "#ffc540");
      box(14, 33, 20, 2, "#ff9325");
      box(16, 29, 3, 17, "#8d3b1b");
      box(29, 29, 3, 17, "#8d3b1b");
      box(17, 29, 1, 14, "#ffe28a");
      box(30, 29, 1, 14, "#ffe28a");
      disk(24, 37, 7, ink);
      disk(24, 37, 6, "#04785d");
      box(23, 32, 3, 10, white);
      box(20, 36, 9, 2, white);
      box(21, 38, 7, 2, white);
      box(22, 40, 5, 1, white);
      star(38, 26, 1, white);
      star(9, 33, 1, gold);
    }
    if (type === "elf") elf();
    else if (type === "airdrop") airdrop();
    else if (type === "sleigh") sleigh(96, 96, 192);
    else ring(96, 96, 188, type);
    return canvas;
  }

  function drawCover() {
    const canvas = document.querySelector("#christmas-cover");
    const ctx = canvas.getContext("2d");
    ctx.drawImage(village, 0, village.height * 0.078, village.width, village.height * 0.57, 0, 0, 980, 315);
    for (const [type, x, y, s] of [
      ["sleigh", 282, 8, 136],
      ["SOL", 95, 99, 100],
      ["elf", 429, 78, 123],
      ["airdrop", 608, 26, 125],
      ["BTC", 767, 91, 111],
    ]) {
      ctx.drawImage(sprites[type], x, y, s, s);
    }
    ctx.fillStyle = "#ffffffcc";
    for (let j = 0; j < 140; j++) ctx.fillRect(Math.random() * 980, Math.random() * 315, 2 + (j % 4), 2 + (j % 4));
  }
  const loaded = ready
    .then(() => {
      for (const type of [...Object.keys(values), "sleigh"]) sprites[type] = makeSprite(type);
      drawCover();
      return true;
    })
    .catch(() => false);
  // Background and chimney anchors share the same art coordinates. Narrow
  // screens use three rows of two, with the nearest roof layered in front.
  function rooftops(canvas, w, h, dpr) {
    const ctx = canvas.getContext("2d");
    const portrait = w / h < 1.13;
    const W = portrait ? 650 : 1000,
      H = portrait ? 740 : 563;
    const scaleY = Math.min(h / H, (w / W) * 1.45);
    const top = h - H * scaleY;
    ctx.setTransform((dpr * w) / W, 0, 0, dpr * scaleY, 0, top * dpr);
    if (top > 0) {
      const sky = ctx.createLinearGradient(0, -top / scaleY, 0, 0);
      sky.addColorStop(0, "#0b0626");
      sky.addColorStop(1, "#12053b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, -top / scaleY, W, top / scaleY + 1);
    }
    if (portrait) {
      ctx.drawImage(village, -33, 0, 1000, 563);
      ctx.save();
      ctx.beginPath();
      // Trace the snowy roofline so the two lower chimneys sit in front of the houses.
      const edge = [
        [0, 534],
        [12, 536],
        [85, 614],
        [113, 615],
        [113, 600],
        [131, 586],
        [216, 586],
        [238, 600],
        [238, 627],
        [251, 610],
        [329, 609],
        [358, 601],
        [372, 601],
        [398, 626],
        [431, 626],
        [431, 600],
        [449, 586],
        [533, 586],
        [556, 600],
        [556, 638],
        [650, 643],
      ];
      // Cap the back roof at its eaves before placing the snow-covered gable.
      ctx.fillStyle = "#251974";
      ctx.fillRect(0, 560, 650, 90);
      for (let y = 560; y < 645; y += 18) {
        ctx.fillStyle = "#130c49";
        ctx.fillRect(0, y, 650, 3);
        for (let x = y % 36; x < 650; x += 40) ctx.fillRect(x, y, 2, 18);
      }
      // Uneven snow covers the roof ridge between the second and third rows.
      for (let x = 0; x < 650; x += 4) {
        const y = 547 + 3 * Math.round(Math.sin(x * .07) + Math.sin(x * .14) * .6);
        ctx.fillStyle = "#100941";
        ctx.fillRect(x, y + 4, 5, 24);
        ctx.fillStyle = "#6464d8";
        ctx.fillRect(x, y, 5, 24);
        ctx.fillStyle = "#a6acff";
        ctx.fillRect(x, y, 5, 17);
        ctx.fillStyle = "#d5dbff";
        ctx.fillRect(x, y, 5, 6);
      }
      ctx.moveTo(0, 534);
      for (const [x, y] of edge) ctx.lineTo(x, y);
      ctx.lineTo(650, 740);
      ctx.lineTo(0, 740);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(village, -94, 177, 1000, 563);
      ctx.restore();
    } else ctx.drawImage(village, 0, 0, 1000, 563);
    const anchors = portrait
      ? [
          [115, 268],
          [469, 268],
          [236, 420],
          [554, 420],
          [175, 597],
          [493, 597],
        ]
      : [
          [148, 268],
          [502, 268],
          [840, 268],
          [269, 420],
          [587, 420],
          [912, 420],
        ];
    return anchors.map(([x, y]) => ({
      x: (x * w) / W,
      y: top + y * scaleY,
      size: Math.min((w / W) * 94, scaleY * 118),
    }));
  }

  function open(root, note, save) {
    const controller = new AbortController(),
      { signal } = controller;
    const event = (node, kind, fn) => node.addEventListener(kind, fn, { signal });
    root.innerHTML = `
      <section class="xmas">
        <canvas class="xm-town" aria-hidden="true"></canvas>
        <canvas class="xm-action" aria-hidden="true"></canvas>
        <div class="xm-taps"></div>
        <canvas class="xm-snow" aria-hidden="true"></canvas>
        <div class="xm-hud" hidden>
          <div><small>Score</small><b class="xm-score">0</b></div>
          <div class="xm-clock"><b>01:00</b><span></span></div>
          <button type="button" aria-label="Pause game" class="xm-pause">Ⅱ</button>
        </div>
        <div class="xm-flash" role="status"></div>
        <div class="xm-overlay"><p class="xm-loading">Loading rooftops…</p></div>
      </section>`;
    const find = (s) => root.querySelector(s);
    const stage = find(".xmas"),
      back = find(".xm-town"),
      canvas = find(".xm-action"),
      snow = find(".xm-snow");
    const ctx = canvas.getContext("2d"),
      flakes = snow.getContext("2d");
    const panel = find(".xm-overlay"),
      hud = find(".xm-hud"),
      score = find(".xm-score"),
      clock = find(".xm-clock b"),
      bar = find(".xm-clock span"),
      flash = find(".xm-flash");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fmt = (n) => n.toLocaleString("en-US");
    let w,
      h,
      spots = [],
      particles = [],
      raf,
      resizeObserver,
      mode = "loading",
      prev = 0,
      t = 0,
      weather = 0;
    let points = 0,
      coins = 0,
      drops = 0,
      elves = 0,
      targets = [],
      effects = [],
      next = 0,
      dropTimes = [],
      flashUntil = 0;
    const slots = Array.from({ length: 6 }, (_, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.hidden = true;
      button.className = "xm-target";
      const hit = (e) => {
        if (e.type === "pointerdown" && e.button !== 0) return;
        if (e.type === "click" && e.detail !== 0) return;
        collect(i);
      };
      event(button, "pointerdown", hit);
      event(button, "click", hit);
      find(".xm-taps").append(button);
      return button;
    });
    function icon(type) {
      return '<canvas width="192" height="192" data-icon="' + type + '" aria-hidden="true"></canvas>';
    }
    function modal(content, focus) {
      panel.hidden = false;
      panel.innerHTML = '<div class="xm-panel arcade-panel">' + content + "</div>";
      panel.querySelectorAll("canvas").forEach((c) => c.getContext("2d").drawImage(sprites[c.dataset.icon], 0, 0));
      panel.scrollTop = 0;
      panel.querySelector(focus).focus({ preventScroll: true });
    }
    function rules() {
      mode = "rules";
      hud.hidden = true;
      modal(
        `
        <h2 id="cabinet-title">A Very Crypto<br><strong>Christmas</strong></h2>
        <p>Santa has gone missing! MoonPay is flying across town, delivering crypto gifts for everyone.</p>
        <p class="xm-tip">You have 60 seconds until midnight. Tap the coins and catch the airdrops!</p>
        <ul>
          <li><span>${icon("BTC")}${icon("ETH")}${icon("SOL")}</span>BTC, ETH, SOL <b>+100</b></li>
          <li><span>${icon("PEPE")}${icon("SHIB")}</span>PEPE, SHIB <b>+25</b></li>
          <li class="xm-good"><span>${icon("airdrop")}</span>Airdrop! <b>+500</b></li>
          <li class="xm-bad"><span>${icon("elf")}</span>MoonPay elf <b>−150</b></li>
        </ul>
        <p class="xm-note">Spare the elves! They’re helping MoonPay save Christmas.</p>
        <button type="button" class="xm-start arcade-start" data-action="start">▶ Let’s play!</button>`,
        ".xm-start",
      );
    }
    function start() {
      if (mode !== "rules" && mode !== "over") return;
      points = coins = drops = elves = next = t = 0;
      targets = [];
      effects = [];
      dropTimes = [6, 19, 32, 45, 54].map((time) => time + Math.random() * 3);
      flashUntil = 0;
      clearFlash();
      score.textContent = "0";
      clock.textContent = "01:00";
      bar.style.transform = "scaleX(1)";
      panel.hidden = true;
      hud.hidden = false;
      panel.innerHTML = '<h2 id="cabinet-title">A Very Crypto Christmas</h2>';
      mode = "playing";
      prev = performance.now();
      find(".xm-pause").focus({ preventScroll: true });
      spawn();
      paint();
    }
    function pause() {
      if (mode === "paused") {
        panel.hidden = true;
        mode = "playing";
        prev = performance.now();
        find(".xm-pause").focus({ preventScroll: true });
        paint();
        return;
      }
      if (mode !== "playing") return;
      advance(performance.now());
      if (mode !== "playing") return;
      mode = "paused";
      slots.forEach((slot) => (slot.hidden = true));
      modal(
        `<h2 id="cabinet-title">Paused</h2>
        <p>${fmt(points)} points · ${Math.ceil(60 - t)} seconds left</p>
        <button class="xm-start arcade-start" type="button" data-xm="resume">▶ Resume</button>
        <button class="quiet xm-help" type="button" data-xm="rules">Quit to rules</button>`,
        ".xm-start",
      );
    }
    function finish() {
      mode = "over";
      hud.hidden = true;
      slots.forEach((slot) => (slot.hidden = true));
      clearFlash();
      targets = [];
      effects = [];
      note("win");
      modal(
        `<h2 id="cabinet-title">It’s midnight!<br><strong>${fmt(points)} pts</strong></h2>
        <p>MoonPay’s Christmas run is over.</p>
        <ul class="xm-tally">
          <li><span>${icon("BTC")}</span>Coins ×${coins}<b>${fmt(points - drops * 500 + elves * 150)}</b></li>
          <li class="xm-good"><span>${icon("airdrop")}</span>Airdrops ×${drops}<b>+${fmt(drops * 500)}</b></li>
          <li class="xm-bad"><span>${icon("elf")}</span>Elves hit ×${elves}<b>${elves ? "−" : ""}${fmt(elves * 150)}</b></li>
        </ul>${endActions()}
        <button class="quiet xm-help" type="button" data-xm="rules">How to play</button>`,
        '[data-action="start"]',
      );
      save(points);
    }
    function resize() {
      w = stage.clientWidth;
      h = stage.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      for (const layer of [back, canvas, snow]) {
        layer.width = Math.round(w * dpr);
        layer.height = Math.round(h * dpr);
        layer.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      spots = rooftops(back, w, h, dpr);
      particles = Array.from({ length: Math.max(125, Math.floor((w * h) / 3100)) }, (_, i) => {
        const depth = (i % 10) / 9;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          depth,
          speed: (0.065 + depth * depth * 0.29) * h,
          size: Math.max(1, Math.round((1.2 + depth * depth * 4.7) * Math.min(1.4, Math.max(0.68, w / 1220)))),
          phase: Math.random() * Math.PI * 2,
        };
      });
      paint();
    }
    function spawn() {
      const level = Math.floor(t / 20);
      const free = slots
        .map((_, i) => i)
        .filter((i) => !targets.some((a) => a.i === i) && !effects.some((e) => e.i === i));
      // Leave vertical space over a descending parachute.
      const conflicts = (i, j) =>
        Math.abs(spots[i].x - spots[j].x) < spots[i].size * 1.15 &&
        Math.abs(spots[i].y - spots[j].y) < spots[i].size * 2.45;
      const isDrop = t >= dropTimes[0];
      if (!free.length || targets.length >= 4) return;
      // Send parachutes to the front row so the sky above the HUD stays clear.
      const lanes = free.filter(
        (i) =>
          (!isDrop || i >= (w / h < 1.13 ? 4 : 3)) &&
          !targets.some((a) => (isDrop || a.type === "airdrop") && conflicts(a.i, i)),
      );
      if (!lanes.length) return;
      const i = lanes[Math.floor(Math.random() * lanes.length)];
      const pool = ["BTC", "SOL", "ETH", "PEPE", "SHIB", "PEPE", "SHIB"];
      const elf = t > 1 && !targets.some((a) => a.type === "elf") && Math.random() < 0.21 + 0.055 * level;
      const type = isDrop ? "airdrop" : elf ? "elf" : pool[Math.floor(Math.random() * pool.length)];
      if (isDrop) dropTimes.shift();
      const duration = isDrop ? 2.7 : [2.05, 1.72, 1.4][level];
      targets.push({ i, type, born: t, end: t + duration });
      slots[i].setAttribute("aria-label", `${type === "elf" ? "MoonPay elf" : type}, chimney ${i + 1}`);
      next = t + [0.8, 0.58, 0.42][level];
    }
    function clearFlash() {
      stage.removeAttribute("data-flash");
      flash.textContent = "";
    }
    function advance(now) {
      if (mode !== "playing") return;
      t += Math.max(0, now - prev) / 1000;
      prev = now;
      if (t >= 60) {
        finish();
        return;
      }
      targets = targets.filter((a) => a.end > t);
      effects = effects.filter((e) => t - e.time < 0.64);
      if (t >= flashUntil && flash.textContent) clearFlash();
      if (t >= next) spawn();
      const remaining = Math.ceil(60 - t);
      const text = remaining === 60 ? "01:00" : "00:" + String(remaining).padStart(2, "0");
      if (clock.textContent !== text) clock.textContent = text;
      bar.style.transform = "scaleX(" + (1 - t / 60) + ")";
    }
    function collect(i) {
      if (mode !== "playing") return;
      advance(performance.now());
      const index = targets.findIndex((a) => a.i === i && a.born < t);
      if (index === -1) return;
      const [item] = targets.splice(index, 1),
        amount = values[item.type];
      points += amount;
      score.textContent = fmt(points);
      slots[i].hidden = true;
      if (item.type === "elf" || item.type === "airdrop") {
        const good = item.type === "airdrop";
        if (good) drops++;
        else elves++;
        stage.dataset.flash = good ? "green" : "red";
        flash.textContent = good ? "Airdrop! +500" : "Elf hit! −150";
        flashUntil = t + 1.15;
        note(good ? "win" : "wrong");
      } else {
        coins++;
        note("correct");
      }
      effects.push({ ...item, time: t, amount });
    }
    function snowfall() {
      flakes.clearRect(0, 0, w, h);
      flakes.fillStyle = "white";
      for (const p of particles) {
        const y = Math.floor(((p.y + weather * p.speed) % (h + 34)) - 17);
        const x = Math.floor(
          ((p.x + weather * p.speed * 0.125 + Math.sin(p.phase + weather * (0.8 + p.depth)) * 19 + w + 24) %
            (w + 48)) -
            24,
        );
        const s = p.size;
        flakes.globalAlpha = 0.38 + p.depth * 0.54;
        flakes.fillRect(x, y, s, s);
        if (p.depth === 1 && p.phase > 3) {
          const k = Math.max(1, Math.round(s / 2));
          flakes.fillRect(x - k * 2, y + k / 2, s + 4 * k, k);
          flakes.fillRect(x + k / 2, y - k * 2, k, s + 4 * k);
          if (p.phase > 3.7) {
            for (const a of [-1, 1])
              for (const b of [-1, 1]) flakes.fillRect(x + k / 2 + k * 2 * a, y + k / 2 + k * 2 * b, k, k);
          }
        }
      }
    }
    function fly() {
      const size = Math.min(w * 0.21, h * (w / h < 1.13 ? 0.17 : 0.155)),
        length = w + size * 2;
      const x = ((weather * (w * 0.095 + 15) + w * 0.15 + size) % length) - size;
      const y = h * (w / h < 1.13 ? 0.22 : 0.2) + Math.sin(weather * 2.3) * size * 0.05;
      ctx.fillStyle = "#ffeb83";
      for (let i = 1; i < 14; i++) {
        const radius = size * (0.045 - i * 0.002);
        ctx.fillRect(
          x - size * (0.48 + i * 0.068),
          y + size * (0.21 + Math.sin(weather * 4 + i) * 0.08),
          radius,
          radius,
        );
      }
      ctx.drawImage(sprites.sleigh, x - size / 2, y - size / 2, size, size);
    }
    function position(item) {
      const { x, y, size } = spots[item.i],
        drop = item.type === "airdrop";
      const d = size * (drop ? 1.23 : item.type === "elf" ? 1.12 : 1);
      const progress = (t - item.born) / (item.end - item.born);
      const rise = still ? 0 : Math.pow(1 - Math.min(1, (t - item.born) / 0.18, (item.end - t) / 0.22), 2);
      if (drop) {
        const distance = Math.min(size * (w / h < 1.13 ? 0.86 : 1.18), y - size * 1.2 - h * 0.16);
        return {
          x: x + (still ? 0 : Math.sin(progress * 8) * size * 0.19),
          y: y - d * 0.56 - (still ? 0 : (1 - progress) * distance),
          d,
        };
      }
      return { x, y: y - d * (item.type === "elf" ? 0.46 : 0.53) + rise * d, d };
    }
    function paint() {
      if (!spots.length) return;
      ctx.clearRect(0, 0, w, h);
      fly();
      for (const [i, slot] of slots.entries()) {
        const item = targets.find((a) => a.i === i);
        slot.hidden = mode !== "playing" || !item;
        if (!item) continue;
        const { x, y, d } = position(item);
        const drop = item.type === "airdrop";
        const bottom = spots[i].y + 2;
        const hit = Math.max(d * 1.08, 44);
        slot.style.cssText = `left:${x - hit / 2}px;top:${y - hit / 2}px;width:${hit}px;height:${Math.min(hit, bottom - y + hit / 2)}px`;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - d, y - d, 2 * d, Math.max(0, bottom - y + d));
        ctx.clip();
        const glow = ctx.createRadialGradient(x, y, 0, x, y, d * 0.79);
        glow.addColorStop(0, drop ? "#49ffbfed" : item.type === "elf" ? "#d994ff90" : "#ffcc5396");
        glow.addColorStop(1, "#ffffff00");
        ctx.fillStyle = glow;
        ctx.fillRect(x - d, y - d, d * 2, d * 2);
        ctx.drawImage(sprites[item.type], x - d / 2, y - d / 2, d, d);
        ctx.restore();
      }
      for (const e of effects) {
        const f = (t - e.time) / 0.64,
          { x, y, size } = spots[e.i];
        const color = e.amount < 0 ? "#ff96aa" : e.type === "airdrop" ? "#94ffcb" : gold;
        const cy = y - size * (0.52 + (still ? 0 : f * 0.62));
        ctx.save();
        ctx.globalAlpha = Math.min(1, (1 - f) * 4);
        if (!still) {
          for (let j = 0; j < 18; j++) {
            ctx.fillStyle = j % 2 ? color : white;
            const r = size * (0.28 + f * 0.62) * (j % 2 ? 1 : 0.8);
            ctx.fillRect(
              x + r * Math.cos(j * 2.4),
              y - size * 0.5 + r * Math.sin(j * 2.4),
              size * 0.075,
              size * 0.075,
            );
          }
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.font = "700 " + Math.max(18, size * 0.36) + "px Silkscreen,monospace";
        ctx.strokeStyle = "#180529";
        ctx.lineWidth = Math.max(4, size * 0.07);
        ctx.fillStyle = color;
        const label = (e.amount > 0 ? "+" : "−") + Math.abs(e.amount);
        ctx.strokeText(label, x, cy);
        ctx.fillText(label, x, cy);
        ctx.restore();
      }
      snowfall();
    }
    let last = 0;
    function frame(now) {
      if (mode !== "paused") {
        if (!still && last) weather += Math.min(0.08, (now - last) / 1000);
        advance(now);
        paint();
      }
      last = now;
      raf = requestAnimationFrame(frame);
    }
    event(panel, "click", (event) => {
      const action = event.target.closest("[data-xm]")?.dataset.xm;
      if (action === "resume") pause();
      if (action === "rules") {
        targets = [];
        effects = [];
        clearFlash();
        rules();
      }
    });
    event(find(".xm-pause"), "click", pause);
    event(document, "visibilitychange", () => {
      if (document.hidden && mode === "playing") pause();
    });
    event(document, "keydown", (e) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        pause();
      }
      if (/^[1-6]$/.test(e.key)) collect(+e.key - 1);
    });
    loaded.then((ok) => {
      if (signal.aborted) return;
      if (!ok) {
        panel.innerHTML = "<p>The village couldn’t load. Refresh to try again.</p>";
        return;
      }
      rules();
      resize();
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(stage);
      raf = requestAnimationFrame(frame);
    });
    return {
      start,
      summary: () => `I scored ${fmt(points)} points in A Very Crypto Christmas on Moon Arcade! Can you beat me?`,
      destroy() {
        controller.abort();
        cancelAnimationFrame(raf);
        resizeObserver?.disconnect();
      },
    };
  }
  return open;
})();

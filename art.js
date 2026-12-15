"use strict";

function randomizer(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function box(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function polygon(ctx, color, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function pixelDisk(ctx, x, y, radius, color, verticalScale = 1) {
  for (let row = -radius; row <= radius; row++) {
    const half = Math.floor(Math.sqrt(radius * radius - row * row));
    box(ctx, color, x - half, y + row * verticalScale, half * 2 + 1, 1);
  }
}

function sparkle(ctx, x, y, size, color) {
  box(ctx, color, x - size, y, size * 2 + 1, 1);
  box(ctx, color, x, y - size, 1, size * 2 + 1);
  if (size > 3) box(ctx, color, x - 1, y - 1, 3, 3);
}

function starfield(ctx, width, height, colors, seed, count) {
  const rnd = randomizer(seed);
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rnd() * width);
    const y = Math.floor(rnd() * height);
    const color = colors[Math.floor(rnd() * colors.length)];
    if (i % 10 === 0) sparkle(ctx, x, y, 2 + Math.floor(rnd() * 3), color);
    else box(ctx, color, x, y, 1, 1);
  }
}

function pixelOrbit(ctx, cx, cy, radius, tall, tilt, color, from = 0, to = 2 * Math.PI) {
  for (let angle = from; angle <= to; angle += 0.012) {
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * tall;
    box(ctx, color, cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt), 1, 1);
  }
}

function renderMoon() {
  const ctx = document.querySelector("#lunar").getContext("2d");
  const bg = ctx.createLinearGradient(0, 90, 370, 150);
  bg.addColorStop(0, "#160d2f");
  bg.addColorStop(.7, "#25114c");
  bg.addColorStop(1, "#1a0c36");
  box(ctx, bg, 0, 0, 370, 218);
  starfield(ctx, 370, 218, ["#56378d", "#6f51a4", "#aa82e4", "#ddc3fd"], 64, 215);
  pixelOrbit(ctx, 254, 108, 120, 29, -.23, "#704ba8");
  pixelOrbit(ctx, 254, 108, 132, 36, -.23, "#4d327f");
  const rnd = randomizer(82);
  const palette = ["#734ab0", "#9c73d5", "#b48ded", "#c5a3f7", "#dec3ff", "#f0dfff"];
  const craters = [[-25,-21,20],[12,-35,9],[-18,22,9],[27,12,19],[6,42,13],[-46,10,7],[50,-31,10],[-4,-8,5]];
  for (let y = -69; y <= 69; y++) {
    for (let x = -69; x <= 69; x++) {
      if (x * x + y * y > 69 * 69) continue;
      const depth = Math.sqrt(1 - (x * x + y * y) / (69 * 69));
      const light = .52 + ((-x - y) / 138) * .55 + .45 * depth;
      let terrain = 0;
      for (const [cx, cy, r] of craters) {
        const d = Math.hypot(x - cx, (y - cy) * 1.19);
        if (d < r) terrain += d > r - 3 ? (x + y < cx + cy ? -.27 : .08) : -.19 * (1 - d / r);
      }
      const tier = Math.min(5, Math.max(0, Math.floor((light + terrain + (rnd() - .5) * .13) * 5)));
      box(ctx, palette[tier], 252 + x, 104 + y, 1, 1);
    }
  }
  pixelOrbit(ctx, 254, 108, 120, 29, -.23, "#cfadf8", .02, Math.PI - .03);
  sparkle(ctx, 140, 44, 7, "#ead7ff");
  sparkle(ctx, 337, 73, 5, "#ffdf9e");
  sparkle(ctx, 312, 168, 4, "#e5caff");
  polygon(ctx, "#221340", [[0,218],[139,215],[177,202],[212,203],[247,187],[268,194],[308,174],[335,181],[370,170],[370,218]]);
  polygon(ctx, "#2c1b50", [[120,218],[163,201],[189,204],[222,192],[251,199],[286,189],[311,194],[339,184],[370,185],[370,218]]);
  polygon(ctx, "#190e30", [[120,218],[177,213],[213,218],[260,211],[287,214],[346,199],[370,202],[370,218]]);
}

function renderLogo() {
  const ctx = document.querySelector("#mark").getContext("2d");
  const rows = [
    "0000000110000000", "0000011100000000", "0000115000000000", "0001150000000400",
    "0011500000004440", "0015000000000400", "0115000000000000", "0115000000000000",
    "0115500000000000", "0111550000000050", "0011155500000550", "0013115555555500",
    "0001311155551000", "0000111111110000", "0000011111100000", "0000001110000000",
  ];
  const colors = { "1": "#b995f3", "3": "#8660cb", "4": "#ffdd9a", "5": "#e5cdff" };
  rows.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== "0") box(ctx, colors[pixel], x, y, 1, 1);
  }));
}

function coverBase(ctx, tones, seed) {
  const glow = ctx.createRadialGradient(95, 41, 1, 92, 41, 96);
  glow.addColorStop(0, tones[1]);
  glow.addColorStop(1, tones[0]);
  box(ctx, glow, 0, 0, 176, 80);
  starfield(ctx, 176, 80, tones.slice(2), seed, 53);
  for (let y = 1; y < 80; y += 3) box(ctx, "#0c06101b", 0, y, 176, 1);
}

function drawEtherGlyph(ctx, x, y) {
  const facets = [
    ["#faedff", [[0,-27], [-17,1], [0,-5]]],
    ["#bfa5ef", [[0,-27], [0,-5], [17,1]]],
    ["#decaff", [[-17,1], [0,-5], [0,11]]],
    ["#9677ca", [[0,-5], [17,1], [0,11]]],
    ["#ebd8ff", [[-17,5], [0,15], [0,28]]],
    ["#b497e6", [[0,15], [17,5], [0,28]]],
  ];
  for (const offset of [2, 0]) {
    for (const [color, points] of facets) {
      polygon(ctx, offset ? "#30164a" : color, points.map(([dx, dy]) => [x + dx + offset, y + dy + offset]));
    }
  }
}

function drawSolanaGlyph(ctx, x, y) {
  const gradient = ctx.createLinearGradient(x + 20, y - 16, x - 20, y + 16);
  gradient.addColorStop(0, "#14f195");
  gradient.addColorStop(1, "#9945ff");
  const rows = [
    [[-12,-17],[23,-17],[15,-9],[-20,-9]],
    [[-20,-4],[15,-4],[23,4],[-12,4]],
    [[-12,9],[23,9],[15,17],[-20,17]],
  ];
  for (const row of rows) polygon(ctx, gradient, row.map(([dx, dy]) => [x + dx - 1, y + dy]));
}

const coinLogoTiles = new Map(
  `
  1INCH AAVE ADA AERO AIXBT AKT ALGO ANIME APE APT ARB ARKM ASTER ATOM
  AVAX AVNT AXS BAT BCH BERA BLUR BNB BNKR BONK BRETT BTC BTT BUSD
  CASH CATI CBTC CELO CHZ CLANKER COMP CORE CRO CRV CTUSD CUSD DAI DASH
  DEGEN DGB DOGE DOGS DOT DRB DRIFT DYDX EGLD EIGEN ENA ENJ ENS EOS
  ETC ETH EURC FARTCOIN FET FIL FLOKI FLOW FTM GAME GMT GODS GRAM GRT
  HBAR HMSTR HNT HYPE ICP IMX INJ JASMY JITOSOL JTO JUP KAVA KEY KEYCAT
  KLAY KTA LDO LINK LOOKS LPT LSK LTC M MAGIC MANA MATIC ME MEGA
  MEME MEW MINA MIOTA MKR MNT MOCA MOG MON MOODENG MUSD NEAR NEIRO NIM
  NOT OKB OKT OM OMG ONDO ORN OSMO PATHUSD PENGU PEPE PIXEL PNUT POL
  PONKE POPCAT PORTAL PUMP PYTH PYUSD QNT QTUM RAY RENDER RLUSD RONIN RUNE RVN
  S SAND SEI SFP SHIB SKI SLP SNX SOL SRM STETH STMX STRK STX
  SUI SWEAT THETA TIA TIBBIR TRB TRUMP TRX TUSD UNI USAT USD1 USD8 USDC
  USDCE USDE USDG USDH USDP USDT USDT0 UTK VENOM VERSE VET VINE VIRTUAL VOXEL
  VVV WAXP WBTC WETH WIF WLD XAUT XEM XLM XMR XNO XO XPL XRP
  XTZ ZBCN ZEC ZIL ZORA ZRX
  `.trim().split(/\s+/).map((ticker, index) => [ticker, index])
);
const coinLogoAtlas = new Image();
const coinLogoTileSize = 64;
const coinLogoColumns = 16;

function drawCoinLogo(ctx, x, y, radius, logoTile) {
  const { naturalWidth } = coinLogoAtlas;
  if (logoTile === undefined || !naturalWidth) return;
  const tileSize = coinLogoTileSize;
  const size = Math.round(radius * 1.36);
  ctx.drawImage(coinLogoAtlas,
    logoTile % coinLogoColumns * tileSize, Math.floor(logoTile / coinLogoColumns) * tileSize,
    tileSize, tileSize, x - Math.floor(size / 2), y - Math.floor(size / 2), size, size
  );
}

function drawOracleCoin(canvas, ticker) {
  if (!coinLogoAtlas.hasAttribute("src")) coinLogoAtlas.src = "assets/coinlogos.png?v=pump-pill";
  const ctx = canvas.getContext("2d");
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMysteryCoin(ctx, 72, 56, 42, ticker);
  };
  draw();
  if (ticker && ticker !== "ETH" && ticker !== "SOL" && !coinLogoAtlas.complete) {
    coinLogoAtlas.addEventListener("load", () => {
      if (canvas.isConnected) draw();
    }, { once: true });
  }
}

function drawMysteryCoin(ctx, x, y, radius, ticker) {
  const orbit = radius * 1.53;
  const tilt = -.25;
  pixelOrbit(ctx, x, y + radius * .08, orbit, radius * .43, tilt, "#b98cfa");
  pixelDisk(ctx, x + 2, y + 5, radius, "#261343");
  pixelDisk(ctx, x, y, radius, "#44216d");
  pixelDisk(ctx, x - 1, y - 2, radius - 2, "#b481f4");
  pixelDisk(ctx, x, y, radius - 5, "#693599");

  const face = radius - 8;
  const purples = ["#512580", "#642c94", "#7335a6", "#8241b4", "#9450c4"];
  for (let dy = -face; dy <= face; dy += 2) {
    for (let dx = -face; dx <= face; dx += 2) {
      if (dx * dx + dy * dy > face * face) continue;
      const shade = 2 - (dx + dy) / face * 1.2 + ((dx + dy) % 4 === 0 ? .42 : -.42);
      const tier = Math.max(0, Math.min(purples.length - 1, Math.round(shade)));
      box(ctx, purples[tier], x + dx, y + dy, 2, 2);
    }
  }

  if (ticker === "ETH") {
    drawEtherGlyph(ctx, x, y);
  } else if (ticker === "SOL") {
    drawSolanaGlyph(ctx, x, y);
  } else if (ticker) {
    drawCoinLogo(ctx, x, y, radius, coinLogoTiles.get(ticker));
  } else {
    const glyph = ["0111110", "1100011", "0000011", "0001110", "0011000", "0011000", "0000000", "0011000", "0011000"];
    const unit = Math.max(2, Math.floor(radius / 8));
    const left = x - Math.floor(7 * unit / 2);
    const top = y - Math.floor(9 * unit / 2);
    for (const [offset, color] of [[2, "#26133f"], [0, "#fff1d8"]]) {
      glyph.forEach((row, dy) => [...row].forEach((pixel, dx) => {
        if (pixel === "1") box(ctx, color, left + dx * unit + offset, top + dy * unit + offset, unit, unit);
      }));
    }
  }
  pixelOrbit(ctx, x, y + radius * .08, orbit, radius * .43, tilt, "#d8b8ff", .07, Math.PI - .08);
  sparkle(ctx, x + radius * 1.03, y - radius * 1.06, radius > 30 ? 5 : 3, "#ffdb82");
  sparkle(ctx, x - radius * 1.19, y - radius * .74, 3, "#b989f6");
  sparkle(ctx, x + radius * 1.14, y + radius * .87, 3, "#cfa7ff");
}

function coverOracle(ctx) {
  coverBase(ctx, ["#1d1139", "#4f287c", "#835dad", "#d9afff"], 28);
  drawMysteryCoin(ctx, 91, 40, 25);
}

function drawSprintNetwork(ctx) {
  const glow = ctx.createRadialGradient(88, 71, 8, 88, 71, 78);
  glow.addColorStop(0, "#714b5a");
  glow.addColorStop(.55, "#402a45");
  glow.addColorStop(1, "#1b132900");
  box(ctx, glow, 0, 0, 176, 140);

  starfield(ctx, 176, 140, ["#59395b", "#80596a", "#b48770"], 93, 58);
  pixelOrbit(ctx, 88, 78, 72, 36, -.2, "#895b67");
  pixelOrbit(ctx, 88, 78, 61, 29, -.2, "#563e57");

  const trace = [[17,82],[35,72],[53,82],[88,64],[123,82],[144,71],[161,82]];
  ctx.strokeStyle = "#f2b875";
  ctx.lineWidth = 1;
  ctx.beginPath();
  trace.forEach(([x,y], index) => index ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.stroke();
  trace.forEach(([x,y]) => box(ctx, "#ffd895", x - 1, y - 1, 3, 3));

  function block(x, y, size, [top, left, right, edge, light]) {
    const depth = Math.round(size / 2);
    box(ctx, "#170f27af", x - size - 3, y + size + depth - 3, size * 2 + 6, 5);
    polygon(ctx, left, [[x-size,y],[x,y+depth],[x,y+size+depth],[x-size,y+size]]);
    polygon(ctx, right, [[x,y+depth],[x+size,y],[x+size,y+size],[x,y+size+depth]]);
    polygon(ctx, edge, [[x-size,y],[x,y-depth],[x+size,y],[x,y+depth]]);
    polygon(ctx, top, [[x-size+3,y],[x,y-depth+2],[x+size-3,y],[x,y+depth-2]]);
    for (let i = 1; i <= 3; i++) {
      const offset = Math.round(i * size / 5);
      box(ctx, light, x - size + offset, y + Math.round(offset / 2) + 6, 2, 2);
    }
  }
  block(34, 64, 15, ["#594269", "#3d2850", "#2a2247", "#9f73ac", "#bc91d2"]);
  block(141, 64, 15, ["#3f6564", "#29484e", "#20353e", "#8ac6aa", "#a2e3bf"]);
  block(87, 69, 32, ["#a77263", "#714a57", "#54334c", "#e5a873", "#ffda98"]);

  const bolt = [[92,32],[67,65],[85,65],[76,90],[109,54],[91,54],[101,32]];
  polygon(ctx, "#392438", bolt.map(([x,y]) => [x+3,y+4]));
  polygon(ctx, "#ffc477", bolt);
  polygon(ctx, "#fff1c2", [[92,32],[101,32],[91,54],[109,54],[104,59],[85,59],[96,37],[88,37]]);

  sparkle(ctx, 55, 33, 4, "#c4a0db");
  sparkle(ctx, 121, 35, 5, "#ffdc9d");
  sparkle(ctx, 155, 102, 3, "#c6e6ca");
  sparkle(ctx, 37, 106, 3, "#ffca8b");
}

function coverSprint(ctx) {
  coverBase(ctx, ["#251a20", "#775321", "#917049", "#fbd695"], 80);
  const streaks = [[31,57,36],[49,44,35],[112,32,31],[111,52,49],[16,70,33],[100,16,27],[36,28,24]];
  streaks.forEach(([x,y,width]) => { box(ctx, "#c7924a", x, y, width, 1); box(ctx, "#f5c979", x + width - 7, y, 7, 1); });
  const bolt = [[94,14],[72,44],[85,44],[79,66],[112,34],[97,34],[104,14]];
  polygon(ctx, "#412225", bolt.map(([x,y]) => [x + 4, y + 4]));
  polygon(ctx, "#ffbf63", bolt);
  polygon(ctx, "#fff1b8", [[94,14],[104,14],[97,34],[112,34],[108,38],[92,38],[98,18],[90,18]]);
  polygon(ctx, "#e88743", [[85,44],[90,42],[85,55],[79,66]]);
  sparkle(ctx, 119, 23, 6, "#fff1b8");
  sparkle(ctx, 70, 21, 3, "#ffdc97");
  sparkle(ctx, 119, 64, 4, "#ffd98c");
}

function coverMatch(ctx) {
  coverBase(ctx, ["#102832", "#2c645b", "#478b77", "#b0f2cb"], 110);
  pixelOrbit(ctx, 89, 42, 66, 22, -.18, "#518c76");
  const cards = [[58,29,false],[80,17,true],[102,28,false],[80,42,false],[102,51,true],[123,41,false]];
  cards.forEach(([x,y,open]) => {
    const lit = open ? "#bcefd3" : "#54ae9a";
    box(ctx, "#0e251f", x+2, y+3, 20, 23);
    box(ctx, lit, x, y, 20, 22);
    box(ctx, open ? "#428071" : "#254c54", x+1, y+2, 18, 18);
    if (open) {
      polygon(ctx, "#bcefd3", [[x+10,y+5],[x+16,y+11],[x+10,y+17],[x+4,y+11]]);
      box(ctx,"#ecfff0",x+8,y+9,4,4);
    } else {
      sparkle(ctx, x+10, y+11, 3, "#80c9b5");
    }
    box(ctx, lit, x+3, y+4, 2, 1);
  });
  sparkle(ctx, 47, 21, 5, "#c4f4d8");
  sparkle(ctx, 139, 24, 3, "#abebcf");
  sparkle(ctx, 48, 61, 3, "#abebcf");
}

renderLogo();
renderMoon();
const covers = { oracle: coverOracle, sprint: coverSprint, match: coverMatch };
document.querySelectorAll("[data-cover]").forEach(canvas => covers[canvas.dataset.cover](canvas.getContext("2d")));
const moonImage = new Image();
moonImage.onload = () => document.querySelector(".hero-art").classList.add("has-image");
moonImage.src = "assets/lunar.png";

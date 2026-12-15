"use strict";

// Third field is the zero-based tile in pizzashop.png, independent of price or display order.
// For the four coins, the fourth field is the Coinbase symbol.
// Keep transactions in integer hundred-thousandths of a dollar, including sub-cent tokens.
const pizzaUnit = 100000;
const pizzaCatalog = [
  ["Coffee",3.89,0,"McDonald’s · Premium Roast Coffee, 1001 N University Blvd, Jacksonville · delivery menu","https://www.ubereats.com/store/mcdonalds-1001-n-university-blvd/Za2fR56nQ5KKNjAt7Ke5Qg"],
  ["Big Mac",7.79,1,"McDonald’s · 1001 N University Blvd, Jacksonville · delivery menu, sandwich only","https://www.ubereats.com/store/mcdonalds-1001-n-university-blvd/Za2fR56nQ5KKNjAt7Ke5Qg"],
  ["Two pizzas",32.18,3,"Papa Johns · 6132 Merrill Rd, Jacksonville · 2 × $16.09 pepperoni, delivery menu","https://www.ubereats.com/delivery/brand-city/jacksonville-fl/papa-johns"],
  ["Deodorant",7.97,2,"Walmart · Old Spice Pure Sport Plus, 2.6 oz","https://www.walmart.com/ip/49550273"],
  ["Hardware wallet",62,8,"Ledger · Nano S Plus, matte black","https://shop.ledger.com/products/ledger-nano-s-plus?country=US"],
  ["Solana",55.7,4,"SOL"],
  ["Ethereum",1372.48,5,"ETH"],
  ["XRP",0.7404,7,"XRP"],
  ["Dogecoin",0.04479,6,"DOGE"],
  ["Claude Ultra",200,9,"Anthropic · Ultra web subscription, one month","https://claude.com/changelog/ultra-plan",{"monthly":true}],
  ["ChatGPT",500,10,"OpenAI · ChatGPT subscription, one month at the game price","https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers",{"monthly":true}],
  ["Mac mini M6",899,11,"Apple · Mac mini with M6, US starting price","https://www.apple.com/newsroom/2026/09/the-new-mac-mini-and-mac-studio-are-available-today/"],
  ["iPhone Duo",1999,12,"Apple · iPhone Duo, 256 GB, US starting price","https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/"],
  ["Pudgy Penguin",3012.85,13,"CoinGecko · floor price snapshot for the original Pudgy Penguins collection","https://www.coingecko.com/en/nft/pudgy-penguins",{"limit":8888,"example":"https://opensea.io/item/ethereum/0xbd3531da5cf5857e7cfaa92426877b022e612cf8/1036","reference":"https://www.pudgypenguins.com/pages/our-story"}],
  ["Rolex",10050,15,"Rolex · Submariner, 41 mm Oystersteel, reference 124060","https://www.rolex.com/en-us/watches/submariner/m124060-0001"],
  ["Hermès Birkin Bag",13500,16,"Sotheby’s · 2026 US retail price for a Birkin 25 in Togo leather","https://www.sothebys.com/en/articles/higher-hermes-bag-prices-in-2026-what-you-need-to-know"],
  ["Mining farm",29999.8,17,"Bitcoin Merch · 20 Antminer S21 units × $1,499.99, hardware only","https://bitcoinmerch.com/products/bitcoin-merch%C2%AE-bitmain-antminer-s21-151th-s-bitcoin-miner"],
  ["CryptoPunk",38353,14,"CoinGecko · CryptoPunks floor price snapshot","https://www.coingecko.com/en/nft/cryptopunks",{"limit":10000,"example":"https://opensea.io/item/ethereum/0xb47e3cd837ddf8e4c57f05d70ab865de6e193bbb/7897","reference":"https://licenseterms.cryptopunks.app/CryptoPunksTerms.pdf#page=1"}],
  ["Pizza truck",49500,18,"UsedVending · Arizona Chevrolet wood-fired truck AZ-T-676E4","https://www.usedvending.com/i/27-Chevrolet-Wood-Fired-Pizza-Food-Truck-Mobile-Vending-UnIt-for-Sale-in-Arizona-/AZ-T-676E4"],
  ["Cybertruck",82490,19,"Tesla · Dual Motor AWD, vehicle price before fees","https://www.tesla.com/cybertruck/design"],
  ["Ferrari",339900,20,"Cars.com · red 2024 Ferrari 296 GTB, Ferrari Lake Forest","https://www.cars.com/vehicledetail/a2b1302a-68bc-4e9d-bd19-01ddf108c440/"],
  ["Lambo",366999,21,"Cars.com · yellow 2023 Huracán Tecnica, Washington Exotics, Virginia","https://www.cars.com/shopping/lamborghini-huracan_tecnica/sterling-va/"],
  ["Private jet",795000,22,"Controller · 1997 Cessna Citation N28QA, San Antonio","https://www.controller.com/listing/for-sale/261531711/1997-cessna-citation-jet-jet-aircraft"],
  ["Helicopter",836646,23,"Controller · 2026 Robinson R44 Raven II, N926HE, Bulverde, Texas","https://www.controller.com/listing/for-sale/256351419/2026-robinson-r44-raven-ii-piston-helicopters"],
  ["McDonald’s franchise",1472000,24,"2026 US franchise disclosure, Item 7 · estimated traditional restaurant opening cost of $1,472,000–$2,807,000. Game uses the low end.","https://www.franchisedisclosuredocuments.net/search-fdds/mcdonalds-fdd/",{"label":"Opening cost · low end"}],
  ["NVIDIA Vera Rubin NVL72",7800000,25,"Morgan Stanley estimate via Tom’s Hardware · one rack-scale AI supercomputer with 72 Rubin GPUs and 36 Vera CPUs","https://www.tomshardware.com/tech-industry/artificial-intelligence/nvidias-memory-costs-soar-485-percent-latest-ai-systems-now-cost-usd7-8-million-to-build-memory-now-comprises-25-percent-of-the-total-cost-rubin-gpus-a-mere-usd50-000-apiece",{"label":"AI rack · estimated price","reference":"https://docs.nvidia.com/reference-architectures/vera-rubin-nvl72-ai-factory/system-hardware"}],
  ["Private island",25000000,26,"Private Islands · Boca Dream, Florida","https://www.privateislandsonline.com/united-states/florida/bird-key"],
  ["Superyacht",59000000,27,"Denison · Laurel, 240 ft Delta Marine, St Thomas, USVI","https://www.denisonyachtsales.com/yachts-for-sale/"],
  ["Skyscraper",245000000,28,"New York YIMBY · 2026 sale of 600 Third Avenue, a 42-story office tower in Manhattan","https://newyorkyimby.com/2026/09/ll-infinite-completes-245-million-acquisition-of-600-third-avenue-in-midtown-east-manhattan.html",{"label":"2026 sale price"}]
];
const pizzaFeed = "https://api.coinbase.com/v2/exchange-rates?currency=USD";

// Keep the starter shelf stable across rate changes, then group NFTs at their floor.
function pizzaOrder(items) {
  const starters = ["Coffee","Big Mac","Deodorant","Two pizzas","Solana","Ethereum","Dogecoin","XRP"];
  const sorted = items.map((_,i) => i).sort((a,b) => items[a][1] - items[b][1]);
  const first = starters.flatMap(name => sorted.filter(i => items[i][0] === name));
  const rest = sorted.filter(i => !first.includes(i));
  const nfts = rest.filter(i => items[i][5]?.example);
  return first.concat(rest.flatMap(i => i === nfts[0] ? nfts : nfts.includes(i) ? [] : [i]));
}

const pizzaBtcPrice = 45_000;
const pizzaFutures = [
  {scene:"empire", rate:200_000, title:"You didn’t buy the pizza.", line:"You bought the moon."},
  {scene:"shift", rate:0, title:"You held for 16 years.", line:"Now hold these fries."},
  {scene:"decline", rate:pizzaBtcPrice/2, title:"You held for 16 more years.", line:"Bitcoin lost 50% of its value."}
];

// Use the unrounded balance even if the BTC display rounded to eight places.
function pizzaOutcome(balance, roll = Math.random()) {
  const ending = pizzaFutures[Math.floor(roll * pizzaFutures.length)];
  return {...ending, value: Math.round(balance * (ending.rate / pizzaBtcPrice))};
}

// Ground widths in watch units. All four currencies share the Mac mini footprint.
const pizzaMacMiniSize = 1.8;
const pizzaSizes = {
  "Solana": pizzaMacMiniSize, "Ethereum": pizzaMacMiniSize, "XRP": pizzaMacMiniSize, "Dogecoin": pizzaMacMiniSize,
  "Hardware wallet": .8, "Rolex": 1, "Deodorant": 1.1, "Big Mac": 1.3,
  "Coffee": 1.5, "iPhone Duo": 1.6, "Mac mini M6": pizzaMacMiniSize, "Hermès Birkin Bag": 2.5,
  "Claude Ultra": 1.5, "ChatGPT": 1.5, "Pudgy Penguin": 2, "CryptoPunk": 2,
  "Two pizzas": 4, "NVIDIA Vera Rubin NVL72": 18, "Mining farm": 28,
  "Ferrari": 45, "Lambo": 46, "Cybertruck": 57, "Pizza truck": 82,
  "Helicopter": 110, "Private jet": 135, "McDonald’s franchise": 230,
  "Superyacht": 730, "Skyscraper": 1200, "Private island": 2400,
  "Race horse": 20 // Comparison only, not for sale.
};
function pizzaEquivalent(n, from, to) {
  return Number((n * (pizzaSizes[from] / pizzaSizes[to]) ** 2).toPrecision(14));
}

// Favor full rows for bulk buys (100 = 10×10, 1,000 = 40×25). For irregular
// counts keep the back row on the same grid, even while a purchase animates.
function pizzaColumns(count) {
  if (count===10) return 5;
  const near = Math.ceil(Math.sqrt(count));
  for (let cols=near; cols<=Math.sqrt(count*1.65); cols++) {
    if (count%cols===0) return cols;
  }
  return near;
}

const pizzaPitch = .60;
const pizzaFloor = .76;
const pizzaLens = 1;
function pizzaLayout(owned, counts) {
  const groups = owned.map(i => {
    const step = pizzaSizes[pizzaCatalog[i][0]];
    const cols = pizzaColumns(counts[i]);
    const depth = Math.ceil(counts[i]/cols);
    const width = cols*step;
    const height = (1+pizzaPitch*(depth-1))*step;
    const area=Number((counts[i]*step**2).toPrecision(14));
    return {i,cols,depth,step,width,height,area,coin:!pizzaCatalog[i][4]};
  });
  // Align equal-area grids even if they contain different numbers of rows.
  // Keep the sprites at their own sizes and change just their spacing.
  const templates=new Map();
  for (const g of groups) {
    if (g.depth<2) continue;
    if (!templates.has(g.area) || templates.get(g.area).width<g.width) templates.set(g.area,g);
  }
  for (const g of groups) {
    const template=templates.get(g.area);
    if (template && g.depth>1) {
      g.width=template.width;
      g.height=template.height;
    }
    g.rowStep=g.depth>1 ? (g.height-g.step)/(g.depth-1) : 0;
  }
  return positionPizzaGroups(groups);
}

function positionPizzaGroups(groups) {
  let end=0, previous=0;
  for (const g of groups) {
    const left=end + (end ? Math.max(previous,g.step)*.6 : 0);
    g.mid=left+g.width/2;
    end=left+g.width;
    previous=g.step;
  }
  return {groups,width:end,height:Math.max(0,...groups.map(g=>g.height))};
}

// At most 18 CSS pixels of artwork in the front row, less on small maps.
const pizzaCoinFraction=.46;
const pizzaCoinZoom=(w,h)=>Math.min(20,w*.04,h*.04)/pizzaMacMiniSize;

// Keep the true area comparison at overview scale. At close range, limit
// the coin diameter and its grid spacing together, including during a flight.
function pizzaCloseup(world,scale,w,h) {
  const ratio=pizzaCoinZoom(w,h)/scale;
  if (ratio>=1 || !world.groups.some(g=>g.coin)) return world;
  return positionPizzaGroups(world.groups.map(g=>{
    // A Mac mini beside a coin should stay the same size at every zoom.
    if (!g.coin && pizzaCatalog[g.i][0]!=="Mac mini M6") return {...g};
    return {...g,step:g.step*ratio,width:g.width*ratio,height:g.height*ratio,rowStep:g.rowStep*ratio};
  }));
}

// Solve the perspective projection for the selected group’s back row.
function pizzaHeightScale(group,h,room) {
  const depth=group.height-group.step;
  return h*room/(group.step+depth*(1-pizzaLens*room));
}

function pizzaView(world, focus, w, h) {
  const cx=w/2, left=0;
  const group=world.groups.find(g=>g.i===focus);
  const coinZoom=pizzaCoinZoom(w,h);
  const fit=Math.min(w*.90/world.width,...world.groups.map(g=>
    Math.min(pizzaHeightScale(g,h,.42),w*.16/g.step,h*.27/g.step,g.coin ? Math.min(coinZoom,w*pizzaCoinFraction/g.width) : Infinity)));
  if (!group) return {scale:fit,x:-world.width*fit/2,cx,left,fit};
  // The selected purchase sets the zoom. Older, larger groups can extend
  // past the sides, just as they do when zooming by hand.
  const fraction=group.coin ? pizzaCoinFraction : group.cols>=44 ? .80 : .74;
  const offset=group===world.groups[0] ? .025 : Math.min(.08,.45-fraction/2);
  const scale=Math.min(w*fraction/group.width,pizzaHeightScale(group,h,.405),
    w*.16/group.step,h*.27/group.step,group.coin ? coinZoom : Infinity);
  const largest=world.groups.every(g=>g.area<=group.area);
  const equalPair=world.groups.length===2 && world.groups[0].area===world.groups[1].area;
  if (equalPair || (largest && world.groups.length>1 && fit>=scale*(world.groups.length===2 ? .70 : .78))) {
    return {scale:fit,x:-world.width*fit/2,cx,left,fit};
  }
  return {scale,x:w*offset-group.mid*scale,cx,left,fit};
}

// Foreshorten deep rows as they approach the skyline. This leaves the
// foreground scale unchanged when a neighboring collection is much larger.
function pizzaRowSpacing(group,scale,h) {
  const step=group.step*scale;
  if (group.depth<=1) return 0;
  const depthLimit=(.48*h-step)/(1-.48*pizzaLens);
  return Math.min(group.rowStep*scale,Math.max(0,depthLimit)/(group.depth-1));
}

// Very large neighbors recede out of view. Restore spacing and visibility
// when the player pans back over them.
function pizzaNeighborFade(step,framing,edge,w,h) {
  const oversized=Math.min(1,Math.max(0,(step*framing/h-.32)/.16));
  const reveal=1-Math.max(0,Math.min(1,edge/(w*.2)));
  return {opacity:1-oversized*(1-reveal),expand:oversized*reveal};
}

// One vanishing point for every group. Skip subpixel detail only for huge
// orders. Each rendered row retains its actual position in the inventory.
function pizzaRows(count, cols, depth, step, drawRow, h=Infinity, y=0, rowStep=pizzaPitch*step) {
  const stride = count<=20000 ? 1 : Math.max(1,Math.floor(2/step));
  const lastRow = Math.min(depth-1,Math.floor((count-1)/cols));
  for (let r=lastRow-lastRow%stride; r>=0; r-=stride) {
    const distance = r*rowStep-y;
    const perspective = 1/(1+pizzaLens*Math.max(-h*.5,distance)/h);
    drawRow(Math.min(cols,count-r*cols),step*perspective,distance*perspective,stride,r*cols,perspective);
  }
}

function openPizza(root, note, record) {
  const price = pizzaBtcPrice * pizzaUnit;
  const start = 10_000 * price;
  const pizzaItems = pizzaCatalog.map(([name, usd, tile, source, url, terms = {}]) =>
    [name, Math.round(usd * pizzaUnit), tile, source, url, terms]);
  let frozen = false;
  let quoteTime = "Dec 15, 2026 · saved quotes";
  let summary = "";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const counts = pizzaItems.map(() => 0);
  const integer = new Intl.NumberFormat("en-US");
  const usd = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD", maximumFractionDigits:5});
  const dollars = amount => amount % pizzaUnit === 0 ? "$" + integer.format(amount/pizzaUnit) : usd.format(amount/pizzaUnit);
  function showAmount(el, amount) {
    const [whole, fraction] = dollars(Math.round(amount)).split(".");
    el.textContent = whole;
    if (fraction) {
      const cents = document.createElement("small");
      cents.textContent = "." + fraction;
      el.append(cents);
    }
  }
  const bitcoin = amount => (amount / price).toLocaleString("en-US", { maximumFractionDigits: 8 }) + " BTC";
  const sheet = new Image();
  sheet.src = "assets/pizzashop.png";
  const controller = new AbortController();
  const on = (el, event, handler) => el.addEventListener(event, handler, { signal: controller.signal });
  let balance = start, mode = "shop", frame, ticker, shown = start, last = -1;
  let scale = 1, x = 0, y = 0, drag;
  const portraits = new Map();
  // Keep previously uploaded portraits when migrating from the old multi-sheet artwork.
  const artKey = id => "pizza-art-" + ({13:45, 14:46}[id] ?? id);
  for (const [,,id,,,terms] of pizzaItems) {
    if (!terms.example) continue;
    const data = getPreference(artKey(id));
    if (typeof data !== "string" || !data.startsWith("data:image/png;base64,")) continue;
    const image = new Image();
    on(image, "load", paintIcons);
    image.src = data;
    portraits.set(id, image);
  }
  // The sidebar and lunar inventory share identical sprite bounds.
  function drawSprite(ctx, id, left, top, size) {
    const portrait = portraits.get(id);
    if (portrait?.width) {
      const ratio = size * .92 / Math.max(portrait.width, portrait.height);
      const w = portrait.width * ratio, h = portrait.height * ratio;
      ctx.drawImage(portrait, left + (size-w)/2, top + (size-h)/2, w, h);
      return;
    }
    if (!sheet.naturalWidth) return;
    const cell = sheet.naturalWidth / 5;
    ctx.drawImage(sheet, (id % 5) * cell, Math.floor(id / 5) * cell, cell, cell, left, top, size, size);
  }
  const icon = id => `<canvas class="sprite" data-sprite="${id}" width="192" height="192" aria-hidden="true"></canvas>`;
  const unitPrice = (cost,terms) => dollars(cost) + (terms.monthly ? "/month" : "");
  const quantity = (n,terms) => terms.monthly ? integer.format(n) + (n === 1 ? " month" : " months") : "×" + integer.format(n);
  const artwork = (name,id,terms) => terms.example
    ? `<a href="${terms.example}" target="_blank" rel="noreferrer" aria-label="View a ${name} example on OpenSea">${icon(id)}<span>OpenSea ↗</span></a>`
    : icon(id);
  const detailLine = terms => terms.limit
    ? '<button type="button" class="supply" data-p="remaining"></button>'
    : terms.label ? `<span class="basis">${terms.label}</span>` : "";
  root.innerHTML = `<div class="pizza">
    <div class="land">
      <img class="terrain" src="assets/panorama.png" alt="" draggable="false">
      <canvas class="goods" aria-hidden="true"></canvas>
      <canvas class="unit-glow" width="192" height="192" aria-hidden="true" hidden></canvas>
      <div class="unit-tip" role="tooltip" hidden></div>
      <div class="wallet">
        <div class="total"></div>
        <p class="btc"></p>
        <p class="spent"><span class="spending-pie" aria-hidden="true"></span><span>You’ve spent <strong>$0</strong> of $450 million</span></p>
      </div>
      <div class="pitch">
        <h2 id="cabinet-title" tabindex="-1">You never bought the pizza.</h2>
        <p>You held <strong>10,000 BTC</strong>. Spend it in the shop <span class="shop-right">on the right.</span><span class="shop-below">below.</span></p>
      </div>
      <div class="receipt" role="status"></div>
      <button type="button" data-p="fit" aria-label="Center" title="Center all purchases">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg>
        <span>Center</span>
      </button>
      <div class="camera">
        <button type="button" aria-label="Zoom in" data-p="in">+</button>
        <button type="button" aria-label="Zoom out" data-p="out">−</button>
      </div>
    </div>
    <aside aria-label="Shop" class="store">
      <div class="shop-head"><h3>Shop</h3><button type="button" data-p="sizes">Size guide</button><button type="button" data-p="sources">Price sources</button><button type="button" data-p="reset" aria-label="Reset shop" title="Reset shop">↺</button></div>
      <div class="items">${pizzaItems.map(([name, cost, id,,,terms], i) =>
        `<section class="stock" data-id="${i}" aria-label="${name}">
          <div class="art">${artwork(name,id,terms)}<button type="button" class="owned-count" data-p="focus" hidden></button></div>
          <div class="product"><h4>${name}</h4><button class="price-link" type="button" data-p="source" aria-label="Price source for ${name}">${unitPrice(cost,terms)}</button>${detailLine(terms)}</div>
          <div class="trade">
            <button class="buy" data-qty="1" aria-label="Buy ${name}">Buy</button>
            <button class="sell" data-qty="-1" aria-label="Sell ${name}">Sell</button>
          </div>
          <div class="lots">${[10,100,1000].map(n => `<button data-qty="${n}" aria-label="Buy ${n} · ${name}">×${integer.format(n)}</button>`).join("")}</div>
        </section>`).join("")}
        <p class="rates">Game rate · 1 BTC = $45,000</p>
      </div>
      <div class="hold-bar"><button type="button" data-p="hold">${icon(29)}<span>Hold for another 16 years</span><span aria-hidden="true">→</span></button></div>
      <section class="citations size-guide" hidden></section>
      <section class="citations sources" hidden>
        <div class="shop-head"><h3 tabindex="-1">Price sources</h3><button data-p="back" aria-label="Back to shop">×</button></div>
        <div class="references"></div>
      </section>
    </aside>
  </div>`;
  const find = selector => root.querySelector(selector);
  const game = find(".pizza"), land = find(".land"), terrain = find(".terrain");
  const goods = find(".goods"), total = find(".total"), btc = find(".btc");
  const receipt = find(".receipt"), hold = find("[data-p=hold]");
  const rows = [...root.querySelectorAll(".stock")].map(row => ({
    element: row, tag: row.querySelector(".owned-count"), supply: row.querySelector(".supply"), price: row.querySelector(".price-link"), buttons: [...row.querySelectorAll("[data-qty]")]
  }));
  let order = [];
  function syncOrder() {
    const next = pizzaOrder(pizzaItems);
    if (next.every((id, index) => order[index] === id)) return;
    order = next;
    find(".rates").before(...order.map(i => rows[i].element));
  }
  syncOrder();

  // Fetch one public quote snapshot per round. Never reprice an item after a trade.
  const sources = find(".sources"), references = find(".sources .references");
  // User artwork stays in this browser. Only a small thumbnail is saved.
  const artControls = (name, id) => `<div class="nft-art">
    <button type="button" data-p="choose" aria-label="Choose ${name} image">Choose image</button>
    <input type="file" accept="image/png,image/jpeg,image/webp" hidden>
    <button type="button" data-p="restore" ${portraits.has(id) ? "" : "hidden"}>Restore original</button>
    <small role="status">Only on this device</small>
  </div>`;
  on(references, "click", event => {
    const btn = event.target.closest(".nft-art button");
    if (!btn) return;
    const box = btn.parentElement;
    if (btn.dataset.p === "choose") return box.querySelector("input").click();
    const id = pizzaItems[box.closest(".citation").dataset.id][2];
    portraits.delete(id);
    setPreference(artKey(id), null);
    btn.hidden = true;
    box.querySelector("small").textContent = "Original restored";
    paintIcons();
  });
  on(references, "change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    const box = event.target.closest(".nft-art");
    const id = pizzaItems[box.closest(".citation").dataset.id][2];
    const status = box.querySelector("small");
    try {
      if (!["image/png","image/jpeg","image/webp"].includes(file.type)) throw new Error();
      const bitmap = await createImageBitmap(file);
      if (controller.signal.aborted || !box.isConnected) { bitmap.close(); return; }
      const canvas = document.createElement("canvas");
      const scale = 256 / Math.max(bitmap.width, bitmap.height);
      canvas.width = Math.max(1,Math.round(bitmap.width * scale));
      canvas.height = Math.max(1,Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = scale < 1;
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      const data = canvas.toDataURL();
      portraits.set(id,canvas);
      setPreference(artKey(id),data);
      box.querySelector("[data-p=restore]").hidden = false;
      status.textContent = getPreference(artKey(id)) === data ? "Saved on this device" : "Applied for this round";
      paintIcons();
    } catch {
      status.textContent = "Choose a valid PNG, JPEG or WebP image.";
    }
  });
  let sourceOpener;
  const guide=find(".size-guide");
  const guideItems=[...order.map(i=>pizzaItems[i][0]),"Race horse"];
  const guideChoices=guideItems.map(name=>`<option value="${name}">${name}${name==="Race horse" ? " (example)" : ""}</option>`).join("");
  guide.innerHTML=`<div class="shop-head"><h3 tabindex="-1">Size guide</h3><button type="button" data-p="back" aria-label="Back to shop">×</button></div>
    <div class="references">
      <p>Compare how much ground two purchases cover on the moon.</p>
      <label>Quantity<input type="number" value="1000" min="1" max="100000000000" step="1" inputmode="numeric"></label>
      <label>Item<select name="from">${guideChoices}</select></label>
      <label>Compare with<select name="to">${guideChoices}</select></label>
      <output aria-live="polite"></output>
      <p>Physical items use illustrative sizes. Each coin takes up the same space as one Mac mini M6.</p>
      <p>Drag the scene to explore. Select a quantity badge in the shop to focus on that group. Center shows everything.</p>
    </div>`;
  const from=find(".size-guide [name=from]"), to=find(".size-guide [name=to]");
  const amount=find(".size-guide input"), comparison=find(".size-guide output");
  from.value="Race horse";
  to.value="Rolex";
  function compareSizes() {
    const n=amount.valueAsNumber;
    if (!amount.validity.valid || !Number.isSafeInteger(n)) {
      comparison.textContent="Enter a whole number from 1 to 100,000,000,000.";
      return;
    }
    const equivalent=pizzaEquivalent(n,from.value,to.value);
    const formatted=equivalent.toLocaleString("en-US",{maximumSignificantDigits:6});
    const sign=Number(formatted.replaceAll(",",""))===equivalent ? "=" : "≈";
    comparison.innerHTML=`<span>${from.value} × ${integer.format(n)}</span>
      <strong>${sign} ${to.value} × ${formatted}</strong><small>Ground area in the game</small>`;
  }
  on(guide,"input",compareSizes);
  compareSizes();
  function showGuide(btn) {
    sourceOpener=btn;
    for (const part of guide.parentElement.children) part.inert=part!==guide;
    guide.hidden=false;
    guide.querySelector("h3").focus();
  }

  function showSources(btn) {
    sourceOpener = btn;
    for (const part of sources.parentElement.children) part.inert = part !== sources;
    sources.hidden = false;
    references.innerHTML = `<p>USD prices checked Dec 15, 2026. Prices vary. Taxes and fees excluded. Subscription quantities count months. NFT prices use a fixed floor price per item and the original collection size as the game limit.</p>
      <p>Game rate · 1 BTC = $45,000. Holding gives you one of three equally likely fictional outcomes in 2042. One BTC could be worth $200,000, $22,500 or $0.</p>
      <p>Coinbase · ${quoteTime} · coins priced per token, fixed for the round. <a href="${pizzaFeed}" target="_blank" rel="noreferrer">Rate feed ↗</a></p>` +
      order.map(i => {
        const [name,cost,id,source,url,terms] = pizzaItems[i];
        const link = url || "https://www.coinbase.com/converter/" + source.toLowerCase() + "/usd";
        const detail = url ? source : "Coinbase · 1 " + source;
        const extra = terms.limit ? "Collection size · " + integer.format(terms.limit) : "NVIDIA specifications";
        return `<div class="citation" data-id="${i}"><a href="${link}" target="_blank" rel="noreferrer">
          <strong>${name} · ${unitPrice(cost,terms)} ↗</strong><span>${detail}</span></a>
          ${terms.reference ? `<a class="reference-link" href="${terms.reference}" target="_blank" rel="noreferrer">${extra} ↗</a>` : ""}
          ${terms.example ? `<a class="reference-link" href="${terms.example}" target="_blank" rel="noreferrer">OpenSea example · ${name} #${terms.example.split("/").pop()} ↗</a>${artControls(name,id)}` : ""}</div>`;
      }).join("");
    const i = btn.closest(".stock")?.dataset.id;
    references.scrollTop = 0;
    if (i === undefined) sources.querySelector("h3").focus();
    else {
      const target = references.querySelector(`.citation[data-id="${i}"]`);
      target.querySelector("a").focus({preventScroll:true});
      references.scrollTop = target.offsetTop - references.offsetTop - 20;
    }
  }
  function hideSources() {
    for (const part of sources.parentElement.children) part.inert = false;
    sources.hidden = guide.hidden = true;
    sourceOpener.focus({preventScroll:true});
  }
  on(root.closest("dialog"),"cancel",e => {
    if (!sources.hidden || !guide.hidden) { e.preventDefault(); hideSources(); }
  });
  async function updateQuotes() {
    try {
      const response = await fetch(pizzaFeed, {signal:controller.signal, credentials:"omit", referrerPolicy:"no-referrer"});
      if (!response.ok) return;
      const {data} = await response.json();
      if (frozen || mode !== "shop" || data.currency !== "USD" || controller.signal.aborted) return;
      const costs = pizzaItems.map(([,cost,,symbol,url]) => url ? cost : Math.round(pizzaUnit/Number(data.rates[symbol])));
      if (costs.some(value => !Number.isSafeInteger(value) || value <= 0)) return;
      quoteTime = new Date().toISOString().slice(0,16).replace("T"," ") + " UTC";
      costs.forEach((cost,i) => {
        pizzaItems[i][1] = cost;
        rows[i].price.textContent = unitPrice(cost,pizzaItems[i][5]);
      });
      syncOrder();
      refresh();
      if (!sources.hidden) showSources(sourceOpener);
    } catch { /* The dated fallback is playable offline. */ }
  }
  function canTrade(i, amount) {
    const [,cost,,,,terms] = pizzaItems[i];
    const next = counts[i] + amount;
    return Number.isSafeInteger(amount) && amount !== 0 && next >= 0 &&
      next <= (terms.limit ?? Infinity) && amount <= Math.floor(balance / cost);
  }
  function refresh() {
    rows.forEach(({tag, buttons, supply}, i) => {
      const [name,,,,,terms] = pizzaItems[i];
      if (supply) {
        const left = terms.limit - counts[i];
        supply.textContent = left ? integer.format(left) + " left" : "Sold out";
        supply.disabled = !canTrade(i,left);
        supply.title = "Buy all remaining for " + dollars(left * pizzaItems[i][1]);
        supply.setAttribute("aria-label", name + " · " + integer.format(left) + " left" +
          (supply.disabled ? "" : " · " + supply.title));
        if (!supply.disabled) supply.textContent = "Buy all " + integer.format(left);
      }
      tag.hidden = !counts[i];
      tag.textContent = quantity(counts[i],terms);
      tag.title="Show "+name+" "+tag.textContent;
      tag.setAttribute("aria-label",tag.title);
      buttons.forEach(btn => {
        const qty = +btn.dataset.qty;
        btn.disabled = !canTrade(i,qty);
      });
    });
    hold.disabled = balance === 0;
    hold.title = balance ? "Hold " + bitcoin(balance) + " until 2042" : "Sell something to get BTC back";
    land.classList.toggle("shopping", balance < start);
    btc.textContent = bitcoin(balance) + " left";
    const amountSpent=find(".spent strong"), pie=find(".spending-pie");
    pie.title=((start-balance)/start).toLocaleString("en-US",{style:"percent",maximumFractionDigits:6})+" spent";
    cancelAnimationFrame(ticker);
    const from = shown, then = performance.now();
    function roll(time) {
      const t = reduced ? 1 : Math.min(1, Math.max(0, (time - then) / 340));
      shown = from + (balance - from) * (1 - (1-t)**3);
      const current=t===1 ? balance : Math.round(shown/pizzaUnit)*pizzaUnit;
      showAmount(total,current);
      amountSpent.textContent=dollars(start-current);
      pie.style.setProperty("--spent",((start-current)/start*100)+"%");
      if (t < 1) ticker = requestAnimationFrame(roll);
    }
    roll(then);
  }

  const owned=[];
  function spillBitcoin(button,amount) {
    if (reduced) return;
    const source=button.getBoundingClientRect(), bounds=game.getBoundingClientRect();
    const count=amount>=1000 ? 10 : amount>=100 ? 8 : amount>=10 ? 6 : 4;
    const originX=source.left+source.width/2-bounds.left;
    const originY=source.top+source.height/2-bounds.top;
    for (let i=0;i<count;i++) {
      const coin=document.createElement("span");
      coin.className="btc-drop";
      coin.setAttribute("aria-hidden","true");
      coin.textContent="₿";
      const drift=(i/(count-1)-.62)*150;
      const fall=120+Math.random()*85;
      const lift=85+Math.random()*85;
      const spin=(Math.random()-.5)*390;
      coin.style.left=originX+"px";
      coin.style.top=originY+"px";
      game.append(coin);
      const frames=Array.from({length:21},(_,j)=>{
        const t=j/20;
        const dy=fall*t*t-lift*t*(1-t);
        return {
          transform: `translate(-50%,-50%) translate(${drift*t}px,${dy}px) rotate(${spin*t}deg) scaleX(${.24+.76*Math.abs(Math.cos(t*6+i))})`,
          opacity:Math.min(1,(1-t)*3)
        };
      });
      const animation=coin.animate(frames,{duration:640+Math.random()*180,delay:i*13,fill:"both"});
      animation.onfinish=()=>coin.remove();
    }
  }
  function trade(i, amount, button) {
    const [name, cost,,,,terms] = pizzaItems[i];
    if (!canTrade(i,amount)) return;
    if (amount>0) spillBitcoin(button,amount);
    frozen = true;
    if (!counts[i]) owned.push(i);
    counts[i] += amount;
    if (!counts[i]) owned.splice(owned.indexOf(i),1);
    world=pizzaLayout(owned,counts);
    balance -= cost * amount;
    last = i;
    note(amount > 0 ? "correct" : "tap");
    receipt.textContent = balance === 0 ? "All spent! Sell something to hold BTC." :
      name + " " + quantity(counts[i],terms) + "  ·  " + dollars(start - balance) + " spent";
    refresh();
    framePurchases(counts[i] ? i : null,amount);
  }

  function setupCanvas(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr);
      canvas.height = Math.round(h*dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    return {ctx,w,h};
  }

  let world=pizzaLayout([],counts), flight=0, framingScale=1;
  let display=world;
  const view = focus => pizzaView(world,focus,goods.clientWidth,goods.clientHeight);
  const tip=find(".unit-tip"), glow=find(".unit-glow");
  const visibleRows=[], tiles=rows.map(row=>row.element.querySelector(".sprite"));
  const masks=new Map(), thumbnails=new Map();
  // Prepare a smaller sprite once for dense grids. Scaling straight from
  // the 192px shop icon loses highlights and makes distant rows shimmer.
  function fieldSprite(i,pixels) {
    if (pixels>=64) return tiles[i];
    const side=pixels<24 ? 24 : 64;
    const key=i*100+side;
    if (!thumbnails.has(key)) {
      const tile=document.createElement("canvas");
      tile.width=tile.height=side;
      const ctx=tile.getContext("2d");
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(tiles[i],0,0,side,side);
      thumbnails.set(key,tile);
    }
    return thumbnails.get(key);
  }
  let selected=null;
  function clearUnit() {
    selected=null;
    tip.hidden=glow.hidden=true;
  }
  function inspectUnit(px,py) {
    // Check in reverse paint order. The transparent corners of the artwork
    // must not steal a hit from the unit visible behind them.
    for (let k=visibleRows.length-1;k>=0;k--) {
      const row=visibleRows[k];
      const {i,top,left,size,pitch,count,stride,base}=row;
      if (py<top || py>=top+size || px<left) continue;
      const col=Math.floor((px-left)/pitch);
      const index=col*stride;
      if (index>=count) continue;
      const x0=left+col*pitch;
      if (px>=x0+size) continue;
      const tile=tiles[i], side=tile.width;
      if (!masks.has(i)) masks.set(i,tile.getContext("2d").getImageData(0,0,side,side).data);
      const u=Math.floor((px-x0)*side/size), v=Math.floor((py-top)*side/size);
      if (masks.get(i)[(v*side+u)*4+3]<32) continue;
      const number=base+index+1;
      if (selected?.i===i && selected.number===number) return;
      selected={i,number};
      const ctx=glow.getContext("2d");
      ctx.clearRect(0,0,side,side);
      ctx.drawImage(tile,0,0);
      Object.assign(glow.style,{width:size+"px",height:size+"px",left:x0+"px",top:top+"px"});
      const rank=document.createElement("strong");
      rank.textContent="#"+integer.format(number);
      tip.replaceChildren(pizzaItems[i][0]+" ",rank," of "+integer.format(counts[i]));
      tip.hidden=glow.hidden=false;
      const center=x0+size/2;
      const width=tip.offsetWidth, height=tip.offsetHeight;
      const tx=Math.max(8,Math.min(goods.clientWidth-width-8,center-width/2));
      const below=top-height-8<goods.clientHeight*.23;
      tip.classList.toggle("below",below);
      tip.style.left=tx+"px";
      tip.style.top=Math.min(goods.clientHeight-height-8,below ? top+size+8 : top-height-8)+"px";
      tip.style.setProperty("--tip",Math.max(13,Math.min(width-17,center-tx-2))+"px");
      return;
    }
    clearUnit();
  }

  // The entire landscape (including the starting box) is one 2172×724
  // panorama. Follow the leading edge of the field until the box leaves,
  // then ease the distant scenery toward its far end as the world grows.
  const introScale=(w,h)=>Math.min(w/575,h/495);
  const fieldScale=(w,h)=>Math.max(w/1550,h/724);
  function mapPose(w,h) {
    if (!world.groups.length) {
      const z=introScale(w,h)*scale;
      return {z,tx:w/2-295*z+x,ty:h*.49-455*z+y};
    }
    const z=fieldScale(w,h);
    const origin=w/2+x;
    const travel=1632*z-w;
    const pan=origin>=0 ? origin : origin/(1-origin/travel);
    return {z,tx:pan-540*z,ty:h*pizzaFloor-555*z+y*.12};
  }
  function placeMap(w,h,blend=1,from) {
    let {z,tx,ty}=mapPose(w,h);
    tx=Math.min(0,Math.max(w-2172*z,tx));
    ty=Math.min(0,Math.max(h-724*z,ty));
    if (from) {
      z=from.a+(z-from.a)*blend;
      tx=from.e+(tx-from.e)*blend;
      ty=from.f+(ty-from.f)*blend;
    }
    terrain.style.transform=`translate(${tx}px,${ty}px) scale(${z})`;
  }
  function drawGoods() {
    if (mode!=="shop") return;
    clearUnit();
    visibleRows.length=0;
    const {ctx,w,h}=setupCanvas(goods);
    if (!world.groups.length || !w || !h) return;
    const cx=w/2;
    const font=Math.max(11,Math.min(18,w*.024,h*.028));
    const floor=h*pizzaFloor;
    const front=1/(1-pizzaLens*Math.min(h*.5,y)/h);
    const labels=[];
    ctx.save();
    ctx.textAlign="center";
    ctx.imageSmoothingQuality="medium";
    for (const group of display.groups) {
      const {i,mid,width,cols,depth,step}=group;
      // Keep the framed geometry intact while the player zooms in by hand.
      const framing=Math.min(scale,framingScale);
      const packedStep=pizzaRowSpacing(group,framing,h)*scale/framing;
      const [name,price,,,,terms]=pizzaItems[i];
      const n=counts[i];
      const offset=x+mid*scale;
      const edge=Math.abs(offset)-width*scale/2;
      const {opacity,expand}=pizzaNeighborFade(step,framing,edge,w,h);
      const rowStep=packedStep+(group.rowStep*scale-packedStep)*expand;
      if (opacity<=0 || edge>w*(1+pizzaLens*Math.max(0,(depth-1)*rowStep-y)/h)/2) continue;
      ctx.globalAlpha=opacity;
      pizzaRows(n,cols,depth,width/cols*scale,(count,spacing,rise,stride,base,perspective)=>{
        const pitch=spacing*stride;
        const size=step*scale*perspective*stride*.88;
        const top=floor-rise-size;
        if (top+size<0 || top>h) return;
        const left=cx+offset*perspective-cols*spacing/2+(pitch-size)/2;
        const first=Math.max(0,Math.floor(-left/pitch));
        if (first*stride>=count || left>w) return;
        const tile=fieldSprite(i,size*goods.width/w);
        visibleRows.push({i,top,left,size,pitch,count,stride,base});
        for (let j=first;j*stride<count;j++) {
          const px=left+j*pitch;
          if (px>w) break;
          if (size>14) {
            ctx.fillStyle="#0b051d88";
            ctx.beginPath();
            ctx.ellipse(px+size*.5,top+size*.92,size*.36,size*.066,0,0,Math.PI*2);
            ctx.fill();
          }
          ctx.drawImage(tile,px,top,size,size);
        }
      },h,y,rowStep);
      ctx.globalAlpha=1;
      const center=cx+offset*front;
      if (center>0 && center<w) {
        labels.push({i,center,span:width*scale*front,caption:name+" "+quantity(n,terms),subtotal:dollars(n*price)});
      }
    }
    // Reserve one baseline. Show the active group first, then the largest
    // visible groups whose captions fit without crowding their neighbors.
    const occupied=[];
    const titleFont="bold "+font+"px 'Space Grotesk',sans-serif";
    const cashFont="600 "+Math.max(10,font*.86)+"px 'IBM Plex Mono',monospace";
    const top=floor+y*front+font*1.36;
    const limit=w<600 ? 2 : 3;
    const margin=Math.max(10,font);
    const right=top+font*1.14>h-(w<600 ? 70 : 100) ? w-50 : w-margin;
    ctx.lineJoin="round";
    ctx.lineWidth=3;
    ctx.strokeStyle="#160921";
    labels.sort((a,b)=>Number(b.i===last)-Number(a.i===last) || b.span-a.span || Math.abs(a.center-cx)-Math.abs(b.center-cx));
    for (const {i,center,span,caption,subtotal} of labels) {
      if (occupied.length===limit) break;
      ctx.font=titleFont;
      const titleWidth=ctx.measureText(caption).width;
      ctx.font=cashFont;
      const width=Math.min(Math.max(titleWidth,ctx.measureText(subtotal).width)+4,right-margin);
      const pos=Math.min(right-width/2,Math.max(margin+width/2,center));
      if (i!==last && (Math.abs(pos-center)>font || (occupied.length && span<width*.65))) continue;
      if (occupied.some(([p,d])=>Math.abs(p-pos)<(width+d)/2+font*2)) continue;
      occupied.push([pos,width]);
      ctx.font=titleFont;
      ctx.strokeText(caption,pos,top,width);
      ctx.fillStyle=i===last ? "#ffe08e" : "#fff";
      ctx.fillText(caption,pos,top,width);
      ctx.font=cashFont;
      ctx.strokeText(subtotal,pos,top+font*1.14,width);
      ctx.fillStyle="#91ffd3";
      ctx.fillText(subtotal,pos,top+font*1.14,width);
    }
    ctx.restore();
  }

  function zoomLimits(w,h) {
    if (!world.groups.length) return [Math.max(w/2172,h/724)/introScale(w,h),4];
    const maximum=world.groups.every(g=>g.coin) ? pizzaCoinZoom(w,h)
      : Math.min(w*.7,h*.5)/Math.min(...world.groups.map(g=>g.step));
    return [view().fit*.65,maximum];
  }
  function camera(next,dx,dy,blend=1,from,anchor) {
    const w=goods.clientWidth,h=goods.clientHeight;
    if (!w || !h) return;
    const [minimum,max]=zoomLimits(w,h);
    scale=Math.max(minimum,Math.min(max,next));
    display=pizzaCloseup(world,scale,w,h);
    if (world.groups.length) {
      if (anchor) dx-=anchor(display)*scale;
      const startEdge=Math.max(w*.5,540*fieldScale(w,h)-w/2);
      x=Math.max(-display.width*scale,Math.min(startEdge,dx));
      y=Math.max(-h*.38,Math.min(dy,Math.max(h*.08,display.height*scale-h*.18)));
    } else {
      const z=introScale(w,h)*scale;
      x=Math.min(295*z-w/2,Math.max(w/2-(2172-295)*z,dx));
      y=Math.min(455*z-h*.49,Math.max(h*.51-(724-455)*z,dy));
    }
    placeMap(w,h,blend,from);
    find("[data-p=out]").disabled=scale<=minimum;
    find("[data-p=in]").disabled=scale>=max;
    drawGoods();
  }
  function framePurchases(focus,added=0,animate=true) {
    cancelAnimationFrame(flight);
    if (!world.groups.length) return camera(1,0,0);
    const target=view(focus);
    framingScale=target.scale;
    const index=world.groups.findIndex(g=>g.i===focus);
    const item=world.groups[index];
    const anchor=layout=>item ? layout.groups[index].mid : layout.width/2;
    const endCenter=target.x+anchor(world)*target.scale;
    if (!animate || reduced) return camera(target.scale,endCenter,0,1,null,anchor);
    const startTime=performance.now();
    const first=world.groups.length===1 && counts[focus]===added;
    const from=first ? new DOMMatrix(getComputedStyle(terrain).transform) : null;
    const buying=added>0 && !!item;
    const duration=buying ? 820 : 420;
    const initialScale=first ? target.scale*1.4 : scale;
    const initialY=first ? 0 : y;
    const zoomingIn=target.scale>initialScale;
    // Show the new inventory immediately. Pan to it, then ease back from
    // a short close-up, keeping its center in place as the zoom settles.
    const closeUp=buying ? Math.min(1.4,Math.max(1.12,initialScale/target.scale)) : 1;
    const initialLayout=pizzaCloseup(world,initialScale,goods.clientWidth,goods.clientHeight);
    const startCenter=first ? goods.clientWidth*.27 : x+anchor(initialLayout)*initialScale;
    const limit=buying ? pizzaHeightScale(item,goods.clientHeight,.47) : Infinity;
    function move(now) {
      const t=Math.min(1,Math.max(0,(now-startTime)/duration));
      const pan=1-(1-t)**3;
      const zoomOut=Math.max(0,(t-.18)/.82);
      const zoomBlend=1-(1-zoomOut)**3;
      const close=target.scale*closeUp;
      const approach=1-(1-Math.min(1,t/.42))**3;
      // Move in continuously when switching to a smaller purchase. Easing
      // the scale ratio avoids a sudden jump across large size differences.
      const next=zoomingIn ? initialScale*(target.scale/initialScale)**(t*t*(3-2*t))
        : buying ? Math.min(limit,initialScale+(close-initialScale)*approach+(target.scale-close)*zoomBlend)
        : initialScale+(target.scale-initialScale)*pan;
      // Interpolate the remaining distance in world units when pulling
      // back across large changes of scale, so the field stays in view.
      const remaining=(1-pan)*Math.min(1,next/initialScale);
      const nextX=endCenter+(startCenter-endCenter)*remaining;
      camera(next,nextX,initialY*(1-pan),pan,from,anchor);
      if (t<1) flight=requestAnimationFrame(move);
    }
    move(startTime);
  }
  function zoom(next,px,py) {
    cancelAnimationFrame(flight);
    const w=goods.clientWidth,h=goods.clientHeight;
    const shopping=world.groups.length>0;
    const cx=w/2,cy=h*(shopping ? pizzaFloor : .49);
    const [min,max]=zoomLimits(w,h);
    const ratio=Math.max(min,Math.min(max,next))/scale;
    // Invert perspective so the unit under the cursor stays under it.
    const lens=shopping ? 1-pizzaLens*(cy-(py??cy))/h : 1;
    const pivot=((px??cx)-cx)/lens;
    const nextY=y*ratio+((py??cy)-cy)*(1-ratio)/lens;
    if (!shopping) return camera(next,x*ratio+pivot*(1-ratio),nextY);
    const point=(pivot-x)/scale;
    const index=display.groups.findIndex(g=>point<=g.mid+g.width/2);
    const i=index<0 ? display.groups.length-1 : index;
    const group=display.groups[i];
    const fraction=(point-group.mid)/group.width;
    camera(next,pivot,nextY,1,null,layout=>layout.groups[i].mid+fraction*layout.groups[i].width);
  }
  function paintIcons() {
    masks.clear();
    thumbnails.clear();
    for (const tile of root.querySelectorAll("[data-sprite]")) {
      const ctx = tile.getContext("2d");
      ctx.clearRect(0,0,tile.width,tile.height);
      ctx.imageSmoothingQuality = "high";
      drawSprite(ctx,+tile.dataset.sprite,0,0,tile.width);
    }
    drawGoods();
  }
  on(sheet,"load",paintIcons);
  paintIcons();
  const observer = new ResizeObserver(() => framePurchases(last,0,false));
  observer.observe(land);
  on(goods,"pointerdown",e => {
    if (!e.isPrimary) return;
    cancelAnimationFrame(flight);
    drawGoods();
    drag={px:e.clientX,py:e.clientY,x,y,moved:false};
    goods.setPointerCapture(e.pointerId);
  });
  function inspectPointer(e) {
    inspectUnit(e.offsetX,e.offsetY);
  }
  on(goods,"pointermove",e => {
    if (!e.isPrimary) return;
    if (!drag) return inspectPointer(e);
    const dx=e.clientX-drag.px,dy=e.clientY-drag.py;
    if (!drag.moved && Math.hypot(dx,dy)<4) return;
    drag.moved=true;
    camera(scale,drag.x+dx,drag.y+dy);
  });
  on(goods,"pointerup",e => {
    if (!e.isPrimary) return;
    if (drag && !drag.moved) inspectPointer(e);
    drag=null;
  });
  on(goods,"lostpointercapture",() => { drag=null; });
  on(goods,"pointerleave",e => { if (e.pointerType!=="touch") clearUnit(); });
  on(goods,"wheel",e => {
    e.preventDefault();
    zoom(scale * Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY);
    inspectPointer(e);
  });

  function jump() {
    if (!balance || mode !== "shop") return;
    mode = "jump";
    cancelAnimationFrame(ticker);
    cancelAnimationFrame(flight);
    observer.disconnect();
    note("correct");
    const {scene,rate,title,line,value} = pizzaOutcome(balance);
    const held = bitcoin(balance);
    const result = dollars(value);
    const story = scene === "shift" ? "Now I’m serving fries at McDonald’s." :
      scene === "empire" ? "I bought the moon!" : line;
    summary = `I held ${held} until 2042 in Moon Arcade’s Pizza Money. My fictional wallet ended at ${result}. ${story}`;
    game.className = "pizza future " + scene;
    game.style.setProperty("--backdrop", `url(assets/${scene}.png)`);
    game.innerHTML = `<canvas class="stars" aria-hidden="true"></canvas>
      <div class="ending"><p class="date"></p>
        <div class="total"></div>
        <div class="gain">Holding ${held}…</div>
      </div>
      <div class="again">
        <h2 id="cabinet-title" tabindex="-1">On the way to 2042</h2>
        <p class="punchline" hidden></p>
        <button class="secondary" data-p="skip">Skip animation</button>
        <div class="prizes" hidden><button class="primary" data-action="share">Share result</button>
        <button class="secondary" data-p="again">Play again</button></div>
        <p class="fiction">Fictional game scenario</p>
      </div>`;
    const canvas = find(".stars"), date = find(".date"), counter = find(".total");
    const headline = find("h2"), gain = find(".gain"), caption = find(".punchline");
    headline.focus({preventScroll:true});
    const stars = Array.from({length:190}, () => ({
      angle: Math.random()*Math.PI*2, radius:Math.random(), speed:.4+Math.random()*.6
    }));
    const bursts = Array.from({length:9}, (_,i) => ({
      x: (i%2 ? .7 : .04) + Math.random()*.26, y: .08+Math.random()*.43,
      delay:i*.32, color:["#ffdc71","#b392ff","#ff92de","#8affdd"][i%4]
    }));
    const startTime = performance.now();
    function fly(now) {
      const progress = Math.min(1,(now-startTime)/3550);
      if (progress >= 1 || reduced) return finish();
      const {ctx,w,h} = setupCanvas(canvas);
      date.textContent = "May 22, " + (2026 + Math.floor(progress*16));
      // Start all three trips alike. The final four years reveal the outcome.
      const reveal = Math.max(0, (progress - .75) * 4);
      const volatility = 1 + .16*Math.sin(13*progress) + .08*Math.sin(29*progress);
      const mix = reveal * reveal * (3 - 2*reveal);
      const amount = balance * volatility * (1-mix) + value * mix;
      showAmount(counter, Math.round(amount/pizzaUnit)*pizzaUnit);
      const reach = Math.hypot(w,h)*.55;
      for (const star of stars) {
        const d = ((star.radius + progress**2 * 3.5 * star.speed)%1)**2;
        const dx = Math.cos(star.angle)*reach*d, dy = Math.sin(star.angle)*reach*d;
        ctx.strokeStyle = star.speed>.8 ? "#ffe18a" : "#c491ff";
        ctx.globalAlpha = Math.min(1,d*2.4);
        ctx.lineWidth = 1 + d*2;
        ctx.beginPath();
        ctx.moveTo(w/2+dx,h/2+dy);
        ctx.lineTo(w/2+dx*(1+progress*.42),h/2+dy*(1+progress*.42));
        ctx.stroke();
      }
      frame = requestAnimationFrame(fly);
    }
    function finish() {
      if (mode !== "jump") return;
      mode = "result";
      cancelAnimationFrame(frame);
      setupCanvas(canvas);
      game.classList.add("arrived");
      date.textContent = "May 22, 2042";
      headline.textContent = title;
      caption.textContent = line;
      caption.hidden = false;
      showAmount(counter,value);
      gain.textContent = held + " × " + dollars(rate * pizzaUnit);
      headline.setAttribute("aria-label", `${title} ${line} Your 2042 balance is ${result}.`);
      find("[data-p=skip]").hidden = true;
      find(".prizes").hidden = false;
      headline.focus({preventScroll:true});
      record(value/pizzaUnit);
      note(scene === "empire" ? "win" : scene === "shift" ? "shift" : "wrong");
      if (reduced || scene !== "empire") return;
      const arrived = performance.now();
      function fireworks(now) {
        const {ctx,w,h} = setupCanvas(canvas);
        const elapsed = (now-arrived)/1000;
        for (const burst of bursts) {
          const age = elapsed-burst.delay;
          if (age<0 || age>1.5) continue;
          const radius = Math.min(w,h)*.16*(1-Math.exp(-age*2.8));
          ctx.globalAlpha = Math.max(0,1-(age/1.5)**2);
          for (let j=0;j<56;j++) {
            const angle = j*Math.PI/28 + burst.x;
            const distance = radius*(.6+.4*(j%3)/2);
            const px = w*burst.x+Math.cos(angle)*distance;
            const py = h*burst.y+Math.sin(angle)*distance+h*.09*age**2;
            ctx.fillStyle = j%4 ? burst.color : "#fffbd8";
            ctx.fillRect(Math.round(px),Math.round(py),3,3);
          }
        }
        if (elapsed<4.1) frame = requestAnimationFrame(fireworks);
      }
      frame = requestAnimationFrame(fireworks);
    }
    on(find("[data-p=skip]"),"click",finish);
    fly(startTime);
  }
  on(game, "click", event => {
    const btn = event.target.closest("button");
    if (!btn || btn.disabled) return;
    if (btn.dataset.p === "again") {
      destroy();
      pizzaGame = openPizza(root, note, record);
      return;
    }
    if (mode !== "shop") return;
    if (btn.dataset.qty) return trade(+btn.closest(".stock").dataset.id, +btn.dataset.qty,btn);
    switch (btn.dataset.p) {
      case "remaining": {
        const i = +btn.closest(".stock").dataset.id;
        trade(i,pizzaItems[i][5].limit - counts[i],btn);
        break;
      }
      case "sizes": showGuide(btn); break;
      case "focus":
        last=+btn.closest(".stock").dataset.id;
        framePurchases(last);
        break;
      case "sources":
      case "source": showSources(btn); break;
      case "back": hideSources(); break;
      case "reset":
        game.querySelectorAll(".btc-drop").forEach(coin=>coin.remove());
        counts.fill(0);
        owned.length=0;
        world=pizzaLayout(owned,counts);
        balance = start;
        last = -1;
        receipt.textContent = "";
        find(".items").scrollTop = 0;
        refresh();
        framePurchases(null);
        note();
        break;
      case "hold": jump(); break;
      case "in": zoom(scale*1.4); break;
      case "out": zoom(scale/1.4); break;
      case "fit": framePurchases(null); break;
    }
  });
  function destroy() {
    controller.abort();
    cancelAnimationFrame(flight);
    observer.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(ticker);
  }
  refresh();
  void updateQuotes();
  find("h2").focus({preventScroll:true});
  return {destroy, summary: () => summary};
}

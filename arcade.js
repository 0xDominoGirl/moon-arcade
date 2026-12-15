"use strict";

const cabinet = document.querySelector("#cabinet");
const catalog = document.documentElement.dataset.catalog;
if (catalog) cabinet.querySelector(".cabinet-back").href = catalog + "#games";
const body = document.querySelector("#cabinet-body");
const label = document.querySelector("#cabinet-label");
const sound = document.querySelector("#sound");
const routes = { christmas: "a-very-crypto-christmas", rush: "candle-rush", oracle: "guess-my-coin", sprint: "crypto-quiz", match: "orbit-match", pizza: "pizza-money", stash: "block-stash" };
const names = { christmas: "A Very Crypto Christmas", rush: "Candle Rush", oracle: "Guess the Cryptocurrency", sprint: "Crypto Quiz", match: "Find the Pair", pizza: "Pizza Money", stash: "Block Stash", scores: "My scores" };
const pizzaSound = document.querySelector("#pizza-sound");
let christmasGame;
let rushGame;
let pizzaGame;
let stashGame;
let activeGame;
let oracle;
let sprint;
let match;
let matchDelay;
let opener;
let audio;
let soundOn = getPreference("sound") === true;

function getPreference(key) {
  try {
    return JSON.parse(localStorage.getItem("moon-arcade." + key));
  } catch {
    return null;
  }
}

function setPreference(key, value) {
  try {
    localStorage.setItem("moon-arcade." + key, JSON.stringify(value));
  } catch {
    // The arcade still plays when browser storage is unavailable.
  }
}

const rankings = createLeaderboard({ names, routes, getPreference, setPreference, useGameTiles: true });

function syncSound() {
  pizzaSound.setAttribute("aria-pressed", String(soundOn));
  pizzaSound.lastElementChild.textContent = soundOn ? "Sound on" : "Sound off";
  sound.setAttribute("aria-pressed", String(soundOn));
  sound.querySelector(".sound-text").textContent = soundOn ? "Sound on" : "Sound off";
}

function note(kind = "tap") {
  if (!soundOn) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    audio ||= new Audio();
    if (audio.state === "suspended") void audio.resume().catch(() => {});
    const melody = { tap: [420], correct: [540, 720], wrong: [250, 190], shift: [392, 330, 262, 131], win: [480, 640, 800, 960] };
    melody[kind].forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.075;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.10, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.13);
    });
  } catch {
    // Audio support varies across browsers.
  }
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function sub(text) {
  return `<p class="kicker">${text}</p>`;
}

function title(text, result = false) {
  return `<h2 id="cabinet-title" tabindex="-1"${result ? ' class="result-title"' : ""}>${text}</h2>`;
}

function button(text, action, style = "secondary") {
  return `<button class="${style}" type="button" data-action="${action}">${text}</button>`;
}

function actions(...buttons) {
  return `<div class="game-actions">${buttons.join("")}</div>`;
}

function endActions() {
  const replay = activeGame === "pizza" ? 'data-p="again"' :
    activeGame === "stash" ? 'class="bs-again"' : 'data-action="start"';
  return `<div class="round-actions">
    <button type="button" ${replay}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4v16l13-8Z"/></svg>Play again
    </button>
    <button type="button" data-action="games">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 6h8c3 0 4 2 5 6l1 5c0 3-3 4-5 2l-3-3h-4l-3 3c-2 2-5 1-5-2l1-5c1-4 2-6 5-6Z M6 11h4m-2-2v4m7-1h.1m2.4-2h.1"/></svg>More games
    </button>
    <button type="button" data-action="share" aria-live="polite">
      <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8 10.5 7-4m-7 7 7 4"/></svg><span>Challenge a friend</span>
    </button>
  </div>`;
}

function progress(completed, total) {
  return `<div class="progress-track" aria-hidden="true"><span style="width:${100 * completed / total}%"></span></div>`;
}

// Markup built here uses only the local game catalog and internally generated values.
function render(content, focus = true, view = "") {
  body.innerHTML = `<section class="game-view ${view}">${content}</section>`;
  if (focus) body.querySelector("h2").focus({ preventScroll: true });
  cabinet.scrollTop = 0;
}

function saveRecord(key, value, prefersLess = false) {
  const scores = getPreference("scores") || {};
  const previous = scores[key];
  if (typeof previous !== "number" || (prefersLess ? value < previous : value > previous)) {
    scores[key] = value;
    setPreference("scores", scores);
  }
}

function showScores() {
  const stats = getPreference("scores") || {};
  render(title("My scores") + '<p class="intro">Your personal bests are saved in this browser.</p>' +
    `<div class="score-grid">
      <div>${names.christmas} <span>${Number.isInteger(stats.christmas) ? stats.christmas.toLocaleString("en-US") + " pts" : "Play a round"}</span></div>
      <div>Candle Rush <span>${Number.isInteger(stats.rush) ? stats.rush.toLocaleString("en-US") + " pts" : "Play a round"}</span></div>
      <div>Guess the Cryptocurrency <span>${stats.oracle ? stats.oracle + " questions" : "Play a round"}</span></div>
      <div>${names.sprint} <span>${Number.isInteger(stats.sprint) ? stats.sprint + " / 6 correct" : "Play a round"}</span></div>
      <div>Pizza Money <span>${Number.isFinite(stats.pizza200k) ? "$" + stats.pizza200k.toLocaleString("en-US", {maximumFractionDigits:5}) + " in 2042" : "Play a round"}</span></div>
      <div>${names.match} <span>${stats.match ? stats.match + " moves" : "Play a round"}</span></div>
      <div>Block Stash <span>${Number.isInteger(stats.stash) ? stats.stash + " pts · " + stats.stashHeight + (stats.stashHeight === 1 ? " block" : " blocks") + (stats.stashFast ? " · " + (stats.stashFast / 1000).toFixed(3) + "s fastest" : "") : "Play a round"}</span></div>
    </div>` + actions(button("Back to games", "close", "primary")));
}

function swapHash(hash) {
  if (location.hash === hash) return;
  try {
    history.replaceState(null, "", hash);
  } catch {
    location.hash = hash;
  }
}

function openGame(game, trigger, fromHash = false) {
  rankings.dismiss();
  christmasGame?.destroy();
  christmasGame = null;
  cabinet.classList.remove("christmas-mode");
  stashGame?.destroy();
  stashGame = null;
  rushGame?.destroy();
  rushGame = null;
  cabinet.classList.remove("rush-mode");
  pizzaGame?.destroy();
  pizzaGame = null;
  clearTimeout(matchDelay);
  cabinet.classList.toggle("match-mode", game === "match");
  cabinet.classList.toggle("stash-mode", game === "stash");
  cabinet.classList.toggle("pizza-mode", game === "pizza");
  cabinet.classList.toggle("oracle-mode", game === "oracle");
  cabinet.classList.toggle("sprint-mode", game === "sprint");
  cabinet.classList.toggle("rush-mode", game === "rush");
  cabinet.classList.toggle("christmas-mode", game === "christmas");
  cabinet.classList.toggle("game-cabinet", Boolean(routes[game]));
  opener = trigger;
  activeGame = game;
  label.textContent = routes[game] ? "Moon Arcade" : names[game];
  if (!cabinet.open) cabinet.showModal();
  if (!fromHash && routes[game]) swapHash("#" + routes[game]);
  if (game === "christmas") {
    christmasGame = openChristmas(body, note, score => {
      saveRecord("christmas", score);
      rankings.finished("christmas", score);
    });
    return;
  }
  if (game === "stash") {
    stashGame = openStash(body, note, saveRecord, score => rankings.finished("stash", score));
    return;
  }
  if (game === "rush") {
    rushGame = openRush(body, note, score => saveRecord("rush", score), score => rankings.finished("rush", score));
    return;
  }
  if (game === "pizza") {
    pizzaGame = openPizza(body, note, value => {
      saveRecord("pizza200k", value);
      rankings.finished("pizza", value);
    });
    return;
  }
  if (game === "scores") {
    showScores();
    return;
  }
  if (game === "oracle") return startOracle();
  if (game === "sprint") return showSprintIntro();
  if (game === "match") return showMatch();
}

function closeGame() {
  if (cabinet.open) cabinet.close();
}

function renderOracle(content, ticker) {
  render(
    '<p class="oracle-title">Guess the Cryptocurrency</p>' +
    '<div class="oracle-layout"><canvas class="oracle-coin" width="144" height="118" aria-hidden="true"></canvas>' +
    `<div class="oracle-copy">${content}</div></div>`,
    true, "oracle-view arcade-panel"
  );
  drawOracleCoin(body.querySelector(".oracle-coin"), ticker);
}

function startOracle() {
  oracle = { path: "", guess: null };
  showClue();
}

function oracleUndo() {
  if (!oracle.path) return "";
  return button("← Undo last answer", "undo", "quiet oracle-undo");
}

function showClue() {
  const node = guessTree[oracle.path];
  if (!node) return showOracleMiss();
  if (typeof node === "string") return showPrediction(guessCoins[node]);

  oracle.guess = null;
  const [prompt, hint] = node;
  renderOracle(sub("Question " + (oracle.path.length + 1)) + title(prompt) +
    (hint ? '<p class="intro oracle-help">' + hint + '</p>' : "") +
    '<div class="choices guess-answers">' + button("Yes", "yes", "answer arcade-key") +
    button("No", "no", "answer arcade-key") + "</div>" + oracleUndo());
}

function showPrediction(coin) {
  oracle.guess = coin;
  renderOracle(sub("My guess") +
    title('I think it’s <span class="oracle-ticker">' + coin.ticker + '</span>', true) +
    (coin.name === coin.ticker ? "" : '<p class="intro">' + coin.name + '</p>') +
    actions(button("You got it", "correct", "primary"), button("Wrong coin", "wrong")) + oracleUndo(), coin.ticker);
}

function showOracleMiss(resuming = false) {
  oracle.guess = null;
  renderOracle(title("You stumped me") +
    '<p class="intro">Try a new round or check whether your coin is in the game</p>' +
    endActions() + button("Check the coin list", "list", "quiet oracle-undo") + oracleUndo());
  if (!resuming) rankings.finished("oracle", null);
}

function showOracleRoster() {
  const roster = Object.values(guessCoins);
  renderOracle(title("Playable coins") +
    '<p class="intro">' + roster.length + " cryptocurrencies</p>" +
    '<div class="guess-list"><input class="coin-search" type="search" placeholder="Name or ticker" aria-label="Find a coin">' +
    '<ul class="coin-list" aria-label="Playable coins">' +
    roster.map(coin => "<li>" + coin.ticker + " · " + coin.name + "</li>").join("") +
    '</ul><p class="game-note coin-empty" hidden>No matching coin.</p></div>' +
    actions(button("Back to round", "resume", "primary")));
  body.querySelector(".coin-search").focus();
}

function showOracleWin() {
  const coin = oracle.guess;
  const questions = oracle.path.length;
  saveRecord("oracle", questions, true);
  note("win");
  renderOracle(sub("Guessed in " + questions + (questions === 1 ? " question" : " questions")) +
    title(coin.name, true) +
    endActions(), coin.ticker);
  rankings.finished("oracle", questions);
}

function renderSprint(content, focus = true) {
  render(
    `<p class="sprint-title">${names.sprint}</p>` +
    '<div class="sprint-layout"><canvas class="sprint-art" width="176" height="140" aria-hidden="true"></canvas>' +
    `<div class="sprint-copy">${content}</div></div>`,
    focus, "sprint-view arcade-panel"
  );
  drawSprintNetwork(body.querySelector(".sprint-art").getContext("2d"));
}

function showSprintIntro() {
  renderSprint(title("How much do you know about crypto?") +
    '<p class="intro">Six questions about coins, wallets, and blockchains. See the answer after each question.</p>' +
    actions(button('<span aria-hidden="true">▶</span> Let’s play!', "start", "arcade-start")));
}

function startSprint() {
  sprint = {
    questions: shuffle(quiz).slice(0, 6).map(([prompt, answers, fact]) => ({
      prompt, options: shuffle(answers.map((text, index) => ({ text, correct: index === 0 }))), fact,
    })),
    index: 0, score: 0, selected: null,
  };
  showSprint();
}

function showSprint() {
  const q = sprint.questions[sprint.index];
  const withFeedback = sprint.selected !== null;
  const s = sprint.selected;
  const wasCorrect = withFeedback && q.options[s].correct;
  const buttons = q.options.map(({ text, correct }, index) => {
    const style = withFeedback && (correct || index === s) ? (correct ? " was-right" : " was-wrong") : "";
    const marker = withFeedback && (correct || index === s) ? (correct ? "✓ " : "✕ ") : "";
    return `<button class="answer${style}" type="button" data-action="quiz-${index}"${withFeedback ? " disabled" : ""}>${marker}${text}</button>`;
  }).join("");
  const feedback = withFeedback
    ? `<p class="definition ${wasCorrect ? "correct" : "incorrect"}" role="status"><strong>${wasCorrect ? "Correct." : "Missed that one."}</strong> ${q.fact}</p>` +
      actions(button(sprint.index === 5 ? "See score" : "Next question", "next", "primary"))
    : "";
  renderSprint(sub("Question " + (sprint.index + 1) + " of 6") +
    progress(sprint.index + 1, 6) + title(q.prompt) +
    '<div class="choices quiz">' + buttons + "</div>" + feedback, !withFeedback);
  if (withFeedback) body.querySelector('[data-action="next"]').focus({ preventScroll: true });
}

function finishSprint() {
  saveRecord("sprint", sprint.score);
  note("win");
  renderSprint(sub("Quiz complete") + title(sprint.score + " of 6 correct", true) +
    endActions());
  rankings.finished("sprint", sprint.score);
}

// Five coins and MoonPay keep the existing six-pair scores comparable.
const orbitNames = {
  BTC: "Bitcoin", ETH: "Ethereum", SOL: "Solana", DOGE: "Dogecoin",
  USDC: "USD Coin", XRP: "XRP", MoonPay: "MoonPay"
};
function orbitLogo(symbol) {
  return `<span class="orbit-coin" data-logo="${symbol}" aria-hidden="true"></span>`;
}

function orbitFace(symbol) {
  return `<span class="orbit-face" data-coin="${symbol}" aria-hidden="true">
    ${orbitLogo(symbol)}<span class="orbit-ticker">${symbol}</span></span>`;
}

function orbitFan(symbols) {
  return `<div class="orbit-fan" aria-hidden="true">${symbols.map(orbitFace).join("")}</div>`;
}

function showMatch() {
  const [left, right] = shuffle(["DOGE", "XRP", "USDC"]);
  match = { symbols: [left, "ETH", "BTC", "MoonPay", "SOL", right] };
  render(title(names.match) + orbitFan(match.symbols) +
    '<p>Flip two cards at a time. Find all six pairs in as few moves as possible.</p>' +
    button("Start game", "start", "orbit-play"), true, "orbit-splash");
}

function startMatch() {
  clearTimeout(matchDelay);
  const symbols = match.symbols;
  match = { symbols, deck: shuffle([...symbols, ...symbols]), first: null, second: null, completed: new Set(), moves: 0 };
  render(title(names.match) +
    `<div id="match-stats" role="status" aria-atomic="true">
      <span>Pairs <b id="pair-count">0/6</b></span>
      <div id="match-actions"></div>
      <span>Moves <b id="move-count">0</b></span>
    </div>
    <div class="tiles">${match.deck.map((symbol, index) =>
      `<button type="button" class="tile" data-tile="${index}" aria-label="Hidden card ${index + 1}">
        <span class="orbit-flip"><span class="orbit-back"></span>${orbitFace(symbol)}</span>
      </button>`).join("")}</div>`, true, "orbit-board");
}

function updateTiles() {
  body.querySelectorAll("[data-tile]").forEach((tile, index) => {
    const isMatched = match.completed.has(index);
    const isOpen = index === match.first || index === match.second;
    const visible = isMatched || isOpen;
    tile.classList.toggle("flipped", isOpen);
    tile.classList.toggle("matched", isMatched);
    tile.setAttribute("aria-label", visible ? orbitNames[match.deck[index]] + (isMatched ? ", matched" : "") : "Hidden card " + (index + 1));
    if (visible) tile.setAttribute("aria-disabled", "true");
    else tile.removeAttribute("aria-disabled");
  });
  body.querySelector("#pair-count").textContent = match.completed.size / 2 + "/6";
  body.querySelector("#move-count").textContent = match.moves;
}

function flipTile(index) {
  if (match.second !== null || match.first === index || match.completed.has(index)) return;
  if (match.first === null) {
    match.first = index;
    note();
    updateTiles();
    return;
  }
  match.second = index;
  match.moves++;
  if (match.deck[match.first] === match.deck[index]) {
    match.completed.add(match.first);
    match.completed.add(index);
    match.first = null;
    match.second = null;
    note("correct");
    updateTiles();
    if (match.completed.size === match.deck.length) {
      saveRecord("match", match.moves, true);
      rankings.finished("match", match.moves);
      body.querySelector("#match-actions").innerHTML = button("See score", "finish-match", "orbit-play");
    }
  } else {
    note("wrong");
    updateTiles();
    matchDelay = setTimeout(() => {
      match.first = null;
      match.second = null;
      updateTiles();
    }, 700);
  }
}

function finishMatch() {
  note("win");
  render(title("Six pairs in " + match.moves + " moves", true) + orbitFan(match.symbols) +
    endActions(), true, "orbit-splash");
}

function challengeText() {
  switch (activeGame) {
    case "christmas":
      return christmasGame.summary();
    case "oracle":
      return oracle.guess
        ? `Guess the Cryptocurrency found my coin in ${oracle.path.length} questions. Can it guess yours?`
        : "I stumped Guess the Cryptocurrency on Moon Arcade. Can you fool it too?";
    case "sprint":
      return `I scored ${sprint.score}/6 in the ${names.sprint} on Moon Arcade. ${sprint.score === 6 ? "Can you match it?" : "Can you beat it?"}`;
    case "match":
      return `I found all six pairs in ${match.moves} moves in ${names.match} on Moon Arcade. ${match.moves === 6 ? "Can you match it?" : "Can you do it in fewer moves?"}`;
    case "pizza":
      return pizzaGame.summary() + " What will your wallet be worth?";
    case "stash":
      return stashGame.summary();
  }
}

async function shareChallenge(trigger) {
  const text = challengeText();
  const link = new URL(location.href);
  link.hash = routes[activeGame];
  const data = {text};
  // Never send a friend to this device's local preview server.
  if (link.protocol === "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(link.hostname)) {
    data.url = link.href;
  }
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  const message = data.url ? text + "\n" + data.url : text;
  try {
    await navigator.clipboard.writeText(message);
  } catch {
    if (!trigger.isConnected) return;
    const field = document.createElement("textarea");
    field.value = message;
    field.readOnly = true;
    field.setAttribute("aria-label", "Challenge to copy");
    trigger.after(field);
    field.focus();
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch {}
    field.remove();
    trigger.focus({preventScroll: true});
    if (!copied) {
      window.prompt("Copy your challenge", message);
      return;
    }
  }
  const caption = trigger.querySelector("span");
  if (trigger.isConnected && caption.textContent !== "Copied!") {
    caption.textContent = "Copied!";
    setTimeout(() => { caption.textContent = "Challenge a friend"; }, 1800);
  }
}

const start = { christmas: () => christmasGame.start(), oracle: startOracle, sprint: startSprint, match: startMatch };

body.addEventListener("input", event => {
  if (!event.target.matches(".coin-search")) return;
  const search = event.target.value.trim().toLowerCase();
  let matches = 0;
  for (const coin of body.querySelectorAll(".coin-list li")) {
    coin.hidden = !coin.textContent.toLowerCase().includes(search);
    if (!coin.hidden) matches++;
  }
  body.querySelector(".coin-empty").hidden = matches > 0;
});

body.addEventListener("click", event => {
  const tile = event.target.closest("[data-tile]");
  if (tile) {
    flipTile(Number(tile.dataset.tile));
    return;
  }
  const trigger = event.target.closest("[data-action]");
  if (!trigger) return;
  const action = trigger.dataset.action;
  if (action === "close") return closeGame();
  if (action === "games") return cabinet.querySelector(".cabinet-back").click();
  if (action === "share") return void shareChallenge(trigger);
  if (action === "start") { note(); return start[activeGame](); }

  if (activeGame === "oracle") {
    if (action === "correct") return showOracleWin();
    note();
    if (action === "list") return showOracleRoster();
    if (action === "resume" || action === "wrong") return showOracleMiss(action === "resume");
    if (action === "undo") {
      oracle.path = oracle.path.slice(0, -1);
    } else if (action === "yes" || action === "no") {
      oracle.path += action === "yes" ? "Y" : "N";
    } else {
      return;
    }
    showClue();
  } else if (activeGame === "sprint") {
    if (action === "next") {
      if (sprint.index === 5) return finishSprint();
      sprint.index++;
      sprint.selected = null;
    } else if (action.startsWith("quiz-") && sprint.selected === null) {
      sprint.selected = Number(action.slice(5));
      const right = sprint.questions[sprint.index].options[sprint.selected].correct;
      if (right) sprint.score++;
      note(right ? "correct" : "wrong");
    }
    showSprint();
  } else if (activeGame === "match" && action === "finish-match") {
    finishMatch();
  }
});

document.querySelectorAll("[data-play]").forEach(trigger => trigger.addEventListener("click", () => {
  note();
  openGame(trigger.dataset.play, trigger);
}));
document.querySelector("#scores").addEventListener("click", event => openGame("scores", event.currentTarget));
cabinet.querySelectorAll("[data-close]").forEach(trigger => trigger.addEventListener("click", event => {
  event.preventDefault();
  const returnToGames = trigger.matches("a");
  closeGame();
  if (returnToGames && !catalog) {
    requestAnimationFrame(() => document.querySelector("#games").scrollIntoView());
  }
}));
pizzaSound.addEventListener("click", () => sound.click());
cabinet.addEventListener("close", () => {
  rankings.dismiss();
  christmasGame?.destroy();
  christmasGame = null;
  cabinet.classList.remove("christmas-mode");
  stashGame?.destroy();
  stashGame = null;
  rushGame?.destroy();
  rushGame = null;
  cabinet.classList.remove("rush-mode");
  pizzaGame?.destroy();
  pizzaGame = null;
  cabinet.classList.remove("game-cabinet", "pizza-mode", "oracle-mode", "sprint-mode", "stash-mode", "match-mode");
  clearTimeout(matchDelay);
  if (catalog) return location.replace(catalog + "#games");
  if (routes[activeGame] && location.hash === "#" + routes[activeGame]) swapHash("#games");
  opener?.focus({ preventScroll: true });
});
sound.addEventListener("click", () => {
  soundOn = !soundOn;
  setPreference("sound", soundOn);
  syncSound();
  note("correct");
});
syncSound();

function followHash() {
  if (catalog && ["#leaderboard", "#scores"].includes(location.hash)) {
    return location.replace(catalog + location.hash);
  }
  if (location.hash === "#leaderboard") return rankings.open();
  rankings.dismiss();
  if (location.hash === "#coin-oracle") swapHash("#" + routes.oracle);
  if (location.hash === "#signal-sprint") swapHash("#" + routes.sprint);
  const game = Object.keys(routes).find(key => "#" + routes[key] === location.hash);
  if (game) openGame(game, document.querySelector('[data-play="' + game + '"]'), true);
  else if (catalog) location.replace(catalog + (location.hash === "#games" ? "#games" : ""));
  else if (cabinet.open && activeGame !== "scores") closeGame();
}
window.addEventListener("hashchange", followHash);
followHash();

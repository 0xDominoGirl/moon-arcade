"use strict";

function createLeaderboard({ names, routes, getPreference, setPreference, useGameTiles = false }) {
  const api = "https://moon-arcade-scores.ahegaoworlddominatio.chatgpt.site/api/scores";
  const games = Object.keys(routes);
  const dialog = document.createElement("dialog");
  dialog.className = "moon-ranks";
  dialog.setAttribute("aria-labelledby", "rank-title");
  document.body.append(dialog);
  const find = (selector) => dialog.querySelector(selector);
  let profile = getPreference("player");
  let selected = games[0],
    request;
  const rankButton = document.querySelector("#leaderboard");
  const points = (n) => n.toLocaleString("en-US");
  function result(game, score) {
    if (score == null) return "You stumped me";
    if (game === "oracle") return points(score) + (score === 1 ? " question" : " questions");
    if (game === "match") return points(score) + " moves";
    if (game === "sprint") return score + " / 6 correct";
    if (game === "pizza") return "$" + score.toLocaleString("en-US", { maximumFractionDigits: 5 });
    return points(score) + " pts";
  }
  function reveal() {
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  const closeButton = '<button type="button" class="rank-close quiet" aria-label="Close">×</button>';
  const taken = "That player name is already taken. Try another name.";
  const validName = name => /^[\p{L}\p{M}\p{N}._ -]{1,18}$/u.test(name) && /[\p{L}\p{N}]/u.test(name);
  const post = (data, timeout = 10000) => fetch(api, {
    method: "POST", body: JSON.stringify(data), keepalive: !data.checkOnly,
    signal: AbortSignal.timeout(timeout),
  });
  async function saveScore(player, game, score) {
    try {
      const response = await post({ id: player.id, name: player.name, game, score });
      if (response.status === 409) return "taken";
      if (response.ok && (await response.json()).ok) return "saved";
    } catch { /* Keep the same ID for retry if the acknowledgment was lost. */ }
    return "failed";
  }
  function nicknamePrompt(game, score, conflict = "") {
    dialog.innerHTML =
      closeButton +
      `
      <form class="rank-form">
        <div class="rank-kicker"></div>
        <strong class="rank-score"></strong>
        <h2 id="rank-title">Add your name to the leaderboard</h2>
        <input required maxlength="18" autocomplete="nickname" enterkeyhint="done" autocapitalize="off" spellcheck="false" aria-label="Arcade nickname" placeholder="Nickname" aria-describedby="rank-info rank-error" autofocus>
        <p class="rank-error" id="rank-error" role="alert" hidden></p>
        <p id="rank-info">Your nickname and scores will be public.</p>
        <button type="submit" class="primary"></button>
        <div class="rank-links"><button type="button" class="quiet rank-skip">Skip for now</button>
        <button type="button" class="quiet rank-open">Leaderboard</button></div>
      </form>`;
    find(".rank-kicker").textContent = names[game];
    find(".rank-score").textContent = result(game, score);
    if (score == null) {
      find("#rank-title").textContent = "Choose your arcade name";
      find("#rank-info").textContent = "No ranked score this round. Your nickname and future scores will be public.";
    }
    const form = find("form"), input = find("input"), error = find(".rank-error");
    const button = find("[type=submit]");
    const caption = score == null ? "Save name" : "Save name & score";
    button.textContent = caption;
    const value = () => input.value.normalize("NFKC").trim().replace(/ +/g, " ");
    function showError(message) {
      error.textContent = message;
      error.hidden = !message;
      input.setAttribute("aria-invalid", String(!!message));
    }
    let timer, revision = 0;
    input.oninput = () => {
      clearTimeout(timer);
      const current = ++revision;
      const name = value();
      showError("");
      if (!validName(name) || getPreference("pendingPlayer")?.name === name) return;
      timer = setTimeout(async () => {
        if (!dialog.open || !form.isConnected) return;
        try {
          const response = await post({ name, checkOnly: true }, 4000);
          const data = await response.json();
          if (current === revision && data.available === false) showError(taken);
        } catch { /* The database checks again when the player submits. */ }
      }, 400);
    };
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      clearTimeout(timer);
      revision++;
      const name = value();
      if (!validName(name)) {
        showError("Use a letter or number. Spaces, dots, underscores and hyphens are OK.");
        input.focus();
        return;
      }
      const retry = getPreference("pendingPlayer");
      const id = retry?.name === name ? retry.id : crypto.randomUUID().replaceAll("-", "");
      const player = { id, name };
      setPreference("pendingPlayer", player);
      showError("");
      input.readOnly = true;
      for (const control of dialog.querySelectorAll("button")) control.disabled = true;
      button.textContent = "Saving…";
      const status = await saveScore(player, game, score);
      if (status !== "failed") setPreference("pendingPlayer", null);
      if (status === "saved") {
        profile = player;
        setPreference("player", profile);
        if (form.isConnected) dialog.close();
        return;
      }
      if (!form.isConnected) return;
      input.readOnly = false;
      for (const control of dialog.querySelectorAll("button")) control.disabled = false;
      button.textContent = caption;
      showError(status === "taken" ? taken : "Couldn’t save your name. Please try again.");
      input.focus();
      if (status === "taken") input.select();
    };
    find(".rank-open").onclick = () => open(game, { game, score, draft: input.value });
    reveal();
    if (conflict) {
      input.value = conflict;
      showError(taken);
      input.select();
    }
    input.focus({ preventScroll: true });
  }
  const pending = new Map();
  function submit(game, score) {
    const player = profile;
    const promise = saveScore(player, game, score);
    pending.set(game, promise);
    promise.then(status => {
      if (pending.get(game) !== promise || profile !== player) return;
      pending.delete(game);
      const notice = document.querySelector("#rank-retry");
      notice.hidden = true;
      if (status === "taken") {
        profile = null;
        setPreference("player", null);
        if (document.querySelector("#cabinet").open && selected === game) nicknamePrompt(game, score, player.name);
      } else if (status === "failed") {
        notice.hidden = false;
        notice.textContent = "Score offline · Retry";
        notice.onclick = () => {
          notice.hidden = true;
          submit(game, score);
        };
      }
    });
  }
  function finished(game, score) {
    if (!document.querySelector("#cabinet").open) return;
    selected = game;
    profile = getPreference("player") || profile;
    if (profile?.name && /^[a-f0-9]{32}$/.test(profile.id)) submit(game, score);
    else nicknamePrompt(game, score);
  }
  async function load() {
    request?.abort();
    const current = (request = new AbortController());
    const list = find("ol"),
      message = find(".rank-message");
    const results = find(".rank-results");
    const game = selected;
    list.replaceChildren();
    if (results) {
      results.scrollTop = 0;
      results.hidden = true;
    }
    find(".rank-reload").hidden = true;
    find(".rank-sort").textContent =
      {
        oracle: "Fewest questions for a correct guess",
        match: "Fewest moves",
        pizza: "Highest balance in 2042",
        sprint: "Most correct answers",
      }[game] || "Highest score";
    message.textContent = "Loading scores…";
    try {
      await pending.get(game);
      const response = await fetch(api + "?game=" + game, {
        signal: AbortSignal.any([current.signal, AbortSignal.timeout(10000)]),
      });
      if (!response.ok) throw new Error();
      const { rows } = await response.json();
      if (current.signal.aborted) return;
      message.textContent = rows.length ? "" : "No scores yet. Be the first to play!";
      const entries = document.createDocumentFragment();
      let rank = 0;
      rows.forEach(({ name, score }, i) => {
        if (!i || score !== rows[i - 1].score) rank = i + 1;
        const row = document.createElement("li");
        for (const label of [rank, name, result(game, score)]) {
          const cell = document.createElement("span");
          cell.textContent = label;
          row.append(cell);
        }
        entries.append(row);
      });
      list.append(entries);
      if (results) results.hidden = !rows.length;
    } catch {
      if (current.signal.aborted) return;
      message.textContent = "Couldn’t load the leaderboard.";
      find(".rank-reload").hidden = false;
    }
  }
  function selectGame(game) {
    selected = game;
    load();
  }
  function mountGamePicker() {
    const picker = find(".rank-picker");
    if (!useGameTiles) {
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Game");
      for (const id of games) select.add(new Option(names[id], id));
      select.value = selected;
      select.onchange = () => selectGame(select.value);
      picker.append(select);
      return select;
    }

    const group = document.createElement("fieldset");
    group.className = "rank-games";
    const legend = document.createElement("legend");
    legend.textContent = "Game";
    const options = document.createElement("div");
    options.className = "rank-game-options";
    for (const id of games) {
      const label = document.createElement("label");
      label.className = "rank-game-option";
      label.dataset.game = id;
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "leaderboard-game";
      input.value = id;
      input.checked = id === selected;
      const text = document.createElement("span");
      text.textContent = names[id];
      label.append(input, text);
      options.append(label);
    }
    group.append(legend, options);
    group.onchange = (event) => selectGame(event.target.value);
    picker.append(group);
    return options.querySelector("input:checked");
  }
  function open(game = selected, back = null) {
    selected = game;
    dialog.innerHTML =
      closeButton +
      `
      <section class="rank-board">
        <div class="rank-kicker">Moon Arcade</div>
        <h2 id="rank-title">Leaderboard</h2>
        <div class="rank-picker"></div>
        <p class="rank-sort"></p>
        ${useGameTiles ? `
          <div class="rank-results" role="region" aria-label="Rankings" tabindex="0" hidden>
            <div class="rank-columns" aria-hidden="true"><span>Rank</span><span>Player</span><span>Score</span></div>
            <ol></ol>
          </div>` : "<ol></ol>"}
        <p class="rank-message" role="status"></p>
        <button class="rank-reload secondary" hidden>Try again</button>
        <div class="rank-links"><button type="button" class="rank-back quiet">Back</button></div>
      </section>`;
    const picker = mountGamePicker();
    find(".rank-reload").onclick = load;
    find(".rank-back").onclick = () => {
      if (!back) return dialog.close();
      request?.abort();
      nicknamePrompt(back.game, back.score);
      find("input").value = back.draft;
    };
    if (profile?.name) {
      const change = document.createElement("button");
      change.className = "quiet";
      change.textContent = "Switch player · " + profile.name;
      change.onclick = () => {
        profile = null;
        setPreference("player", null);
        document.querySelector("#rank-retry").hidden = true;
        dialog.close();
      };
      find(".rank-links").append(change);
    }
    reveal();
    picker?.focus({ preventScroll: true });
    load();
  }
  dialog.addEventListener("keydown", (e) => e.stopPropagation());
  dialog.addEventListener("click", (e) => {
    if (e.target.closest(".rank-close,.rank-skip")) dialog.close();
  });
  dialog.addEventListener("close", () => {
    request?.abort();
    if (location.hash === "#leaderboard") history.replaceState(null, "", "#games");
  });
  rankButton.onclick = () => open();
  const retry = document.createElement("button");
  retry.id = "rank-retry";
  retry.hidden = true;
  document.querySelector("#cabinet").append(retry);
  function dismiss() {
    if (dialog.open) dialog.close();
  }
  return { finished, open, dismiss };
}

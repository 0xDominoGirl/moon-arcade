"use strict";

function createLeaderboard({ names, routes, getPreference, setPreference }) {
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
  function nicknamePrompt(game, score) {
    dialog.innerHTML =
      closeButton +
      `
      <form class="rank-form">
        <div class="rank-kicker"></div>
        <strong class="rank-score"></strong>
        <h2 id="rank-title">Add your name to the leaderboard</h2>
        <input required maxlength="18" autocomplete="nickname" enterkeyhint="done" autocapitalize="off" spellcheck="false" aria-label="Arcade nickname" placeholder="Nickname" aria-describedby="rank-info" autofocus>
        <p id="rank-info">Your nickname, this score and future scores will be public. We’ll remember you in this browser.</p>
        <p class="rank-error" role="alert" hidden></p>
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
    find("[type=submit]").textContent = score == null ? "Save name" : "Submit score";
    const input = find("input");
    find("form").onsubmit = (event) => {
      event.preventDefault();
      const name = input.value.trim().normalize("NFC").replace(/ +/g, " ");
      if (!/^[\p{L}\p{M}\p{N}._ -]{1,18}$/u.test(name) || !/[\p{L}\p{N}]/u.test(name)) {
        const error = find(".rank-error");
        error.textContent = "Use a letter or number. Spaces, dots, underscores and hyphens are OK.";
        error.hidden = false;
        input.focus();
        return;
      }
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join(
        "",
      );
      profile = { id, name };
      setPreference("player", profile);
      dialog.close();
      if (score != null) submit(game, score);
    };
    find(".rank-open").onclick = () => open(game, { game, score, draft: input.value });
    reveal();
    input.focus({ preventScroll: true });
  }
  const pending = new Map();
  function submit(game, score) {
    const player = profile;
    const promise = fetch(api, {
      method: "POST",
      body: JSON.stringify({ ...player, game, score }),
      keepalive: true,
      signal: AbortSignal.timeout(10000),
    })
      .then((r) => {
        if (!r.ok) throw new Error();
        return true;
      })
      .catch(() => false);
    pending.set(game, promise);
    promise.then((ok) => {
      if (pending.get(game) !== promise || profile !== player) return;
      if (ok) {
        document.querySelector("#rank-retry").hidden = true;
        pending.delete(game);
      } else {
        const notice = document.querySelector("#rank-retry");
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
    if (profile?.name) {
      if (score != null) submit(game, score);
    } else nicknamePrompt(game, score);
  }
  async function load() {
    request?.abort();
    const current = (request = new AbortController());
    const list = find("ol"),
      message = find(".rank-message");
    const game = selected;
    list.replaceChildren();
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
      let rank = 0;
      rows.forEach(({ name, score }, i) => {
        if (!i || score !== rows[i - 1].score) rank = i + 1;
        const row = document.createElement("li");
        for (const label of [rank, name, result(game, score)]) {
          const cell = document.createElement("span");
          cell.textContent = label;
          row.append(cell);
        }
        list.append(row);
      });
    } catch {
      if (current.signal.aborted) return;
      message.textContent = "Couldn’t load the leaderboard.";
      find(".rank-reload").hidden = false;
    }
  }
  function open(game = selected, back = null) {
    selected = game;
    dialog.innerHTML =
      closeButton +
      `
      <section class="rank-board">
        <div class="rank-kicker">Moon Arcade</div>
        <h2 id="rank-title">Leaderboard</h2>
        <select aria-label="Game"></select>
        <p class="rank-sort"></p>
        <ol></ol><p class="rank-message" role="status"></p>
        <button class="rank-reload secondary" hidden>Try again</button>
        <div class="rank-links"><button type="button" class="rank-back quiet">Back</button></div>
      </section>`;
    const select = find("select");
    for (const id of games) select.add(new Option(names[id], id));
    select.value = selected;
    select.onchange = () => {
      selected = select.value;
      load();
    };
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
    select.focus({ preventScroll: true });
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

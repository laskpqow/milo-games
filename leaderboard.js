(() => {
  const SUPABASE_URL = "https://axmedvzisflyarpguldg.supabase.co";
  const SUPABASE_KEY = "sb_publishable_4agQkER3eg7tncHF3J1TSQ_hnxQxnNY";

  const style = document.createElement("style");
  style.textContent = `
    [hidden] { display: none !important; }
    .milo-back {
      position: fixed; z-index: 10001; left: 14px; top: 14px;
      display: grid; width: 46px; height: 46px; place-items: center;
      border: 2px solid #211512; border-radius: 50%;
      background: #ffdc27; color: #211512;
      box-shadow: 3px 3px 0 #211512; text-decoration: none;
      font-size: 26px; font-weight: 900; line-height: 1;
    }
    .milo-back:hover { transform: translateY(-1px); }
    .milo-leaderboard {
      position: fixed; z-index: 10000; inset: 0;
      display: none; place-items: center;
      padding: 18px; overflow-y: auto;
      background: rgb(8 13 27 / 94%);
      color: #f4f7fb; font-family: Arial, sans-serif;
    }
    .milo-leaderboard.is-open { display: grid; }
    .milo-leaderboard-card {
      width: min(520px, 100%); max-height: calc(100vh - 36px);
      overflow-y: auto; padding: 22px;
      border: 2px solid #79d6b1; border-radius: 16px;
      background: #1b293b; text-align: center;
      box-shadow: 0 18px 60px rgb(0 0 0 / 45%);
    }
    .milo-leaderboard-card h2 { margin: 0 0 6px; color: #79d6b1; }
    .milo-leaderboard-card p { margin: 8px 0 14px; color: #b9c5d4; }
    .milo-leaderboard-status { color: #ff9aa5 !important; }
    .milo-name-row { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 16px 0; color: #b9c5d4; }
    .milo-name-row strong { color: #fff; }
    .milo-action {
      border: 0; border-radius: 9px; background: #79d6b1;
      color: #10251f; padding: 12px 16px; font-size: 16px;
      font-weight: 800; cursor: pointer;
    }
    .milo-name-row .milo-action { align-self: end; min-height: 46px; }
    .milo-board { display: grid; gap: 5px; margin-top: 12px; }
    .milo-row {
      display: grid; grid-template-columns: 38px 1fr auto;
      align-items: center; min-height: 42px;
      border-radius: 8px; background: #111d2c;
      padding: 6px 10px; text-align: left;
    }
    .milo-row.is-empty { color: #8292a5; }
    .milo-place { color: #79d6b1; font-weight: 900; }
    .milo-player { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .milo-score { font-weight: 900; }
    .milo-result-score { margin: 10px 0; color: #ffdc27; font-size: 38px; font-weight: 900; }
    .milo-end-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    .milo-secondary { background: #34475e; color: white; }
  `;
  document.head.appendChild(style);

  const back = document.createElement("a");
  back.className = "milo-back";
  back.href = "../index.html";
  back.setAttribute("aria-label", "Zurück zur Milo-Games-Startseite");
  back.textContent = "←";
  document.body.appendChild(back);

  const overlay = document.createElement("div");
  overlay.className = "milo-leaderboard";
  overlay.innerHTML = `
    <div class="milo-leaderboard-card">
      <h2 id="miloLeaderboardTitle"></h2>
      <p id="miloLeaderboardIntro">Die zehn besten Spieler</p>
      <p class="milo-leaderboard-status" id="miloLeaderboardStatus" role="status" hidden></p>
      <div class="milo-name-row" id="miloNameRow">
        <span>Du spielst als <strong id="miloPlayerName"></strong></span>
        <button class="milo-action" id="miloStartButton" type="button">Spielen</button>
      </div>
      <div class="milo-result-score" id="miloResultScore" hidden></div>
      <div class="milo-board" id="miloBoard" aria-label="Die zehn besten Spieler"></div>
      <div class="milo-end-actions" id="miloEndActions" hidden>
        <button class="milo-action" id="miloAgainButton" type="button">Nochmal spielen</button>
        <button class="milo-action milo-secondary" id="miloHomeButton" type="button">Zur Startseite</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const title = overlay.querySelector("#miloLeaderboardTitle");
  const intro = overlay.querySelector("#miloLeaderboardIntro");
  const status = overlay.querySelector("#miloLeaderboardStatus");
  const nameRow = overlay.querySelector("#miloNameRow");
  const playerNameLabel = overlay.querySelector("#miloPlayerName");
  const board = overlay.querySelector("#miloBoard");
  const resultScore = overlay.querySelector("#miloResultScore");
  const endActions = overlay.querySelector("#miloEndActions");

  function cleanName(value) {
    return String(value || "")
      .replace(/[^\p{L}\p{N} ._-]/gu, "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 24);
  }

  function getName() {
    return cleanName(localStorage.getItem("milo-player-name"));
  }

  function normalizeName(value) {
    return cleanName(value).toLocaleLowerCase("de");
  }

  function renderRows(rows) {
    board.replaceChildren();
    for (let place = 1; place <= 10; place++) {
      const item = rows[place - 1];
      const row = document.createElement("div");
      row.className = "milo-row" + (item ? "" : " is-empty");
      row.innerHTML =
        `<span class="milo-place">${place}</span>` +
        `<span class="milo-player">${item ? escapeHtml(item.player_name) : "Unbekannt"}</span>` +
        `<span class="milo-score">${item ? formatScore(item.score) : "–"}</span>`;
      board.appendChild(row);
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function formatScore(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number.toLocaleString("de-DE") : "0";
  }

  async function fetchLeaderboard(game) {
    try {
      const query = new URLSearchParams({
        select: "player_name,score,created_at",
        game: `eq.${game}`,
        order: "score.desc,created_at.asc",
        limit: "1000"
      });
      const response = await fetch(`${SUPABASE_URL}/rest/v1/game_scores?${query}`, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      });
      if (!response.ok) throw new Error("Leaderboard konnte nicht geladen werden");
      const bestByPlayer = new Map();
      for (const entry of await response.json()) {
        const key = normalizeName(entry.player_name);
        if (key === "milo") continue;
        const previous = bestByPlayer.get(key);
        if (!previous || Number(entry.score) > Number(previous.score)) {
          bestByPlayer.set(key, entry);
        }
      }
      const bestScores = [...bestByPlayer.values()]
        .sort((a, b) => Number(b.score) - Number(a.score) ||
          String(a.created_at).localeCompare(String(b.created_at)))
        .slice(0, 10);
      renderRows(bestScores);
      status.hidden = true;
      return true;
    } catch {
      renderRows([]);
      status.textContent = "Die Bestenliste ist gerade nicht erreichbar.";
      status.hidden = false;
      return false;
    }
  }

  async function submitScore(game, score) {
    const playerName = getName();
    if (!playerName) return false;
    const numericScore = Math.max(0, Math.floor(Number(score) || 0));
    if (game !== "ping-pong") {
      const query = new URLSearchParams({
        select: "player_name,score",
        game: `eq.${game}`,
        player_name: `eq.${playerName}`,
        order: "score.desc",
        limit: "1"
      });
      const existingResponse = await fetch(`${SUPABASE_URL}/rest/v1/game_scores?${query}`, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      });
      if (!existingResponse.ok) {
        throw new Error(`Persönlicher Rekord konnte nicht geprüft werden (HTTP ${existingResponse.status})`);
      }
      const existingScores = await existingResponse.json();
      const personalBest = existingScores.length
        ? Number(existingScores[0].score) || 0
        : -1;
      if (numericScore <= personalBest) return true;
    }

    const response = await fetch(`${SUPABASE_URL}/rest/v1/game_scores`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        game,
        player_name: playerName,
        score: numericScore
      })
    });
    if (!response.ok) {
      const details = await response.text();
      throw new Error(`HTTP ${response.status}${details ? `: ${details}` : ""}`);
    }
    return true;
  }

  window.MiloLeaderboard = {
    init(config) {
      const game = config.game;
      const restart = typeof config.restart === "function" ? config.restart : null;
      let roundSubmitted = false;
      title.textContent = config.title || "Bestenliste";
      playerNameLabel.textContent = getName() || "Kein Name";

      function showStartScreen() {
        title.textContent = config.title || "Bestenliste";
        intro.textContent = "Die zehn besten Spieler";
        nameRow.hidden = false;
        resultScore.hidden = true;
        endActions.hidden = true;
        playerNameLabel.textContent = getName() || "Kein Name";
        overlay.querySelector("#miloStartButton").textContent = getName() ? "Spielen" : "Namen eingeben";
        fetchLeaderboard(game);
        overlay.classList.add("is-open");
      }

      back.addEventListener("click", event => {
        event.preventDefault();
        showStartScreen();
      });

      overlay.querySelector("#miloStartButton").addEventListener("click", start);
      overlay.querySelector("#miloAgainButton").addEventListener("click", () => {
        overlay.classList.remove("is-open");
        roundSubmitted = false;
        if (restart) restart();
      });
      overlay.querySelector("#miloHomeButton").addEventListener("click", () => {
        window.location.href = "../index.html";
      });

      async function start() {
        const playerName = getName();
        if (!playerName) {
          window.location.href = "../index.html";
          return;
        }
        overlay.classList.remove("is-open");
        if (typeof config.start === "function") config.start();
      }

      async function finish(score) {
        if (roundSubmitted) return;
        roundSubmitted = true;
        const numericScore = Math.max(0, Math.floor(Number(score) || 0));
        title.textContent = "Dein Ergebnis";
        intro.textContent = "Die zehn besten Spieler";
        nameRow.hidden = true;
        resultScore.hidden = false;
        resultScore.textContent = `${formatScore(numericScore)} Punkte`;
        endActions.hidden = false;
        let scoreSaved = false;
        let saveError;
        try {
          scoreSaved = await submitScore(game, numericScore);
        } catch (error) {
          saveError = error;
          console.error("Ergebnis konnte nicht gespeichert werden:", error);
        }
        await fetchLeaderboard(game);
        if (!scoreSaved) {
          status.textContent = saveError
            ? `Dein Ergebnis konnte nicht gespeichert werden (${saveError.message}).`
            : "Dein Ergebnis konnte nicht gespeichert werden.";
          status.hidden = false;
        }
        overlay.classList.add("is-open");
      }

      window.MiloLeaderboard.finish = finish;
      window.MiloLeaderboard.resetRound = () => { roundSubmitted = false; };
      intro.textContent = getName()
        ? `Die zehn besten Spieler · Du spielst als ${getName()}`
        : "Bitte zuerst auf der Startseite deinen Namen eingeben.";
      fetchLeaderboard(game).then(() => overlay.classList.add("is-open"));
    }
  };
})();

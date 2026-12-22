import {
  getMatches, saveMatch, deleteMatch,
  getPlayers, savePlayersBulk,
  getContests, saveContest, deleteContest
} from "./store.js";

const icon = (name) => {
  const paths = {
    back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    match: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    money: '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ""}</svg>`;
};

export function renderAdmin(container, { user, onBack, onLogout }) {
  const matches = getMatches();
  const liveCount = matches.filter((m) => m.status === "live").length;
  const upcoming = matches.filter((m) => m.status === "upcoming").length;

  container.innerHTML = `
    <div class="admin-shell">
      <header class="admin-header">
        <button class="admin-back" id="admin-back" type="button">${icon("back")} Back</button>
        <div class="admin-title">
          <span class="admin-badge">ADMIN</span>
          <b>Control Panel</b>
        </div>
        <button class="admin-out" id="admin-logout" type="button">${icon("logout")}</button>
      </header>

      <div class="admin-stats">
        <div class="a-stat"><span class="a-num">${upcoming}</span><span class="a-label">Upcoming</span></div>
        <div class="a-stat"><span class="a-num">${liveCount}</span><span class="a-label">Live</span></div>
        <div class="a-stat"><span class="a-num">${getContests().length}</span><span class="a-label">Contests</span></div>
        <div class="a-stat"><span class="a-num">${getPlayers().length}</span><span class="a-label">Players</span></div>
      </div>

      <div class="admin-grid">
        <button class="admin-tile active" data-panel="matches" type="button">
          ${icon("match")}<b>Matches</b><small>Add / edit fixtures</small>
        </button>
        <button class="admin-tile" data-panel="players" type="button">
          ${icon("users")}<b>Players</b><small>Lineups per match</small>
        </button>
        <button class="admin-tile" data-panel="contests" type="button">
          ${icon("money")}<b>Contests</b><small>Prize pools & entry</small>
        </button>
      </div>

      <section class="admin-panel" id="panel-matches">
        <div class="panel-head">
          <h3>All Matches</h3>
          <button class="btn-add" type="button" id="btn-add-match">${icon("plus")} Add Match</button>
        </div>
        <div class="admin-match-list" id="match-list-admin"></div>
      </section>

      <section class="admin-panel" id="panel-players" hidden>
        <div class="panel-head"><h3>Players / Lineup</h3></div>
        <div class="admin-form">
          <label>Select Match</label>
          <select id="player-match-select"></select>
          <div id="player-editor"></div>
        </div>
      </section>

      <section class="admin-panel" id="panel-contests" hidden>
        <div class="panel-head">
          <h3>Contests</h3>
          <button class="btn-add" type="button" id="btn-add-contest">${icon("plus")} Add Contest</button>
        </div>
        <div id="contest-list-admin"></div>
      </section>
    </div>
  `;

  const matchListEl = container.querySelector("#match-list-admin");
  const playerSelect = container.querySelector("#player-match-select");
  const playerEditor = container.querySelector("#player-editor");
  const contestListEl = container.querySelector("#contest-list-admin");

  function refreshMatches() {
    const list = getMatches();
    matchListEl.innerHTML = list.length
      ? list.map((m) => `
        <div class="admin-match-row" data-id="${m.id}">
          <div class="am-main">
            <b>${m.teamA?.code || "?"} vs ${m.teamB?.code || "?"}</b>
            <small>${m.series || ""}</small>
          </div>
          <div class="am-meta">
            <span class="am-time">${m.status}</span>
            <span class="am-prize">${m.startTime || ""}</span>
          </div>
          <div class="am-actions">
            <button type="button" class="am-edit" data-id="${m.id}">Edit</button>
            <button type="button" class="am-del" data-id="${m.id}">${icon("trash")}</button>
          </div>
        </div>`).join("")
      : `<p class="empty-matches">No matches. Click Add Match.</p>`;

    matchListEl.querySelectorAll(".am-del").forEach((btn) => {
      btn.onclick = () => {
        if (confirm("Delete this match + its players & contests?")) {
          deleteMatch(btn.dataset.id);
          refreshAll();
        }
      };
    });
    matchListEl.querySelectorAll(".am-edit").forEach((btn) => {
      btn.onclick = () => openMatchForm(getMatches().find((m) => m.id === btn.dataset.id));
    });

    // player select
    playerSelect.innerHTML = `<option value="">Select match…</option>` +
      list.map((m) => `<option value="${m.id}">${m.teamA?.code} vs ${m.teamB?.code} — ${m.series}</option>`).join("");
  }

  function refreshContests() {
    const list = getContests();
    const matches = getMatches();
    contestListEl.innerHTML = list.length
      ? list.map((c) => {
          const m = matches.find((x) => x.id === c.matchId);
          return `
          <div class="admin-match-row">
            <div class="am-main">
              <b>${c.name}</b>
              <small>${m ? m.teamA?.code + " vs " + m.teamB?.code : c.matchId} · ₹${c.entryFee} · ${c.filled}/${c.spots}</small>
            </div>
            <div class="am-meta"><span class="am-prize">₹${(c.prizePool || 0).toLocaleString("en-IN")}</span></div>
            <div class="am-actions">
              <button type="button" class="am-del c-del" data-id="${c.id}">${icon("trash")}</button>
            </div>
          </div>`;
        }).join("")
      : `<p class="empty-matches">No contests yet.</p>`;

    contestListEl.querySelectorAll(".c-del").forEach((btn) => {
      btn.onclick = () => {
        if (confirm("Delete contest?")) {
          deleteContest(btn.dataset.id);
          refreshContests();
        }
      };
    });
  }

  function openMatchForm(existing = null) {
    const series = prompt("Series name", existing?.series || "Sri Lanka tour of India 2026 • 1st T20I");
    if (series === null) return;
    const teamAcode = prompt("Team A code (e.g. IND)", existing?.teamA?.code || "IND");
    if (teamAcode === null) return;
    const teamAname = prompt("Team A name", existing?.teamA?.name || "India");
    const teamBcode = prompt("Team B code (e.g. SL)", existing?.teamB?.code || "SL");
    if (teamBcode === null) return;
    const teamBname = prompt("Team B name", existing?.teamB?.name || "Sri Lanka");
    const startTime = prompt("Start time (e.g. 07:00 PM)", existing?.startTime || "07:00 PM");
    const status = prompt("Status: upcoming / live / completed", existing?.status || "upcoming");

    saveMatch({
      id: existing?.id,
      series,
      teamA: { code: teamAcode, name: teamAname, flag: existing?.teamA?.flag || "🏏" },
      teamB: { code: teamBcode, name: teamBname, flag: existing?.teamB?.flag || "🏏" },
      startTime,
      status: status || "upcoming",
      venue: existing?.venue || ""
    });
    refreshAll();
  }

  function openContestForm() {
    const matches = getMatches();
    if (!matches.length) return alert("Pehle match add karo");
    const matchOpts = matches.map((m, i) => `${i + 1}. ${m.teamA?.code} vs ${m.teamB?.code}`).join("\n");
    const idx = parseInt(prompt(`Match number:\n${matchOpts}`, "1"), 10) - 1;
    if (isNaN(idx) || !matches[idx]) return;
    const name = prompt("Contest name", "Mega Contest");
    if (!name) return;
    const entryFee = parseFloat(prompt("Entry fee (₹)", "49")) || 49;
    const spots = parseInt(prompt("Total spots", "10000"), 10) || 10000;
    const prizePool = parseFloat(prompt("Prize pool (₹)", "400000")) || 400000;
    const firstPrize = parseFloat(prompt("First prize (₹)", "100000")) || 100000;

    saveContest({
      matchId: matches[idx].id,
      name,
      entryFee,
      spots,
      filled: 0,
      prizePool,
      firstPrize,
      type: spots <= 2 ? "h2h" : spots <= 50 ? "small" : "mega"
    });
    refreshContests();
  }

  function renderPlayerEditor(matchId) {
    if (!matchId) {
      playerEditor.innerHTML = `<p class="admin-hint">Match select karo</p>`;
      return;
    }
    const players = getPlayers(matchId);
    const match = getMatches().find((m) => m.id === matchId);

    playerEditor.innerHTML = `
      <p class="admin-hint">${match?.teamA?.code} vs ${match?.teamB?.code} — ${players.length} players</p>
      <div class="player-admin-list">
        ${players.map((p) => `
          <div class="player-admin-row">
            <span><b>${p.name}</b> <small>${p.role} · ${p.team} · ${p.credits}cr</small></span>
          </div>`).join("") || "<p>No players</p>"}
      </div>
      <button class="btn-add" type="button" id="btn-add-player" style="margin-top:12px">${icon("plus")} Add Player</button>
      <button class="btn-add" type="button" id="btn-seed-xi" style="margin-top:8px;background:#333">Quick seed sample XI</button>
    `;

    playerEditor.querySelector("#btn-add-player")?.addEventListener("click", () => {
      const name = prompt("Player name");
      if (!name) return;
      const role = prompt("Role: WK / BAT / AR / BOWL", "BAT") || "BAT";
      const team = prompt("Team code", match?.teamA?.code || "IND") || "IND";
      const credits = parseFloat(prompt("Credits (max 10)", "8.5")) || 8.5;
      const list = getPlayers(matchId);
      list.push({ name, role, team, credits, matchId, points: 0, stats: {} });
      savePlayersBulk(matchId, list);
      renderPlayerEditor(matchId);
    });

    playerEditor.querySelector("#btn-seed-xi")?.addEventListener("click", () => {
      if (!confirm("Sample 22 players add karein?")) return;
      const sample = [
        { name: "Rohit Sharma", role: "BAT", credits: 10, team: match.teamA.code },
        { name: "Virat Kohli", role: "BAT", credits: 10, team: match.teamA.code },
        { name: "Suryakumar Yadav", role: "BAT", credits: 9.5, team: match.teamA.code },
        { name: "Hardik Pandya", role: "AR", credits: 9, team: match.teamA.code },
        { name: "Rishabh Pant", role: "WK", credits: 9, team: match.teamA.code },
        { name: "Axar Patel", role: "AR", credits: 8.5, team: match.teamA.code },
        { name: "Jasprit Bumrah", role: "BOWL", credits: 9, team: match.teamA.code },
        { name: "Arshdeep Singh", role: "BOWL", credits: 8.5, team: match.teamA.code },
        { name: "Kuldeep Yadav", role: "BOWL", credits: 8.5, team: match.teamA.code },
        { name: "Mohammed Siraj", role: "BOWL", credits: 8, team: match.teamA.code },
        { name: "Yashasvi Jaiswal", role: "BAT", credits: 9, team: match.teamA.code },
        { name: "Player A", role: "BAT", credits: 8, team: match.teamB.code },
        { name: "Player B", role: "BAT", credits: 8.5, team: match.teamB.code },
        { name: "Player C", role: "WK", credits: 8.5, team: match.teamB.code },
        { name: "Player D", role: "AR", credits: 9, team: match.teamB.code },
        { name: "Player E", role: "AR", credits: 8, team: match.teamB.code },
        { name: "Player F", role: "BOWL", credits: 8.5, team: match.teamB.code },
        { name: "Player G", role: "BOWL", credits: 8, team: match.teamB.code },
        { name: "Player H", role: "BOWL", credits: 8, team: match.teamB.code },
        { name: "Player I", role: "BAT", credits: 8, team: match.teamB.code },
        { name: "Player J", role: "AR", credits: 8.5, team: match.teamB.code },
        { name: "Player K", role: "BAT", credits: 8, team: match.teamB.code }
      ];
      savePlayersBulk(matchId, sample.map((p) => ({ ...p, matchId, points: 0, stats: {} })));
      renderPlayerEditor(matchId);
    });
  }

  function refreshAll() {
    refreshMatches();
    refreshContests();
    renderPlayerEditor(playerSelect.value);
  }

  // panels
  container.querySelectorAll(".admin-tile").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".admin-tile").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      container.querySelector("#panel-matches").hidden = btn.dataset.panel !== "matches";
      container.querySelector("#panel-players").hidden = btn.dataset.panel !== "players";
      container.querySelector("#panel-contests").hidden = btn.dataset.panel !== "contests";
    });
  });

  container.querySelector("#btn-add-match")?.addEventListener("click", () => openMatchForm());
  container.querySelector("#btn-add-contest")?.addEventListener("click", openContestForm);
  playerSelect?.addEventListener("change", () => renderPlayerEditor(playerSelect.value));

  container.querySelector("#admin-back")?.addEventListener("click", () => onBack?.());
  container.querySelector("#admin-logout")?.addEventListener("click", () => onLogout?.());

  refreshAll();
}

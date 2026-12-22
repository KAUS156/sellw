import { sports, promoCards } from "./data.js";
import {
  seedIfEmpty, getMatches, getContests, getPlayers, getWallet,
  joinContest, saveTeam, getTeams
} from "./store.js";

const icon = (name) => {
  const paths = {
    home: '<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    wallet: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
    account: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    admin: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/>',
    fire: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ""}</svg>`;
};

function matchCard(m) {
  const isLive = m.status === "live";
  return `
    <article class="match-card ${isLive ? "live" : ""}" data-id="${m.id}">
      <div class="match-series">
        <span>${m.series || ""}</span>
        ${isLive ? `<span class="live-badge">LIVE</span>` : ""}
      </div>
      <div class="match-body">
        <div class="team team-a">
          <span class="flag">${m.teamA?.flag || "🏏"}</span>
          <div><b>${m.teamA?.code || "?"}</b><small>${m.teamA?.name || ""}</small></div>
        </div>
        <div class="match-meta">
          <span class="timer">${isLive ? "LIVE" : (m.timeLeft || m.status || "")}</span>
          <span class="start">${m.startTime || ""}</span>
        </div>
        <div class="team team-b">
          <div><b>${m.teamB?.code || "?"}</b><small>${m.teamB?.name || ""}</small></div>
          <span class="flag">${m.teamB?.flag || "🏏"}</span>
        </div>
      </div>
      <div class="match-footer">
        <span class="prize">${icon("fire")} Join Contest</span>
        <button class="btn-join-match" data-id="${m.id}" type="button">Join</button>
      </div>
    </article>`;
}

/** HOME */
export function renderUserHome(container, { user, onProfile, onOpenMatch }) {
  seedIfEmpty();
  const matches = getMatches().filter((m) => m.status === "upcoming" || m.status === "live");
  const phone = user?.phoneNumber || "";
  const wallet = getWallet(phone);

  container.innerHTML = `
    <div class="app-shell">
      <header class="app-header">
        <button class="hdr-btn" id="btn-profile" type="button">${icon("account")}</button>
        <div class="hdr-logo">
          <span class="logo-mark">C11</span>
          <span class="logo-text">CRICKET<span>11</span></span>
        </div>
        <div class="hdr-actions">
          <button class="hdr-btn wallet-pill" type="button" id="btn-wallet">
            ${icon("wallet")} ₹${wallet.balance}
          </button>
        </div>
      </header>

      <nav class="sports-tabs">
        ${sports.map((s) => `
          <button class="sport-tab ${s.active ? "active" : ""}" type="button">${s.label}</button>
        `).join("")}
      </nav>

      <div class="promo-row">
        ${promoCards.map((p) => `
          <div class="promo-card" style="--promo:${p.color}"><b>${p.title}</b><span>${p.sub}</span></div>
        `).join("")}
      </div>

      <div class="section-head">
        <h2>Upcoming Matches</h2>
        <div class="section-actions"><span class="badge-off">Demo ₹${wallet.balance}</span></div>
      </div>

      <div class="match-list" id="match-list">
        ${matches.length ? matches.map(matchCard).join("") : `<p class="empty-matches">No matches. Admin se add karo.</p>`}
      </div>

      <nav class="bottom-nav">
        <button class="nav-item active" type="button">${icon("home")}<span>Home</span></button>
        <button class="nav-item" type="button">${icon("trophy")}<span>My Matches</span></button>
        <button class="nav-item" type="button">${icon("fire")}<span>Live</span></button>
        <button class="nav-item" id="nav-profile" type="button">${icon("account")}<span>Profile</span></button>
      </nav>
    </div>
  `;

  container.querySelector("#btn-profile")?.addEventListener("click", () => onProfile?.());
  container.querySelector("#nav-profile")?.addEventListener("click", () => onProfile?.());
  container.querySelectorAll(".btn-join-match, .match-card").forEach((el) => {
    el.addEventListener("click", (e) => {
      const id = el.dataset.id || el.closest(".match-card")?.dataset.id;
      if (id) onOpenMatch?.(id);
    });
  });
}

/** CONTESTS for a match */
export function renderContests(container, { matchId, user, onBack, onJoinContest }) {
  const match = getMatches().find((m) => m.id === matchId);
  const contests = getContests(matchId);
  const phone = user?.phoneNumber || "";
  const wallet = getWallet(phone);

  container.innerHTML = `
    <div class="app-shell">
      <header class="app-header">
        <button class="hdr-btn" id="btn-back" type="button">${icon("back")}</button>
        <div class="hdr-logo"><span class="logo-text">${match?.teamA?.code || ""} vs ${match?.teamB?.code || ""}</span></div>
        <div class="hdr-actions"><span class="wallet-pill">₹${wallet.balance}</span></div>
      </header>
      <div class="section-head" style="padding:12px 16px">
        <h2>Contests</h2>
        <small>${match?.series || ""}</small>
      </div>
      <div class="contest-list">
        ${contests.length ? contests.map((c) => `
          <div class="contest-card" data-id="${c.id}">
            <div class="cc-top">
              <b>${c.name}</b>
              <span class="cc-prize">₹${(c.prizePool || 0).toLocaleString("en-IN")}</span>
            </div>
            <div class="cc-mid">
              <span>1st: ₹${(c.firstPrize || 0).toLocaleString("en-IN")}</span>
              <span>${c.filled || 0}/${c.spots} spots</span>
            </div>
            <div class="cc-bar"><div class="cc-fill" style="width:${Math.min(100, ((c.filled || 0) / c.spots) * 100)}%"></div></div>
            <button class="btn-join-contest" data-id="${c.id}" type="button">
              Join ₹${c.entryFee}
            </button>
          </div>
        `).join("") : `<p class="empty-matches">No contests. Admin se add karo.</p>`}
      </div>
    </div>
  `;

  container.querySelector("#btn-back")?.addEventListener("click", () => onBack?.());
  container.querySelectorAll(".btn-join-contest").forEach((btn) => {
    btn.addEventListener("click", () => onJoinContest?.(btn.dataset.id, matchId));
  });
}

/** TEAM BUILDER */
export function renderTeamBuilder(container, { matchId, contestId, user, onBack, onTeamSaved }) {
  const match = getMatches().find((m) => m.id === matchId);
  const contest = getContests().find((c) => c.id === contestId);
  const players = getPlayers(matchId);
  const phone = user?.phoneNumber || "";

  let selected = new Set();
  let captainId = null;
  let vcId = null;
  const MAX = 11;
  const MAX_CREDITS = 100;

  function creditsUsed() {
    return players.filter((p) => selected.has(p.id)).reduce((s, p) => s + (p.credits || 0), 0);
  }

  function roleCount(role) {
    return players.filter((p) => selected.has(p.id) && p.role === role).length;
  }

  function teamCount(team) {
    return players.filter((p) => selected.has(p.id) && p.team === team).length;
  }

  function render() {
    const used = creditsUsed();
    container.innerHTML = `
      <div class="app-shell team-builder">
        <header class="app-header">
          <button class="hdr-btn" id="btn-back" type="button">${icon("back")}</button>
          <div class="hdr-logo"><span class="logo-text">Create Team</span></div>
          <div class="hdr-actions"><span class="wallet-pill">${selected.size}/11 · ${used.toFixed(1)}cr</span></div>
        </header>
        <div class="tb-rules">
          <span>WK ${roleCount("WK")}</span>
          <span>BAT ${roleCount("BAT")}</span>
          <span>AR ${roleCount("AR")}</span>
          <span>BOWL ${roleCount("BOWL")}</span>
          <span>${match?.teamA?.code} ${teamCount(match?.teamA?.code)}</span>
          <span>${match?.teamB?.code} ${teamCount(match?.teamB?.code)}</span>
        </div>
        <div class="player-pick-list">
          ${players.map((p) => {
            const on = selected.has(p.id);
            const isC = captainId === p.id;
            const isVC = vcId === p.id;
            return `
            <div class="player-pick ${on ? "selected" : ""}" data-id="${p.id}">
              <div class="pp-left">
                <b>${p.name}</b>
                <small>${p.role} · ${p.team} · ${p.credits}cr</small>
              </div>
              <div class="pp-right">
                ${on ? `
                  <button type="button" class="chip-c ${isC ? "on" : ""}" data-c="${p.id}">C</button>
                  <button type="button" class="chip-vc ${isVC ? "on" : ""}" data-vc="${p.id}">VC</button>
                ` : ""}
                <button type="button" class="pp-toggle" data-id="${p.id}">${on ? "−" : "+"}</button>
              </div>
            </div>`;
          }).join("") || `<p class="empty-matches">No players. Admin se lineup add karo.</p>`}
        </div>
        <div class="tb-footer">
          <button class="btn-primary" id="btn-save-team" type="button" ${selected.size !== 11 ? "disabled" : ""}>
            ${selected.size === 11 ? "Join Contest ₹" + (contest?.entryFee || 0) : `Select ${11 - selected.size} more`}
          </button>
        </div>
      </div>
    `;

    container.querySelector("#btn-back")?.addEventListener("click", () => onBack?.());

    container.querySelectorAll(".pp-toggle").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        if (selected.has(id)) {
          selected.delete(id);
          if (captainId === id) captainId = null;
          if (vcId === id) vcId = null;
        } else {
          if (selected.size >= MAX) return alert("Max 11 players");
          const p = players.find((x) => x.id === id);
          if (creditsUsed() + (p?.credits || 0) > MAX_CREDITS) return alert("Credits limit 100");
          if (teamCount(p.team) >= 7) return alert("Max 7 from one team");
          selected.add(id);
        }
        render();
      });
    });

    container.querySelectorAll(".chip-c").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        captainId = btn.dataset.c;
        if (vcId === captainId) vcId = null;
        render();
      });
    });
    container.querySelectorAll(".chip-vc").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        vcId = btn.dataset.vc;
        if (captainId === vcId) captainId = null;
        render();
      });
    });

    container.querySelector("#btn-save-team")?.addEventListener("click", () => {
      if (selected.size !== 11) return alert("Select 11 players");
      if (!captainId) return alert("Select Captain");
      if (!vcId) return alert("Select Vice Captain");

      const team = saveTeam({
        userPhone: phone,
        matchId,
        contestId,
        playerIds: [...selected],
        captainId,
        vcId,
        points: 0
      });

      const res = joinContest({
        userPhone: phone,
        contestId,
        teamId: team.id,
        entryFee: contest?.entryFee || 0
      });

      if (!res.ok) {
        alert(res.msg || "Join failed");
        return;
      }
      alert(`Joined! Wallet: ₹${res.wallet.balance}`);
      onTeamSaved?.(res);
    });
  }

  render();
}

/** PROFILE */
export function renderUserProfile(container, { user, isAdminUser, onLogout, onAdmin, onBack }) {
  const phone = user?.phoneNumber || "—";
  const displayPhone = String(phone).replace("+91", "+91 ");
  const wallet = getWallet(phone);

  container.innerHTML = `
    <div class="app-shell profile-shell">
      <header class="app-header">
        <button class="hdr-btn" id="btn-back" type="button">←</button>
        <div class="hdr-logo"><span class="logo-text">Profile</span></div>
        <div class="hdr-actions"></div>
      </header>
      <div class="profile-body">
        <div class="profile-hero-card">
          <div class="p-avatar">C11</div>
          <div>
            <b>Cricket 11 Member</b>
            <small>${displayPhone}</small>
          </div>
          <span class="verified">VERIFIED</span>
        </div>
        <div class="wallet-card">
          <div><small>Balance</small><b>₹${wallet.balance}</b></div>
          <div><small>Winnings</small><b>₹${wallet.winnings}</b></div>
          <div><small>Bonus</small><b>₹${wallet.bonus}</b></div>
        </div>
        <div class="profile-menu">
          ${isAdminUser ? `
            <button class="menu-item admin" id="btn-admin" type="button">
              ${icon("admin")}<span>Admin Panel</span><span class="chev">→</span>
            </button>` : ""}
          <button class="menu-item" type="button">
            ${icon("wallet")}<span>My Wallet</span><span class="chev">→</span>
          </button>
          <button class="menu-item" type="button">
            ${icon("trophy")}<span>My Contests</span><span class="chev">→</span>
          </button>
          <button class="menu-item danger" id="btn-logout" type="button">
            ${icon("logout")}<span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector("#btn-back")?.addEventListener("click", () => onBack?.());
  container.querySelector("#btn-logout")?.addEventListener("click", () => onLogout?.());
  container.querySelector("#btn-admin")?.addEventListener("click", () => onAdmin?.());
}

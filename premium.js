/* Yobih Movies — Premium login, till payment claims, Local Creators (server).
   Yobih Developer. English UI. Admin panel is NOT here — it lives at /admin
   and only opens with the owner's admin password. */
(function () {
  "use strict";
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let me = null, settings = null, myClaims = [], backendDown = "";
  let premiumCheckedAt = 0, premiumCheckJob = null, gateOpen = false;

  async function api(path, opts) {
    const res = await fetch(path, {
      method: (opts && opts.method) || "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: opts && opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch { /* non-JSON */ }
    if (!res.ok || data.ok === false) throw new Error(data.error || ("Request failed (" + res.status + ")"));
    return data;
  }

  async function loadState() {
    try {
      const [a, b] = await Promise.all([api("/api/auth/me"), api("/api/settings")]);
      me = a.user; settings = b.settings; backendDown = "";
      premiumCheckedAt = Date.now(); updatePremiumChrome();
      if (me) { try { myClaims = (await api("/api/claims")).claims || []; } catch { myClaims = []; } }
    } catch (e) {
      backendDown = e.message;
      me = null;
      settings = settings || { till_number: "", till_name: "", premium_price_kes: "", premium_days: "30" };
    }
  }

  function updatePremiumChrome() {
    const active = !!(me && me.premium);
    const banner = document.querySelector("#premiumBanner");
    if (banner) {
      banner.classList.toggle("is-active", active);
      banner.setAttribute("aria-label", active
        ? "Premium active. Hollywood and Bollywood trailers and downloads are unlocked"
        : "Premium is required for Hollywood and Bollywood trailers and downloads. Join Premium");
      const copy = banner.querySelector(".premium-banner-copy");
      const join = banner.querySelector(".premium-banner-join");
      if (copy) copy.innerHTML = active
        ? "<strong>Premium active</strong><small>Hollywood &amp; Bollywood trailers + downloads unlocked</small>"
        : "<strong>Premium required</strong><small>Hollywood &amp; Bollywood trailers + downloads · Classics &amp; Creators play full free</small>";
      if (join) join.textContent = active ? "Active ✓" : "Join ›";
    }
    const pill = document.querySelector("#premiumBtn");
    if (pill) pill.textContent = active ? "♛ Premium ✓" : "♛ Premium";
  }

  async function refreshPremiumState(force) {
    if (!force && Date.now() - premiumCheckedAt < 30000) return me;
    if (premiumCheckJob) return premiumCheckJob;
    premiumCheckJob = (async () => {
      try {
        const a = await api("/api/auth/me");
        me = a.user; backendDown = "";
      } catch (e) {
        backendDown = e.message;
        // Fail closed for gated Movies/TV actions if Premium cannot be verified.
        me = null;
      }
      premiumCheckedAt = Date.now();
      updatePremiumChrome();
      return me;
    })();
    try { return await premiumCheckJob; } finally { premiumCheckJob = null; }
  }

  function showPremiumGate(action) {
    if (gateOpen) return;
    gateOpen = true;
    const what = action === "download" ? "download this Hollywood/Bollywood title"
      : "watch this Hollywood/Bollywood trailer";
    const backdrop = document.createElement("div");
    backdrop.className = "premium-gate-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Premium required");
    backdrop.innerHTML = `<div class="premium-gate">
      <div class="premium-gate-crown" aria-hidden="true">♛</div>
      <h2>Premium required</h2>
      <p>Join Premium to ${esc(what)}. Movies &amp; TV trailers and downloads are Premium-only.</p>
      <p class="premium-gate-note">Honest scope: Hollywood/Bollywood titles here are trailers/details, not full latest films.
      Classics, Local Creators and Free Films play in full free.</p>
      <div class="premium-gate-actions">
        <button type="button" class="premium-gate-join">${me ? "Join Premium" : "Log in / Join Premium"}</button>
        <button type="button" class="premium-gate-close">Not now</button>
      </div>
    </div>`;
    document.body.appendChild(backdrop);
    const close = () => { gateOpen = false; backdrop.remove(); };
    backdrop.querySelector(".premium-gate-close").onclick = close;
    backdrop.onclick = (e) => { if (e.target === backdrop) close(); };
    backdrop.querySelector(".premium-gate-join").onclick = () => { close(); openPremium(); };
    backdrop.querySelector(".premium-gate-join").focus();
  }

  async function requirePremium(action) {
    await refreshPremiumState(false);
    if (me && me.premium) return true;
    showPremiumGate(action || "watch");
    return false;
  }

  function tillHtml() {
    const s = settings || {};
    if (!s.till_number) {
      return `<div class="till-box"><strong>Payment till is being added.</strong>
        <p>Please check back soon, or chat with Yobih Developer on WhatsApp.</p>
        <a class="wa" href="https://wa.me/254743436105" target="_blank" rel="noopener">💬 Chat on WhatsApp</a></div>`;
    }
    return `<div class="till-box">
      <p style="margin:0">Pay with M-Pesa → <strong>Lipa na M-Pesa → Buy Goods and Services</strong></p>
      <p class="till-num">${esc(s.till_number)}</p>
      ${s.till_name ? `<p style="margin:0">Till name: <strong>${esc(s.till_name)}</strong></p>` : ""}
      ${s.premium_price_kes ? `<p style="margin:4px 0">Amount: <strong>KES ${esc(s.premium_price_kes)}</strong> for ${esc(s.premium_days || "30")} days of Premium</p>` : ""}
      <div class="premium-row" style="margin-top:10px">
        <button type="button" class="premium-btn" id="copyTill">Copy till number</button>
      </div>
      <p>After paying, paste your M-Pesa confirmation code below. Yobih Developer approves it and your Premium switches on.</p>
    </div>`;
  }

  // M-Pesa STK Push: member enters phone, Safaricom sends a PIN prompt,
  // Premium switches on automatically when payment succeeds. Shown only
  // when Daraja is configured on the server (settings.stk_enabled).
  function stkHtml() {
    const s = settings || {};
    if (!s.stk_enabled) return "";
    if (!s.premium_price_kes) {
      return `<div class="till-box"><strong>M-Pesa prompt is almost ready.</strong>
        <p>Yobih Developer must set the Premium price in the admin panel first.</p></div>`;
    }
    if (!me) {
      return `<div class="till-box"><p style="margin:0">Pay <strong>KES ${esc(s.premium_price_kes)}</strong>
        for ${esc(s.premium_days || "30")} days of Premium with an M-Pesa prompt on your phone.
        Log in or create an account first.</p></div>`;
    }
    return `<div class="till-box">
      <p style="margin:0">Pay <strong>KES ${esc(s.premium_price_kes)}</strong> for ${esc(s.premium_days || "30")} days
      of Premium. We send an M-Pesa prompt to your phone — enter your PIN and Premium switches on automatically.</p>
      <form class="premium-form" id="stkForm" style="margin-top:10px">
        <input id="stkPhone" placeholder="M-Pesa number, e.g. 0712345678" autocomplete="tel"
          inputmode="tel" value="${esc(me.phone || "")}" required>
        <button type="submit" id="stkSubmit">📲 Send M-Pesa prompt</button>
        <p id="stkStatus"></p>
      </form>
    </div>`;
  }

  function claimsHtml() {
    if (!myClaims.length) return "";
    return `<h3>Your payments</h3><div class="table-scroll"><table class="admin-table">
      <tr><th>M-Pesa code</th><th>Amount</th><th>Status</th><th>Date</th></tr>
      ${myClaims.map((c) => `<tr><td>${esc(c.mpesa_code)}</td><td>${c.amount_kes ? "KES " + esc(c.amount_kes) : "—"}</td>
        <td><span class="pill ${c.status === "approved" ? "green" : c.status === "rejected" ? "red" : "amber"}">${esc(c.status)}</span></td>
        <td>${esc(new Date(c.created_at).toLocaleDateString())}</td></tr>`).join("")}
    </table></div>`;
  }

  async function renderPremium() {
    const main = document.querySelector("#view-main");
    main.innerHTML = `<div class="premium-wrap"><div class="premium-card"><h2>👑 Yobih Movies Premium</h2><p>Loading…</p></div></div>`;
    await loadState();
    const premiumBadge = me
      ? (me.premium
          ? `<span class="pill gold">PREMIUM ACTIVE</span> <span class="muted">until ${esc(new Date(me.premiumUntil).toLocaleDateString())}</span>`
          : `<span class="pill grey">FREE ACCOUNT</span>`)
      : "";
    main.innerHTML = `<div class="premium-wrap">
      <div class="premium-card">
        <h2>👑 Yobih Movies Premium</h2>
        <p><strong>Premium is required</strong> to watch trailers and download Hollywood &amp; Bollywood
        Movies/TV titles on Yobih Movies.</p>
        <p class="muted">Those catalogue titles are trailers/details — Premium does not unlock full latest
        Hollywood/Bollywood films. <strong>Classics (500 films), Local Creators and Free Films play in full free</strong>,
        with their downloads where the licence allows.</p>
        <p class="muted">Yobih Developer · Stream • Download • Enjoy</p>
        ${backendDown ? `<p class="err">${esc(backendDown)}</p>` : ""}
        ${me ? `<p>Signed in as <strong>${esc(me.name || me.phone)}</strong> (${esc(me.phone)}) ${premiumBadge}</p>
          <div class="premium-row"><button type="button" class="premium-btn ghost" id="logoutBtn">Log out</button></div>`
        : `<div class="premium-row" role="tablist">
             <button type="button" class="premium-btn gold" id="showLogin">Log in</button>
             <button type="button" class="premium-btn ghost" id="showRegister">Create account</button>
           </div>
           <form class="premium-form" id="authForm">
             <input id="authName" placeholder="Your name (new accounts)" autocomplete="name" class="hidden">
             <input id="authPhone" placeholder="Phone number, e.g. 0712345678" autocomplete="tel" required>
             <input id="authPassword" type="password" placeholder="Password" autocomplete="current-password" required>
             <button type="submit" id="authSubmit">Log in</button>
             <p id="authStatus"></p>
           </form>`}
      </div>
      <div class="premium-card">
        <h3>Pay for Premium</h3>
        ${stkHtml()}
        ${settings && settings.stk_enabled && settings.premium_price_kes
          ? `<details style="margin-top:12px"><summary>Or pay the till manually instead</summary>
               <div style="margin-top:10px">${tillHtml()}</div></details>`
          : tillHtml()}
        ${me ? `<form class="premium-form" id="claimForm">
            <input id="claimCode" placeholder="M-Pesa confirmation code, e.g. QK12ABC345" required>
            <input id="claimAmount" type="number" min="1" placeholder="Amount paid (KES)">
            <button type="submit">Send payment code for approval</button>
            <p id="claimStatus"></p>
          </form>${claimsHtml()}`
        : `<p>Log in or create an account first, then pay here.</p>`}
      </div>
    </div>`;

    const copy = document.querySelector("#copyTill");
    if (copy) copy.onclick = async () => {
      try { await navigator.clipboard.writeText(settings.till_number); copy.textContent = "Copied ✓"; }
      catch { copy.textContent = settings.till_number; }
    };
    const logout = document.querySelector("#logoutBtn");
    if (logout) logout.onclick = async () => { await api("/api/auth/logout", { method: "POST" }); me = null; premiumCheckedAt = Date.now(); updatePremiumChrome(); renderPremium(); };

    let mode = "login";
    const nameInput = document.querySelector("#authName");
    const submitBtn = document.querySelector("#authSubmit");
    const setMode = (m) => {
      mode = m;
      if (nameInput) nameInput.classList.toggle("hidden", m === "login");
      if (submitBtn) submitBtn.textContent = m === "login" ? "Log in" : "Create account";
    };
    const sl = document.querySelector("#showLogin"), sr = document.querySelector("#showRegister");
    if (sl) sl.onclick = () => setMode("login");
    if (sr) sr.onclick = () => setMode("register");
    const authForm = document.querySelector("#authForm");
    if (authForm) authForm.onsubmit = async (e) => {
      e.preventDefault();
      const status = document.querySelector("#authStatus");
      status.textContent = "Please wait…"; status.className = "";
      try {
        const data = await api(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
          method: "POST",
          body: {
            phone: document.querySelector("#authPhone").value,
            name: nameInput ? nameInput.value : "",
            password: document.querySelector("#authPassword").value,
          },
        });
        me = data.user; premiumCheckedAt = Date.now(); updatePremiumChrome();
        renderPremium();
      } catch (err) { status.textContent = err.message; status.className = "err"; }
    };
    const claimForm = document.querySelector("#claimForm");
    if (claimForm) claimForm.onsubmit = async (e) => {
      e.preventDefault();
      const status = document.querySelector("#claimStatus");
      status.textContent = "Sending…"; status.className = "";
      try {
        await api("/api/claims", { method: "POST", body: {
          mpesaCode: document.querySelector("#claimCode").value,
          amount: document.querySelector("#claimAmount").value,
        }});
        status.textContent = "Payment code sent. Yobih Developer will approve it shortly.";
        status.className = "ok";
        setTimeout(renderPremium, 1200);
      } catch (err) { status.textContent = err.message; status.className = "err"; }
    };
    const stkForm = document.querySelector("#stkForm");
    if (stkForm) stkForm.onsubmit = async (e) => {
      e.preventDefault();
      const status = document.querySelector("#stkStatus");
      const submit = document.querySelector("#stkSubmit");
      status.textContent = "Sending prompt to your phone…"; status.className = "";
      submit.disabled = true;
      try {
        const data = await api("/api/payments/stk", { method: "POST", body: {
          phone: document.querySelector("#stkPhone").value,
        }});
        status.textContent = "📲 " + (data.message || "Check your phone and enter your M-Pesa PIN.");
        // Poll until Safaricom confirms (callback) or the prompt fails/times out.
        const started = Date.now();
        const poll = async () => {
          try {
            const s = await api("/api/payments/status?id=" + encodeURIComponent(data.paymentId));
            const p = s.payment || {};
            if (p.status === "paid") {
              status.textContent = "✅ Payment received" + (p.receipt ? " (" + p.receipt + ")" : "") +
                ". Premium is now ON. Enjoy full movies!";
              status.className = "ok";
              setTimeout(renderPremium, 1500);
              return;
            }
            if (p.status === "failed" || p.status === "cancelled") {
              status.textContent = p.status === "cancelled"
                ? "Prompt cancelled. Tap Send M-Pesa prompt to try again."
                : (p.message || "Payment did not go through. Please try again.");
              status.className = "err";
              submit.disabled = false;
              return;
            }
          } catch { /* keep polling */ }
          if (Date.now() - started > 150000) {
            status.textContent = "Still waiting for M-Pesa. If you entered your PIN, Premium will switch on shortly — refresh this page.";
            submit.disabled = false;
            return;
          }
          setTimeout(poll, 3000);
        };
        setTimeout(poll, 3000);
      } catch (err) {
        status.textContent = err.message; status.className = "err";
        submit.disabled = false;
      }
    };
  }

  /* --- Local Creators: server-backed list + submission for approval --- */
  let serverCreators = null, creatorPlayingId = null;
  async function renderCreatorsServer() {
    const main = document.querySelector("#view-main");
    if (serverCreators === null) {
      main.innerHTML = `<div class="hero"><h2>🎬 Local Creators</h2><p class="muted">Loading films…</p></div>`;
      try { serverCreators = (await api("/api/creators")).creators || []; }
      catch (e) { serverCreators = []; backendDown = e.message; }
    }
    const list = serverCreators;
    const playing = list.find((c) => String(c.id) === String(creatorPlayingId));
    const player = playing && typeof creatorPlayerHtml === "function"
      ? creatorPlayerHtml({ title: playing.title, url: playing.url }) : "";
    main.innerHTML = `<div class="hero"><h2>🎬 Local Creators</h2>
      <p class="muted">Full movies from local creators, uploaded by their owners and approved by Yobih Developer. These play in full free — no Premium needed.</p>
      ${backendDown ? `<p class="err">${esc(backendDown)}</p>` : ""}</div>
      ${playing ? `<div class="classic-now">${player}
        <div class="classic-now-head"><div><h3>${esc(playing.title)}</h3>
        <p class="muted">by ${esc(playing.creator)} · plays in full</p>
        ${playing.description ? `<p>${esc(playing.description)}</p>` : ""}</div>
        <button type="button" class="ghost" id="creatorClose2" aria-label="Close player">✕</button></div></div>` : ""}
      <form id="creatorForm2" class="creator-form">
        <h3>Upload your film</h3>
        <input id="cf2Title" required placeholder="Film title">
        <input id="cf2Creator" required placeholder="Creator / your name">
        <select id="cf2Genre"><option>Drama</option><option>Comedy</option><option>Action</option><option>Romance</option><option>Thriller</option><option>Horror</option><option>Documentary</option><option>Music Video</option><option>Short Film</option><option>Other</option></select>
        <input id="cf2Url" type="url" required placeholder="Film link — direct MP4/WebM or YouTube link">
        <input id="cf2Poster" type="url" placeholder="Poster image link (optional)">
        <textarea id="cf2Desc" placeholder="Short description (optional)" rows="2"></textarea>
        <label class="muted"><input id="cf2Rights" type="checkbox" required> I own this film or have permission to share it on Yobih Movies.</label>
        <button type="submit">Submit film for approval</button>
        <p class="muted" id="cf2Status"></p>
      </form>
      ${list.length ? `<div class="cards classics-grid">${list.map((c) => `
        <div class="item classic-card">
          <button type="button" class="classic-poster" data-creator-play2="${esc(c.id)}" aria-label="Play ${esc(c.title)} in full">
            ${c.poster ? `<img src="${esc(c.poster)}" alt="" loading="lazy">` : `<span class="classic-fallback">${esc(c.title)}</span>`}
            <span class="classic-badge">FULL · LOCAL</span><span class="classic-play">▶</span></button>
          <h4>${esc(c.title)}</h4><p>by ${esc(c.creator)} · ${esc(c.genre || "Drama")}</p>
          <div class="song-actions"><button type="button" data-creator-play2="${esc(c.id)}">▶ Play full</button></div>
        </div>`).join("")}</div>`
      : `<p class="notice">No local films yet. Be the first creator to upload.</p>`}`;
    const close = document.querySelector("#creatorClose2");
    if (close) close.onclick = () => { creatorPlayingId = null; renderCreatorsServer(); };
    document.querySelectorAll("[data-creator-play2]").forEach((b) => b.onclick = () => {
      creatorPlayingId = b.dataset.creatorPlay2; renderCreatorsServer();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.querySelector("#creatorForm2").onsubmit = async (e) => {
      e.preventDefault();
      const status = document.querySelector("#cf2Status");
      status.textContent = "Submitting…";
      try {
        const data = await api("/api/creators", { method: "POST", body: {
          title: document.querySelector("#cf2Title").value,
          creator: document.querySelector("#cf2Creator").value,
          genre: document.querySelector("#cf2Genre").value,
          url: document.querySelector("#cf2Url").value,
          poster: document.querySelector("#cf2Poster").value,
          description: document.querySelector("#cf2Desc").value,
          rightsConfirmed: document.querySelector("#cf2Rights").checked,
        }});
        status.textContent = data.message || "Submitted for approval.";
        e.target.reset();
      } catch (err) { status.textContent = err.message; status.className = "err"; }
    };
  }

  // Replace the local-only creators tab with the server-backed one.
  try { renderCreatorsTab = renderCreatorsServer; } catch { /* keep original */ }

  function openPremium() {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === "premium"));
    document.querySelector("#runner").classList.add("hidden");
    document.querySelector("#view-tools").classList.add("hidden");
    document.querySelector("#view-downloads").classList.add("hidden");
    document.querySelector("#view-main").classList.remove("hidden");
    renderPremium();
    window.scrollTo({ top: 0 });
  }

  // Premium opens from Go Premium pill / profile only — no Premium bottom tab (Space match).
  const crown = document.querySelector("#premiumBtn");
  if (crown) crown.addEventListener("click", openPremium);
  const profile = document.querySelector("#profileBtn");
  if (profile) profile.addEventListener("click", openPremium);
  window.YobihPremium = {
    requirePremium,
    isPremium: async () => { await refreshPremiumState(false); return !!(me && me.premium); },
    refresh: () => refreshPremiumState(true),
    open: openPremium,
  };
  refreshPremiumState(true).catch(() => {});
})();

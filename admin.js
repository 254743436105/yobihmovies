/* Yobih Movies — Admin panel (owner only).
   Nothing here loads until the admin password (ADMIN_PASSWORD env var on
   Vercel) is entered; the server checks it and every admin API call needs
   the admin session cookie. Ordinary users never see this data. */
(function () {
  "use strict";
  const main = document.querySelector("#adminMain");
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function api(path, opts) {
    const res = await fetch(path, {
      method: (opts && opts.method) || "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: opts && opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch { /* ignore */ }
    if (!res.ok || data.ok === false) {
      const err = new Error(data.error || ("Request failed (" + res.status + ")"));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function loginView(message) {
    main.innerHTML = `<div class="premium-card">
      <h2>🔐 Admin login</h2>
      <p>This panel is for Yobih Developer only. Enter your admin password.</p>
      <form class="premium-form" id="adminLoginForm">
        <input id="adminPassword" type="password" placeholder="Admin password" autocomplete="current-password" required>
        <button type="submit">Open admin panel</button>
        <p id="adminLoginStatus" class="${message ? "err" : ""}">${esc(message || "")}</p>
      </form></div>`;
    document.querySelector("#adminLoginForm").onsubmit = async (e) => {
      e.preventDefault();
      const status = document.querySelector("#adminLoginStatus");
      status.textContent = "Checking…"; status.className = "";
      try {
        await api("/api/admin/login", { method: "POST", body: { password: document.querySelector("#adminPassword").value } });
        loadPanel();
      } catch (err) { status.textContent = err.message; status.className = "err"; }
    };
  }

  const pill = (s) => `<span class="pill ${s === "approved" ? "green" : s === "rejected" ? "red" : "amber"}">${esc(s)}</span>`;

  async function loadPanel() {
    main.innerHTML = `<div class="premium-card"><h2>Admin panel</h2><p>Loading…</p></div>`;
    let data;
    try { data = await api("/api/admin/overview"); }
    catch (e) { if (e.status === 401) return loginView(""); main.innerHTML = `<div class="premium-card"><p class="err">${esc(e.message)}</p></div>`; return; }
    const s = data.settings || {};
    main.innerHTML = `
    <div class="premium-card">
      <div class="premium-row" style="justify-content:space-between">
        <h2>👑 Admin panel</h2>
        <button type="button" class="premium-btn ghost" id="adminLogout">Log out</button>
      </div>
      <div class="stat-grid">
        <div class="stat"><b>${data.counts.users}</b>Users</div>
        <div class="stat"><b>${data.counts.premium}</b>Premium</div>
        <div class="stat"><b>${data.counts.pendingClaims}</b>Pending payments</div>
        <div class="stat"><b>${data.counts.pendingCreators}</b>Pending films</div>
      </div>
    </div>

    <div class="premium-card">
      <h3>🔑 API key (owner only)</h3>
      <p>Users never enter a key. Your key lives in Vercel as <code>YOBIH_API_KEY</code>.
      If it expires, update it in Vercel → Settings → Environment Variables, then Redeploy — the site comes back live for everyone.</p>
      <p id="keyStatus">Checking…</p>
      <p>🍿 Free Films (amodb): <code>AMODB_KEY</code> — ${data.amodbKeySet ? "✅ set in Vercel" : "❌ missing — add it in Vercel Environment Variables, then Redeploy"}. Pro+ Streaming plan required for playback.</p>
      <p>🎬 Movies/TV backup (ADEZAPI): <code>ADEZ_API_KEY</code> — ${data.adezKeySet ? "✅ set in Vercel — backup active if the main service fails" : "❌ missing — add it in Vercel Environment Variables, then Redeploy"}. Posters/trailers backup only.</p>
      <button type="button" class="premium-btn ghost" id="keyTest">Test key again</button>
    </div>

    <div class="premium-card">
      <h3>💳 Payment till settings</h3>
      <p>These appear on the Premium page for everyone. Change them here any time — no code change needed.</p>
      <form class="premium-form" id="tillForm">
        <label>Till number (Buy Goods)<input id="setTillNumber" value="${esc(s.till_number)}" placeholder="e.g. 1234567"></label>
        <label>Till name<input id="setTillName" value="${esc(s.till_name)}" placeholder="Name shown on M-Pesa"></label>
        <label>Premium price (KES)<input id="setPrice" type="number" min="1" value="${esc(s.premium_price_kes)}" placeholder="e.g. 100"></label>
        <label>Premium days per payment<input id="setDays" type="number" min="1" max="366" value="${esc(s.premium_days || 30)}"></label>
        <button type="submit">Save till settings</button>
        <p id="tillStatus"></p>
      </form>
    </div>

    <div class="premium-card">
      <h3>📲 M-Pesa STK Push (Daraja)</h3>
      ${(() => { const d = data.daraja || {}; const yn = (v) => v ? "✅ set" : "❌ missing";
        return d.configured
          ? `<p class="ok">STK Push is ON (${esc(d.env)}). Members get a PIN prompt and Premium switches on automatically.
             Shortcode ends …${esc(d.shortcodeLast3)} · ${esc(d.transactionType)}.</p>`
          : `<p class="err">STK Push is OFF — members use the manual till below.</p>
             <p>To switch it on, add these in Vercel → Settings → Environment Variables, then Redeploy.
             Never paste the values in chat or GitHub:</p>
             <ul>
               <li><code>DARAJA_CONSUMER_KEY</code> — ${yn(d.consumerKeySet)}</li>
               <li><code>DARAJA_CONSUMER_SECRET</code> — ${yn(d.consumerSecretSet)}</li>
               <li><code>DARAJA_SHORTCODE</code> — ${yn(d.shortcodeSet)} (your till or paybill number)</li>
               <li><code>DARAJA_PASSKEY</code> — ${yn(d.passkeySet)} (from Daraja portal → your app → Lipa na M-Pesa)</li>
               <li><code>DARAJA_ENV</code> — production (or sandbox for testing)</li>
               <li><code>DARAJA_TRANSACTION_TYPE</code> — CustomerBuyGoodsOnline (till) or CustomerPayBillOnline (paybill)</li>
             </ul>
             <p>Callback URL is automatic: <code>https://yobihmovies.vercel.app/api/payments/callback</code>
             (override with <code>DARAJA_CALLBACK_URL</code> if needed). Also set the Premium price above —
             the prompt charges exactly that amount.</p>`; })()}
      ${(data.stkPayments || []).length ? `<div class="table-scroll"><table class="admin-table">
        <tr><th>User</th><th>Paid from</th><th>Amount</th><th>Receipt</th><th>Status</th><th>Date</th></tr>
        ${data.stkPayments.map((p) => `<tr>
          <td>${esc(p.name || "")}<br>${esc(p.user_phone)}</td><td>${esc(p.phone)}</td>
          <td>KES ${esc(p.amount_kes)}</td><td>${esc(p.mpesa_receipt || "—")}</td>
          <td><span class="pill ${p.status === "paid" ? "green" : p.status === "pending" ? "amber" : "red"}">${esc(p.status)}</span>
            ${p.result_desc ? `<br><span class="muted">${esc(p.result_desc)}</span>` : ""}</td>
          <td>${esc(new Date(p.created_at).toLocaleString())}</td>
        </tr>`).join("")}</table></div>` : "<p>No STK payments yet.</p>"}
    </div>

    <div class="premium-card">
      <h3>🧾 Payment claims</h3>
      ${data.claims.length ? `<div class="table-scroll"><table class="admin-table">
        <tr><th>User</th><th>M-Pesa code</th><th>Amount</th><th>Status</th><th>Date</th><th>Action</th></tr>
        ${data.claims.map((c) => `<tr>
          <td>${esc(c.name || "")}<br>${esc(c.phone)}</td><td>${esc(c.mpesa_code)}</td>
          <td>${c.amount_kes ? "KES " + esc(c.amount_kes) : "—"}</td><td>${pill(c.status)}</td>
          <td>${esc(new Date(c.created_at).toLocaleString())}</td>
          <td>${c.status === "pending" ? `<div class="premium-row">
            <button type="button" class="premium-btn" data-action="approveClaim" data-id="${esc(c.id)}">Approve</button>
            <button type="button" class="premium-btn ghost" data-action="rejectClaim" data-id="${esc(c.id)}">Reject</button></div>` : "—"}</td>
        </tr>`).join("")}</table></div>` : "<p>No payment claims yet.</p>"}
    </div>

    <div class="premium-card">
      <h3>👥 Premium users</h3>
      ${data.users.length ? `<div class="table-scroll"><table class="admin-table">
        <tr><th>User</th><th>Premium</th><th>Joined</th><th>Action</th></tr>
        ${data.users.map((u) => `<tr>
          <td>${esc(u.name || "")}<br>${esc(u.phone)}</td>
          <td>${u.premium ? `<span class="pill gold">PREMIUM</span><br>until ${esc(new Date(u.premium_until).toLocaleDateString())}` : `<span class="pill grey">FREE</span>`}</td>
          <td>${esc(new Date(u.created_at).toLocaleDateString())}</td>
          <td><div class="premium-row">
            <button type="button" class="premium-btn" data-action="grantPremium" data-user="${esc(u.id)}">+ Premium</button>
            ${u.premium ? `<button type="button" class="premium-btn ghost" data-action="revokePremium" data-user="${esc(u.id)}">Revoke</button>` : ""}
          </div></td></tr>`).join("")}</table></div>` : "<p>No users yet.</p>"}
    </div>

    <div class="premium-card">
      <h3>🎬 Local Creators submissions</h3>
      ${data.creators.length ? `<div class="table-scroll"><table class="admin-table">
        <tr><th>Film</th><th>Creator</th><th>Status</th><th>Link</th><th>Action</th></tr>
        ${data.creators.map((c) => `<tr>
          <td>${esc(c.title)}<br><span class="muted">${esc(c.genre || "")}</span></td>
          <td>${esc(c.creator)}</td><td>${pill(c.status)}</td>
          <td><a href="${esc(c.url)}" target="_blank" rel="noopener">Open</a></td>
          <td><div class="premium-row">
            ${c.status !== "approved" ? `<button type="button" class="premium-btn" data-action="approveCreator" data-id="${esc(c.id)}">Approve</button>` : ""}
            ${c.status === "pending" ? `<button type="button" class="premium-btn ghost" data-action="rejectCreator" data-id="${esc(c.id)}">Reject</button>` : ""}
            <button type="button" class="premium-btn ghost" data-action="deleteCreator" data-id="${esc(c.id)}">Delete</button>
          </div></td></tr>`).join("")}</table></div>` : "<p>No creator submissions yet.</p>"}
    </div>`;

    const loadKey = async () => {
      const el = document.querySelector("#keyStatus");
      try { const k = await api("/api/admin/key-status");
        el.textContent = (k.set ? "Key set (••••" + k.last4 + "). " : "Key not set. ") + k.message;
        el.className = k.working ? "ok" : "err";
      } catch (e) { el.textContent = e.message; el.className = "err"; }
    };
    loadKey();
    document.querySelector("#keyTest").onclick = loadKey;
    document.querySelector("#adminLogout").onclick = async () => {
      await api("/api/admin/logout", { method: "POST" });
      loginView("Logged out.");
    };
    document.querySelector("#tillForm").onsubmit = async (e) => {
      e.preventDefault();
      const status = document.querySelector("#tillStatus");
      status.textContent = "Saving…"; status.className = "";
      try {
        await api("/api/settings", { method: "PUT", body: {
          till_number: document.querySelector("#setTillNumber").value,
          till_name: document.querySelector("#setTillName").value,
          premium_price_kes: document.querySelector("#setPrice").value,
          premium_days: document.querySelector("#setDays").value,
        }});
        status.textContent = "Saved. The Premium page now shows this till.";
        status.className = "ok";
      } catch (err) { status.textContent = err.message; status.className = "err"; }
    };
    main.querySelectorAll("[data-action]").forEach((b) => b.onclick = async () => {
      b.disabled = true; b.textContent = "Working…";
      try {
        await api("/api/admin/action", { method: "POST", body: {
          action: b.dataset.action, id: b.dataset.id, userId: b.dataset.user,
        }});
        loadPanel();
      } catch (err) { alert(err.message); loadPanel(); }
    });
  }

  loadPanel();
})();

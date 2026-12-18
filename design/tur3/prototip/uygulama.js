/* EcoCampus Tur 3 — tıklanabilir prototip (öğrenci, organizatör, görevli).
   Ürün ekranları telefonun içinde; prova kontrolleri telefonun DIŞINDAKİ panelde. */
(function () {
  "use strict";
  const { api, prova, MIN, HOUR } = window.EC;
  const IMG = "assets/gorseller/";
  const TZ = "Asia/Nicosia";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = (n, c = "") => `<svg class="i ${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
  const now = () => prova.state.now;

  /* ---------- biçimlendirme ---------- */
  const F = {
    time: (t) => new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(t)),
    day: (t) => new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, day: "numeric", month: "short", weekday: "long" }).format(new Date(t)),
    date: (t) => new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" }).format(new Date(t)),
    num: (n) => Number(n).toLocaleString("tr-TR"),
    dur(ms) {
      if (ms <= 0) return "0 dk";
      const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / HOUR), m = Math.ceil((ms % HOUR) / MIN);
      if (d) return `${d} g ${h} sa`;
      if (h) return m === 60 ? `${h + 1} sa` : `${h} sa ${m} dk`;
      return `${m} dk`;
    },
    range: (a, b) => `${F.day(a)} · ${F.time(a)}–${F.time(b)}`,
    code: (c) => (c.length > 8 ? c.match(/.{1,4}/g).join(" ") : c),
  };
  const LEVEL = { Bronze: ["Bronz", "rozet-bronze"], Silver: ["Gümüş", "rozet-silver"], Gold: ["Altın", "rozet-gold"], Platinum: ["Platin", "rozet-platinum"], Diamond: ["Elmas", "rozet-diamond"] };
  const ROLE = { student: "Öğrenci", organizer: "Organizatör", staff: "Fiş görevlisi" };
  const TYPE = { yemek: "Yemek", "çamaşır": "Çamaşırhane", kafe: "Kafe" };

  /* ---------- arayüz durumu ---------- */
  const ACCOUNTS = { A: "Öğrenci A", B: "Öğrenci B", ORG: "Organizatör", S1: "Görevli 1", S2: "Görevli 2" };
  const ui = { key: "A", width: 390, big: false, sess: {}, modal: null, toast: null, log: [], seenAlerts: {}, badgeOverride: false };
  const ROOT = { student: "home", organizer: "orgHome", staff: "staffHome" };
  function fresh() { return { authed: true, stack: [{ s: null, p: {} }], cache: {}, perm: "sorulmadi", busy: false, form: null, alertShown: null, lastVoucher: {}, changed: {}, titles: {} }; }
  const S = () => ui.sess[ui.key] || (ui.sess[ui.key] = fresh());
  const top = () => { const st = S().stack; return st[st.length - 1]; };

  /* ---------- API günlüğü (Alp hangi ucun çağrıldığını görsün) ---------- */
  const PATH = { me: "GET /me", progress: "GET /progress", activities: "GET /activities", leaderboard: "GET /leaderboard", competition: "GET /competition", dorms: "GET /dorms", chooseDorm: "PUT /me/dorm", profile: "GET /profiles/:publicId", scan: "POST /activities/scan", myEvents: "GET /me/events", notifications: "GET /me/notifications", readNotification: "PUT /me/notifications/:eventId/read", events: "GET /events", event: "GET /events/:id", createEvent: "POST /events", rewards: "GET /rewards", redeem: "POST /rewards/:id/redeem", vouchers: "GET /vouchers", previewVoucher: "POST /vouchers/preview", confirmVoucher: "POST /vouchers/confirm" };
  const A = {};
  Object.keys(api).forEach((name) => {
    A[name] = (...args) => api[name](ui.key, ...args).then(
      (r) => { logApi(name, "200"); return r; },
      (e) => { logApi(name, e.status ? `${e.status} ${e.error}` : "ağ hatası"); throw e; });
  });
  function logApi(name, res) { ui.log.unshift(`${F.time(now())} · ${ACCOUNTS[ui.key]} · ${PATH[name]} → ${res}`); ui.log.length = Math.min(ui.log.length, 40); renderPanel(); }

  /* ---------- veri önbelleği (React Query benzeri) ---------- */
  function data(key, fn) {
    const sess = S(), c = sess.cache;
    if (!c[key]) { c[key] = { status: "loading", fn }; load(sess, key, fn); }
    return c[key];
  }
  function load(sess, key, fn) {
    fn().then((d) => { sess.cache[key] = { status: "ok", data: d, fn, at: now() }; render(); })
      .catch((e) => {
        if (e.status === 401) { ui.modal = { type: "expired" }; }
        const old = sess.cache[key];
        sess.cache[key] = { status: "error", error: e, data: old && old.data, fn };
        render();
      });
  }
  function refresh(key) { const sess = S(), e = sess.cache[key]; if (!e) return; e.refreshing = true; load(sess, key, e.fn); render(); }
  function refreshAll(sess = S()) { Object.keys(sess.cache).forEach((k) => { const e = sess.cache[k]; if (e.fn) { e.refreshing = true; load(sess, k, e.fn); } }); }
  function drop(...prefixes) { const c = S().cache; Object.keys(c).forEach((k) => { if (prefixes.some((p) => k.startsWith(p))) delete c[k]; }); }

  /* ---------- gezinme ---------- */
  const screenEl = () => document.getElementById("screen");
  function go(s, p = {}) { const t = top(); t.scroll = screenEl().scrollTop; S().stack.push({ s, p }); render(true); }
  function replace(s, p = {}) { S().stack.pop(); S().stack.push({ s, p }); render(true); }
  function back() {
    const st = S().stack; if (st.length < 2) return;
    const leaving = st.pop(); const t = top();
    if (leaving.p && leaving.p.id) t.p.flash = leaving.p.id;
    render(); screenEl().scrollTop = t.scroll || 0;
  }
  function tab(s) { S().stack = [{ s, p: {} }]; S().busy = false; render(true); }
  function toast(text) { ui.toast = { text, id: Math.random() }; const id = ui.toast.id; render(); setTimeout(() => { if (ui.toast && ui.toast.id === id) { ui.toast = null; render(); } }, 2600); }

  /* ---------- küçük bileşenler ---------- */
  const btn = (label, a, o = {}) => `<button class="btn ${o.v || ""}" data-a="${a}" ${o.attrs || ""} ${o.dis ? "disabled" : ""} ${o.busy ? 'aria-busy="true"' : ""}>${o.busy ? '<span class="spin"></span>' : o.icon ? ic(o.icon) : ""}<span>${label}</span></button>`;
  const pill = (kind, text, icon) => `<span class="pill ${kind}">${icon ? ic(icon, "s") : ""}${text}</span>`;
  const banner = (kind, icon, title, text, extra = "") => `<div class="banner ${kind}" role="${kind === "err" || kind === "warn" ? "alert" : "status"}">${ic(icon)}<div class="grow">${title ? `<b>${title}</b>` : ""}${text || ""}${extra}</div></div>`;
  const skel = (h, w = "100%") => `<div class="skel" style="height:${h}px;width:${w}"></div>`;
  const loadingCard = (n = 3) => `<div class="card" aria-busy="true" aria-label="Yükleniyor">${Array.from({ length: n }, () => `<div class="row">${skel(38, "38px")}${skel(16)}${skel(16, "60px")}</div>`).join("")}</div>`;
  function errorCard(e, key, title = "Yüklenemedi") {
    const net = e && e.status === 0;
    return `<div class="card">${banner("err", net ? "wifioff" : "alert", net ? "Bağlantı yok" : title, net ? "İnternet bağlantını kontrol edip tekrar dene." : esc(e && e.message))}${btn("Yeniden dene", "refresh", { v: "line", icon: "refresh", attrs: `data-k="${key}"` })}</div>`;
  }
  function initials(name) { const p = String(name).trim().split(/\s+/); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toLocaleUpperCase("tr"); }
  function colorOf(id) { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return "c" + (h % 6); }
  function rankChip(rank) {
    if (rank == null) return `<span class="rk" aria-label="Sıralama dışı">–</span>`;
    if (rank <= 3) return `<span class="rk"><img src="${IMG}madalya-${rank}.png" alt="${rank}. sıra"></span>`;
    return `<span class="rk" aria-label="${rank}. sıra">${rank}</span>`;
  }
  function personRow(r, rows, meId, o = {}) {
    const mine = r.publicId === meId, tie = rows.filter((x) => x.rank === r.rank).length;
    const sub = [tie > 1 ? `Eşit · ${tie} kişi` : "", o.gapLine && mine && r.gap != null ? `Üst sıraya ${F.num(r.gap)} puan` : ""].filter(Boolean).join(" · ");
    const label = `${r.rank}. sıra, ${mine ? "sen, " : ""}${r.name}, ${r.points} haftalık puan${tie > 1 ? ", eşit sıra" : ""}`;
    return `<button class="lr ${mine ? "me" : ""} ${o.flash === r.publicId ? "flash" : ""}" data-a="profil" data-id="${r.publicId}" ${mine ? 'data-me="1"' : ""} aria-label="${esc(label)}">
      ${rankChip(r.rank)}<span class="av ${colorOf(r.publicId)}" aria-hidden="true">${esc(initials(r.name))}</span>
      <span class="nm"><span class="n">${mine ? "Sen · " : ""}${esc(r.name)}</span>${sub ? `<span class="sub">${sub}</span>` : ""}</span>
      <span class="pts"><span class="coin" aria-hidden="true"></span>${F.num(r.points)}</span>${o.chev ? ic("cr", "s chev") : ""}</button>`;
  }
  function avgText(list, d) {
    if (d.average == null) return "–";
    const one = (x) => x.average.toFixed(1);
    const i = list.indexOf(d), near = [list[i - 1], list[i + 1]].filter((x) => x && x.average != null && x.rank !== d.rank);
    const digits = near.some((x) => one(x) === one(d)) ? 2 : 1; // yuvarlama eşit gösterip sırayı bulandırmasın
    return d.average.toFixed(digits).replace(".", ",");
  }
  function dormRow(d, list, mine) {
    const ranked = list.filter((x) => x.average != null), max = Math.max(1, ...ranked.map((x) => x.average));
    const zero = d.average != null && d.points === 0; // yeni hafta: puansız yurda sıra/madalya gösterilmez
    const tie = !zero && d.rank != null && list.filter((x) => x.rank === d.rank).length > 1;
    return `<div class="dr ${mine ? "me" : ""}" role="listitem" aria-label="${esc(`${zero ? "Henüz puan yok" : d.rank ? d.rank + ". sıra" : "Yarış dışı"}, ${d.name}${mine ? ", senin yurdun" : ""}, kişi başı ${avgText(list, d)}`)}">
      ${rankChip(zero ? null : d.rank)}<span class="tile" aria-hidden="true">${ic("building")}</span>
      <div class="nm"><span class="n">${esc(d.name)}${mine ? " · Yurdun" : ""}</span>
        <span class="sub">${d.students ? `${F.num(d.points)} puan · ${F.num(d.students)} üye${tie ? " · Eşit" : ""}` : "Kayıtlı üye yok · yarış dışı"}</span>
        ${d.average != null ? `<div class="bar"><i style="width:${Math.round((100 * d.average) / max)}%"></i></div>` : ""}</div>
      <div class="avg">${avgText(list, d)}<small>${d.average != null ? "puan/kişi" : ""}</small></div></div>`;
  }
  function fakeQr(seed) {
    // ÖRNEK desen: QR'a benzer ama veri taşımaz, okutulamaz.
    const n = 25; let x = 0; for (const ch of seed) x = (x * 33 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((x = (x * 1103515245 + 12345) >>> 0) >>> 16) & 1;
    let p = "";
    const finder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const fOn = (r, c) => { const rr = r % (n - 7) === r ? r : r - (n - 7), cc = c % (n - 7) === c ? c : c - (n - 7); const a = Math.max(Math.abs(rr - 3), Math.abs(cc - 3)); return a !== 2 && a <= 3; };
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const on = finder(r, c) ? fOn(r >= n - 7 ? r : r, c) : (r === 7 || c === 7 || r === n - 8 || c === n - 8) ? 0 : rnd(); if (on) p += `M${c + 2} ${r + 2}h1v1h-1z`; }
    return `<svg class="code" viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="Örnek QR deseni, okutulamaz"><rect width="100%" height="100%" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
  }
  const countdownWeek = (endsAt) => `Pazartesi 00.00'da yeni hafta · ${F.dur(Date.parse(endsAt) - now())} kaldı`;

  /* ---------- kabuk: üst çubuk + sekmeler ---------- */
  const TABS = {
    student: [["home", "Ana sayfa", "home"], ["gorevler", "Görevler", "clip"], ["tara", "QR Tara", "qr"], ["odul", "Ödüller", "gift"], ["topluluk", "Topluluk", "users"]],
    organizer: [["orgHome", "Etkinlikler", "cal"], ["hesabim", "Hesabım", "user"]],
    staff: [["staffHome", "Fiş tara", "scan"], ["hesabim", "Hesabım", "user"]],
  };
  function appbar(me) {
    const role = me.user.role;
    let right = "";
    if (role === "student") {
      const n = data("notif", () => A.notifications());
      const count = ui.badgeOverride ? 120 : n.data ? n.data.unreadCount : 0;
      const shown = count > 99 ? "99+" : String(count);
      right += `<button class="icon-btn" data-a="go" data-s="bildirimler" aria-label="Bildirimler${count ? `, ${count} okunmamış` : ""}">${ic("bell")}${count ? `<span class="badge" aria-hidden="true">${shown}</span>` : ""}</button>`;
      right += `<button class="icon-btn" data-a="go" data-s="fislerim" aria-label="Fişlerim">${ic("ticket")}</button>`;
    } else right += `<span class="role-pill">${ROLE[role]}</span>`;
    right += `<button class="avatar-btn" data-a="tab" data-s="hesabim" aria-label="Hesabım">${esc(initials(me.user.name))}</button>`;
    return `<div class="appbar"><div class="brand"><img src="${IMG}logo.png" alt=""><span>EcoCampus</span></div><div class="row" style="gap:2px">${right}</div></div>`;
  }
  const navbar = (title, backLabel = "Geri", extra = "") => `<div class="navbar"><button class="back" data-a="back" aria-label="${esc(backLabel)}">${ic("cl")}<span>${esc(backLabel)}</span></button><div class="title">${esc(title)}</div>${extra}</div>`;
  function tabbar(role) {
    const cur = S().stack[0].s;
    return `<nav class="tabbar" aria-label="Ana gezinme">${TABS[role].map(([s, l, i]) => s === "tara"
      ? `<button class="tab ${cur === s ? "on" : ""}" data-a="tab" data-s="${s}" aria-label="${l}"><span class="fab">${ic("qr")}</span><span>${l}</span></button>`
      : `<button class="tab ${cur === s ? "on" : ""}" data-a="tab" data-s="${s}" ${cur === s ? 'aria-current="page"' : ""}>${ic(i)}<span>${l}</span></button>`).join("")}</nav>`;
  }

  /* =====================================================================
     EKRANLAR
     ===================================================================== */
  const SCR = {};

  /* ---------- oturum ---------- */
  SCR.giris = () => ({ bare: true, body: `
    <div class="screen-inner" style="justify-content:center;gap:18px">
      <div class="result"><img src="${IMG}logo.png" alt="" style="width:88px;height:88px"><div class="h1">EcoCampus</div><div class="t15 ms">Kampüsteki sürdürülebilir adımlarını EcoPoint'e dönüştür.</div></div>
      <div class="field"><label for="em">E-posta</label><input id="em" class="input" type="email" value="${esc(prova.state.accounts[ui.key].email)}" autocomplete="email"></div>
      <div class="field"><label for="pw">Şifre</label><input id="pw" class="input" type="password" value="ornekornek" autocomplete="current-password"></div>
      ${btn(S().busy ? "Giriş yapılıyor…" : "Giriş yap", "login", { busy: S().busy, dis: S().busy })}
      <button class="link" style="align-self:center" data-a="go" data-s="kayit">Hesabın yok mu? Kayıt ol</button>
    </div>` });
  SCR.kayit = () => ({ bare: true, nav: navbar("Kayıt ol", "Giriş"), body: `<div class="screen-inner">
      <div class="field"><label for="ad">Ad soyad</label><input id="ad" class="input" autocomplete="name"></div>
      <div class="field"><label for="em2">E-posta</label><input id="em2" class="input" type="email" autocomplete="email"></div>
      <div class="field"><label for="pw2">Şifre</label><input id="pw2" class="input" type="password" autocomplete="new-password"><span class="hint">En az 8 karakter.</span></div>
      ${banner("info", "info", "", "Yeni hesaplar öğrenci hesabı olarak açılır. Organizatör ve görevli yetkisini kampüs ekibi tanımlar.")}
      ${btn("Kayıt ol", "register")}</div>` });
  SCR.hesabim = (p, me) => {
    const role = me.user.role;
    let extra = "";
    if (role === "student") {
      const pr = data("progress", () => A.progress());
      const lv = pr.data && LEVEL[pr.data.level];
      extra = `${lv ? `<div class="row"><img src="${IMG}${lv[1]}.png" alt="" style="width:52px;height:52px"><div><div class="h3">${lv[0]} seviye</div><div class="t13 ms">Ömür boyu kazanım ${F.num(pr.data.earned)} EcoPoint</div></div></div>` : skel(52)}
        ${btn("Herkese açık profilimi gör", "profil", { v: "ghost", icon: "user", attrs: `data-id="${me.user.publicId}"` })}
        ${btn("Fişlerim", "go", { v: "ghost", icon: "ticket", attrs: 'data-s="fislerim"' })}`;
    }
    return { tabs: true, body: `<div class="screen-inner"><div class="h1">Hesabım</div>
      <div class="card"><div class="row"><span class="av c4 lg" aria-hidden="true">${esc(initials(me.user.name))}</span><div class="grow"><div class="h2">${esc(me.user.name)}</div><div class="t13 ms ell">${esc(me.user.email)}</div><span class="role-pill" style="display:inline-block;margin-top:6px">${ROLE[role]}</span></div></div>${extra}</div>
      ${btn("Çıkış yap", "askLogout", { v: "line", icon: "logout" })}</div>` };
  };
  SCR.denied = () => ({ nav: navbar("Erişim yok"), body: `<div class="screen-inner"><div class="result"><div class="disc err">${ic("lock", "xl")}</div><div class="h2">Bu ekrana erişimin yok</div><div class="t15 ms">Fiş onayı yalnız fiş görevlisi hesaplarında yapılır. Hesabının yetkisi kampüs ekibi tarafından tanımlanır.</div></div>${btn("Ana ekrana dön", "home")}</div>` });

  /* ---------- öğrenci: ana sayfa ---------- */
  SCR.home = (p, me) => {
    const pr = data("progress", () => A.progress()), comp = data("comp:global", () => A.competition("global")), notif = data("notif", () => A.notifications());
    const first = me.user.name.trim().split(/\s+/)[0];
    // tek seferlik uygulama içi uyarı: kullanıcı + eventId + phase
    let alert = "";
    if (notif.data) {
      const seen = ui.seenAlerts[ui.key] || (ui.seenAlerts[ui.key] = []);
      const fresh = notif.data.items.find((i) => !i.read && !seen.includes(i.eventId + ":" + i.phase));
      if (fresh && S().alertShown !== fresh.eventId + ":" + fresh.phase) { S().alertShown = fresh.eventId + ":" + fresh.phase; seen.push(S().alertShown); }
      const shown = S().alertShown && notif.data.items.find((i) => i.eventId + ":" + i.phase === S().alertShown && !i.read);
      if (shown) alert = `<div class="banner info" role="status">${ic("bell")}<div class="grow"><b>${esc(shown.title)} · ${shown.phase === "started" ? "başladı" : "duyuruldu"}</b>${shown.phase === "started" ? `${F.time(shown.startsAt)}–${F.time(shown.endsAt)} arasında QR okutabilirsin.` : `${F.day(shown.startsAt)} · ${F.time(shown.startsAt)}`}</div><button class="link" data-a="go" data-s="bildirimler">Aç</button></div>`;
    }
    const lv = pr.data && LEVEL[pr.data.level];
    const c = comp.data;
    const weekLine = c ? (c.me ? `Bu hafta ${F.num(c.me.points)} puan · ${c.me.rank}. sıra` : "Bu hafta henüz puanın yok") : "";
    const balance = `<section class="balance" aria-label="Bakiye ve seviye">
      <div class="between"><div><div class="sub">Harcanabilir bakiye</div><div class="num"><span class="coin lg" aria-hidden="true"></span>${F.num(me.balance)}</div></div><div class="sub" style="text-align:right">${weekLine}</div></div>
      ${pr.data ? `<div class="level"><img src="${IMG}${lv[1]}.png" alt="${lv[0]} seviye rozeti"><div class="grow"><div class="w900">${lv[0]} seviye</div><div class="sub">Ömür boyu kazanım ${F.num(pr.data.earned)}${pr.data.nextAt ? ` · ${LEVEL[pr.data.nextLevel][0]} için ${F.num(pr.data.nextAt - pr.data.earned)} puan` : " · En yüksek seviye"}</div>${pr.data.nextAt ? `<div class="meter" style="margin-top:6px"><i style="width:${Math.min(100, Math.round((100 * pr.data.earned) / pr.data.nextAt))}%"></i></div>` : ""}</div></div>` : pr.status === "error" ? `<div class="sub">Seviye bilgisi yüklenemedi.</div>` : skel(62)}
      ${btn("QR okut", "tab", { v: "light", icon: "qr", attrs: 'data-s="tara"' })}</section>`;
    return { tabs: true, body: `<div class="screen-inner">${alert}
      <div class="between"><div class="h1 ell">Merhaba, ${esc(first)}!</div><button class="link" data-a="go" data-s="gecmis">Geçmiş${ic("cr", "s")}</button></div>
      ${balance}${competitionCard(comp, me)}
      ${pr.data ? `<div class="grid2">
        <div class="card tight"><div class="row" style="gap:6px">${ic("flame")}<span class="w900">Seri · ${pr.data.streakDays} gün</span></div><div class="t13 ms">${pr.data.streakDays === 6 ? `Bugün okutursan 7. gün: +${pr.data.streakBonus}` : "Her gün bir doğrulanmış aktivite seriyi sürdürür."}</div></div>
        <div class="card tight"><div class="row" style="gap:6px">${ic("gift")}<span class="w900">Jackpot</span></div><div class="t13 ms">${pr.data.jackpot ? `${esc(pr.data.jackpot.title)} bugün ×${pr.data.jackpot.multiplier}` : "Bugün jackpot yok."}</div></div></div>` : ""}
      ${dormMini(comp)}
      <div class="grid2">${btn("Eco Sponsor", "tab", { v: "ghost", attrs: 'data-s="topluluk"' })}${btn("Eco Lottery", "tab", { v: "ghost", attrs: 'data-s="topluluk"' })}</div>
    </div>` };
  };
  function competitionCard(comp, me) {
    let inner;
    if (comp.status === "loading") inner = `<div class="col" aria-busy="true">${skel(44)}${skel(44)}${skel(44)}</div>`;
    else if (!comp.data) inner = errorCard(comp.error, "comp:global", "Sıralama yüklenemedi");
    else {
      const c = comp.data, myId = me.user.publicId;
      const rows = c.top.slice();
      const inTop = c.me && rows.some((r) => r.publicId === c.me.publicId);
      const list = rows.concat(c.me && !inTop ? [c.me] : []);
      inner = rows.length ? `<div class="col" style="gap:2px">${rows.map((r) => personRow(r, list, myId, { gapLine: true })).join("")}${c.me && !inTop ? `<div class="dots" aria-hidden="true">• • •</div>${personRow(c.me, list, myId, { gapLine: true })}` : ""}</div>`
        : `<div class="row t15" style="padding:6px 4px">${ic("sprout")}<span>Yeni hafta başladı. İlk doğrulanmış kazanım seni listeye taşır.</span></div>`;
      inner += winnersLine(c.previousWinners, "people");
      if (comp.status === "error") inner = banner("warn", "wifioff", "Güncellenemedi", "Son yüklenen sıralama gösteriliyor.") + inner;
    }
    return `<section class="card tight" aria-label="Bu haftanın yarışı">
      <div class="between"><div class="row" style="gap:8px"><img class="trophy" src="${IMG}kupa.png" alt=""><span class="h2 ell" style="font-size:calc(17px*var(--k))">Bu haftanın yarışı</span></div><button class="link" data-a="go" data-s="siralama">Tümünü gör${ic("cr", "s")}</button></div>
      ${comp.data ? `<div class="t12 ms w800" style="padding:0 4px">${countdownWeek(comp.data.weekEndsAt)}</div>` : ""}${inner}</section>`;
  }
  function winnersLine(w, kind) {
    const list = w[kind];
    const label = kind === "people" ? "Geçen haftanın birincisi" : "Geçen haftanın birinci yurdu";
    const text = list.length ? list.map((x) => esc(x.name)).join(", ") + (list.length > 1 ? " (eşit)" : "") : kind === "people" ? "Geçen hafta doğrulanmış kazanım olmadı." : "Geçen hafta yurt puanı oluşmadı.";
    return `<div class="divider"></div><div class="row" style="padding:2px 4px"><img src="${IMG}kupa.png" alt="" style="width:26px;height:26px"><div class="grow"><div class="t12 ms w800">${list.length > 1 ? label.replace("birincisi", "birincileri").replace("birinci yurdu", "birinci yurtları") : label}</div><div class="w800 t13">${text}</div></div></div>`;
  }
  function dormMini(comp) {
    if (!comp.data) return "";
    const d = comp.data.dorm;
    return `<section class="card tight" aria-label="Dorm Wars"><div class="between"><div class="row" style="gap:8px">${ic("building")}<span class="h3">Dorm Wars</span></div><button class="link" data-a="go" data-s="dorm">Aç${ic("cr", "s")}</button></div>
      ${d ? `<div class="t15"><b>${esc(d.name)}</b> · ${d.average == null ? "yarış dışı" : d.points === 0 ? "Bu hafta henüz puan yok" : `${d.average.toFixed(1).replace(".", ",")} puan/kişi · ${d.rank}. sıra`}</div>` : `<div class="t15">Henüz yurt seçmedin.</div>${btn("Yurdunu seç", "go", { v: "ghost", attrs: 'data-s="yurtSec"' })}`}</section>`;
  }

  /* ---------- bildirimler ---------- */
  SCR.bildirimler = () => {
    const n = data("notif", () => A.notifications());
    const sess = S();
    let body;
    if (n.status === "loading") body = loadingCard(3);
    else if (!n.data) body = errorCard(n.error, "notif", "Bildirimler yüklenemedi");
    else {
      const items = n.data.items;
      body = (n.status === "error" ? banner("warn", "wifioff", "Bildirimler güncellenemedi", "Son yüklenen liste gösteriliyor.", btn("Yeniden dene", "refresh", { v: "line", attrs: 'data-k="notif"' })) : "")
        + (sess.changed.notif ? banner("info", "refresh", "Etkinlik durumu değişti", "Güncel bilgi aşağıda gösteriliyor.") : "")
        + (items.length ? `<div class="list" role="list">${items.map((i) => `<button class="item" role="listitem" data-a="openNotif" data-id="${i.eventId}" data-phase="${i.phase}" aria-label="${esc(`${i.read ? "Okundu" : "Okunmamış"}: ${i.title}, ${i.message}, ${F.range(i.startsAt, i.endsAt)}`)}">
            <span class="${i.read ? "read-dot" : "unread-dot"}" aria-hidden="true"></span>
            <span class="grow col" style="gap:3px"><span class="between"><span class="${i.read ? "w800" : "w900"} ell t15">${esc(i.title)}</span>${i.phase === "started" ? pill("ok", "Başladı", "play") : pill("info", "Yaklaşıyor", "clock")}</span>
              <span class="t13">${esc(i.message)}</span><span class="t12 ms w800">${F.range(i.startsAt, i.endsAt)}</span>
              <span class="t12 w900" style="color:${i.read ? "var(--muted-strong)" : "var(--danger)"}">${i.read ? "Okundu" : "Yeni · okunmadı"}</span></span></button>`).join("")}</div>`
          : `<div class="card result">${ic("bell", "l")}<div class="h3">Şu an etkinlik bildirimi yok</div><div class="t13 ms">Yeni bir etkinlik duyurulduğunda veya başladığında burada görürsün.</div></div>`);
    }
    return { nav: navbar("Bildirimler", "Geri", `<button class="icon-btn" data-a="refresh" data-k="notif" aria-label="Yenile">${n.refreshing ? '<span class="spin" style="color:var(--primary)"></span>' : ic("refresh")}</button>`),
      body: `<div class="screen-inner">${body}<div class="t12 ms center">Liste uygulama açıkken kendiliğinden yenilenir. Katıldığın ve süresi dolan etkinlikler listeden çıkar.</div></div>` };
  };
  function usedIds() { const m = data("myev", () => A.myEvents()); return m.data ? m.data.filter((e) => e.used).map((e) => e.eventId) : []; }
  function notifSheet(m) {
    const n = S().cache.notif, item = n && n.data && n.data.items.find((i) => i.eventId === m.id);
    if (!item) return `<div class="scrim" data-a="closeModal"><div class="sheet" data-stop="1" role="dialog" aria-modal="true" aria-label="Bildirim">${banner("info", "info", "Bu etkinlik artık listede değil", "Süresi dolmuş, kapatılmış veya katılmış olabilirsin.")}${btn("Kapat", "closeModal", { v: "line" })}</div></div>`;
    const remain = item.phase === "started" ? `Bitişine ${F.dur(Date.parse(item.endsAt) - now())}` : `Başlamasına ${F.dur(Date.parse(item.startsAt) - now())}`;
    return `<div class="scrim" data-a="closeModal"><div class="sheet" data-stop="1" role="dialog" aria-modal="true" aria-label="${esc(item.title)}">
      ${m.changed ? banner("info", "refresh", "Etkinlik durumu değişti", "Sen açarken etkinlik başladı. Güncel bilgi gösteriliyor.") : ""}
      <div class="between"><div class="h2">${esc(item.title)}</div>${item.phase === "started" ? pill("ok", "Başladı", "play") : pill("info", "Yaklaşıyor", "clock")}</div>
      <div class="t15">${esc(item.message)}</div>
      <div class="card tight"><div class="row">${ic("cal")}<span class="w800">${F.range(item.startsAt, item.endsAt)}</span></div><div class="row">${ic("clock")}<span>${remain}</span></div></div>
      ${usedIds().includes(item.eventId) ? banner("used", "check", "Kullanıldı", "Bu etkinlikten puanını aldın.") : item.phase === "started" ? `<div class="t13 ms">Etkinlik alanındaki QR'ı okut. QR bildirimde gösterilmez.</div>${btn("QR tara", "notifScan", { icon: "qr" })}` : `<div class="t13 ms">Etkinlik başladığında burada tekrar haber verilir.</div>`}
      ${btn("Kapat", "closeModal", { v: "line" })}</div></div>`;
  }

  /* ---------- öğrenci: QR tarama ---------- */
  function camGate(tip) {
    const sess = S();
    if (sess.perm === "sorulmadi") return `<div class="card result" style="padding:24px 16px"><div class="disc ok">${ic("camera", "xl")}</div><div class="h2">Kamerayı açalım</div><div class="t15 ms">QR okumak için kamerayı kullanırız. Fotoğraf çekmeyiz, kaydetmeyiz.</div>${btn("Kamerayı aç", "askCam", { icon: "camera" })}</div>`;
    if (sess.perm === "reddedildi") return `<div class="card result" style="padding:24px 16px"><div class="disc err">${ic("camoff", "xl")}</div><div class="h2">Kamera izni kapalı</div><div class="t15 ms">QR okutmak için Ayarlar › EcoCampus › Kamera iznini aç, sonra buraya dön.</div>${btn("Ayarları aç", "openSettings")}${btn("Tekrar dene", "retryCam", { v: "ghost", icon: "refresh" })}</div>`;
    return `<div class="cam" aria-label="Kamera görüntüsü"><div class="top"><button class="chip" data-a="home" aria-label="Kamerayı kapat">${ic("x", "s")}Kapat</button><button class="chip" data-a="torch" aria-pressed="${!!sess.torch}">${ic("sun", "s")}${sess.torch ? "Fener açık" : "Fener"}</button></div><div class="box"></div><div class="tip">${tip}</div>${sess.busy ? `<div class="busy" role="status"><div class="col" style="align-items:center"><span class="spin lg" style="color:#fff"></span>${sess.busyText}</div></div>` : ""}</div>`;
  }
  SCR.tara = () => {
    // /me/events yalnız {eventId, used} döner. Başlık, bu cihazda alınan tarama yanıtından (activity.title) hatırlanır; bilinmiyorsa genel ad yazılır.
    const my = data("myev", () => A.myEvents()), titles = S().titles;
    const used = my.data && my.data.length ? `<section class="card tight" aria-label="Katıldığın etkinlikler"><div class="h3">Katıldığın etkinlikler</div>${my.data.map((e) => `<div class="between t15" style="min-height:36px"><span class="ell w800">${esc(titles[e.eventId] || "Katıldığın etkinlik")}</span>${pill("used", "Kullanıldı", "check")}</div>`).join("")}<div class="t12 ms">Her etkinlikten bir kez puan alınır.</div></section>` : "";
    return { tabs: true, body: `<div class="screen-inner"><div class="h1">QR Tara</div>${camGate("QR'ı çerçevenin içine getir")}${S().perm === "verildi" ? `<div class="t13 ms center">Etkinlik veya kampüs noktasındaki EcoCampus QR'ını okut. Okununca sonuç kendiliğinden açılır.</div>` : ""}${used}</div>` };
  };
  const SCAN_ERR = {
    already_scanned: ["info", "check", "Bu etkinliğe zaten katıldın", "Puanın daha önce eklendi; bakiyen değişmedi. Aynı etkinlik bir kez puan verir.", true],
    event_not_started: ["info", "clock", "Etkinlik henüz başlamadı", "Başladığında aynı QR'ı tekrar okut. Başlangıç saatini Bildirimler'de görebilirsin."],
    event_expired: ["warn", "clock", "Bu etkinliğin süresi doldu", "Etkinlik sona erdiği için puan verilmedi."],
    invalid_qr: ["err", "alert", "Bu QR EcoCampus'a ait değil", "Etkinlik alanındaki veya kampüs noktasındaki EcoCampus QR'ını okut."],
    cooldown: ["warn", "clock", "Biraz beklemen gerekiyor", "Bu kampüs noktasını kısa süre önce okuttun. Bekleme süresi bitince tekrar okutabilirsin."],
    daily_limit: ["warn", "clock", "Bugünkü sınıra ulaştın", "Bu aktivite için bugün daha fazla puan alamazsın. Yarın tekrar okutabilirsin."],
  };
  SCR.taraSonuc = (p) => {
    let body;
    if (p.ok) {
      const r = p.ok, base = r.activity.points;
      const lines = [["Taban puan", `+${base}`]];
      if (r.multiplier === 3) lines.push(["Jackpot ×3", `+${base * 3 - base}`]);
      if (r.bonus) lines.push(["Seri bonusu", `+${r.bonus}`]);
      body = `<div class="result"><div class="disc ok">${ic("check", "xl")}</div><div class="h2">${r.eventId ? "Katılımın doğrulandı" : "Aktivite doğrulandı"}</div><div class="big-points">+${F.num(r.awarded)} EcoPoint</div><div class="h3">${esc(r.activity.title)}</div></div>
        ${lines.length > 1 ? `<div class="breakdown" aria-label="Puan dökümü">${lines.map(([k, v]) => `<div class="between t15"><span class="ms">${k}</span><b>${v}</b></div>`).join("")}<div class="divider"></div><div class="between t15"><b>Toplam</b><b>+${F.num(r.awarded)}</b></div></div>` : ""}
        <div class="card tight"><div class="between"><span class="w800">Yeni bakiyen</span><span class="pts"><span class="coin"></span>${F.num(r.newBalance)}</span></div></div>
        ${r.eventId ? banner("used", "check", "Kullanıldı", "Bu etkinlikten puanını aldın. Bu bilgi yalnız senin hesabına aittir.") : banner("info", "info", "", "Kampüs QR'ları bekleme süresinden sonra yeniden puan verebilir.")}`;
    } else {
      const e = p.err, m = SCAN_ERR[e.error];
      if (m) body = `<div class="result"><div class="disc ${m[0]}">${ic(m[1], "xl")}</div><div class="h2">${m[2]}</div><div class="t15 ms">${m[3]}</div>${m[4] ? pill("used", "Kullanıldı", "check") : ""}</div>`;
      else if (e.status === 0) body = `<div class="result"><div class="disc err">${ic("wifioff", "xl")}</div><div class="h2">Bağlantı yok</div><div class="t15 ms">QR işlenmedi, puan eklenmedi. Bağlantın gelince tekrar dene.</div></div>${btn("Tekrar dene", "rescan", { icon: "refresh", attrs: `data-qr="${esc(p.qr)}"` })}`;
      else body = `<div class="result"><div class="disc err">${ic("alert", "xl")}</div><div class="h2">Tarama tamamlanmadı</div><div class="t15 ms">${esc(e.message)}</div></div>`;
    }
    return { nav: navbar("Tarama sonucu", "Kapat"), body: `<div class="screen-inner">${body}<div class="col" style="margin-top:auto">${btn("Tekrar tara", "back", { v: p.ok ? "ghost" : "", icon: "scan" })}${btn("Ana sayfaya dön", "home", { v: p.ok ? "" : "ghost" })}</div></div>` };
  };

  /* ---------- öğrenci: ödüller ve fişler ---------- */
  const rewardImg = { r1: "reward-meal", r2: "reward-laundry", r3: "kahve", r4: "reward-meal" };
  SCR.odul = (p, me) => {
    const rw = data("rewards", () => A.rewards());
    let list;
    if (rw.status === "loading") list = loadingCard(4);
    else if (!rw.data) list = errorCard(rw.error, "rewards", "Ödüller yüklenemedi");
    else list = rw.data.map((r) => {
      const lack = r.cost - me.balance;
      const action = r.stock <= 0 ? btn("Tükendi", "noop", { dis: true, v: "sm" }) : lack > 0 ? btn(`${F.num(lack)} puan eksik`, "noop", { dis: true, v: "sm" }) : btn(`Al · ${F.num(r.cost)}`, "buy", { v: "sm", attrs: `data-id="${r.id}"` });
      return `<div class="card tight"><div class="row" style="align-items:flex-start"><span class="reward-img"><img src="${IMG}${rewardImg[r.id] || "fis"}.png" alt=""></span><div class="grow col" style="gap:3px"><div class="h3">${esc(r.title)}</div><div class="t13 ms">${TYPE[r.type] || esc(r.type)} · ${r.stock > 0 ? `Stok: ${F.num(r.stock)}` : "Stok tükendi"}</div><div class="pts"><span class="coin"></span>${F.num(r.cost)} EcoPoint</div></div></div><div class="row" style="justify-content:flex-end">${action}</div></div>`;
    }).join("");
    return { tabs: true, body: `<div class="screen-inner"><div class="between"><div class="h1">Ödüller</div><button class="link" data-a="go" data-s="fislerim">${ic("ticket", "s")}Fişlerim</button></div>
      <div class="card tight"><div class="between"><span class="w800">Harcanabilir bakiyen</span><span class="pts"><span class="coin"></span>${F.num(me.balance)}</span></div><div class="t12 ms">Harcama haftalık yarış puanını ve seviyeni düşürmez.</div></div>${list}</div>` };
  };
  function buySheet(m, me) {
    const r = S().cache.rewards.data.find((x) => x.id === m.id);
    return `<div class="scrim" data-a="closeModal"><div class="sheet" data-stop="1" role="dialog" aria-modal="true" aria-label="Satın alma onayı">
      <div class="row"><span class="reward-img"><img src="${IMG}${rewardImg[r.id]}.png" alt=""></span><div class="h2">${esc(r.title)} alınsın mı?</div></div>
      <div class="breakdown"><div class="between t15"><span class="ms">Fiyat</span><b>${F.num(r.cost)} EcoPoint</b></div><div class="between t15"><span class="ms">Bakiyen</span><b>${F.num(me.balance)} → ${F.num(me.balance - r.cost)}</b></div></div>
      <div class="t13 ms">Haftalık yarış puanın değişmez.</div>
      ${m.error ? banner("err", m.error.status === 0 ? "wifioff" : "alert", m.error.status === 0 ? "Bağlantı yok" : m.error.error === "insufficient" ? "Bakiye yetersiz" : m.error.error === "out_of_stock" ? "Stok tükendi" : "Satın alınamadı", m.error.status === 0 ? "Puan harcanmadı. Tekrar dene." : "Puan harcanmadı.") : ""}
      ${btn(m.busy ? "Alınıyor…" : "Satın al", "confirmBuy", { busy: m.busy, dis: m.busy, attrs: `data-id="${r.id}"` })}${btn("Vazgeç", "closeModal", { v: "line", dis: m.busy })}</div></div>`;
  }
  SCR.odulBasari = (p) => ({ nav: navbar("Fiş alındı", "Ödüller"), body: `<div class="screen-inner"><div class="result"><img src="${IMG}fis.png" alt="" style="width:150px;height:150px"><div class="h2">Fişin hazır</div><div class="t15 ms">${esc(p.title)} Fişlerim'e eklendi. Kullanmak için görevliye fiş QR kodunu göster.</div></div>
      <div class="card tight"><div class="between"><span class="w800">Yeni bakiyen</span><span class="pts"><span class="coin"></span>${F.num(p.newBalance)}</span></div></div>
      ${btn("Fişi göster", "openVoucher", { icon: "qr", attrs: `data-id="${p.id}"` })}${btn("Ödüllere dön", "back", { v: "ghost" })}</div>` });
  SCR.fislerim = () => {
    const v = data("vouchers", () => A.vouchers());
    let body;
    if (v.status === "loading") body = loadingCard(2);
    else if (!v.data) body = errorCard(v.error, "vouchers", "Fişler yüklenemedi");
    else if (!v.data.length) body = `<div class="card result"><img src="${IMG}fis.png" alt="" style="width:110px;height:110px"><div class="h3">Henüz fişin yok</div><div class="t13 ms">EcoPoint'lerinle Ödüller'den fiş alabilirsin.</div>${btn("Ödüllere git", "tab", { attrs: 'data-s="odul"' })}</div>`;
    else body = v.data.slice().sort((a, b) => (a.status === b.status ? 0 : a.status === "active" ? -1 : 1)).map((x) => `<div class="card tight"><div class="row"><span class="reward-img"><img src="${IMG}${rewardImg[x.reward.id] || "fis"}.png" alt=""></span><div class="grow"><div class="h3 ell">${esc(x.reward.title)}</div><div class="t13 ms">${TYPE[x.reward.type] || esc(x.reward.type)}</div></div>${x.status === "active" ? pill("ok", "Aktif", "ticket") : pill("used", "Kullanıldı", "check")}</div>${x.status === "active" ? btn("Fişi göster", "openVoucher", { icon: "qr", attrs: `data-id="${x.id}"` }) : ""}</div>`).join("");
    return { nav: navbar("Fişlerim", "Geri", `<button class="icon-btn" data-a="refresh" data-k="vouchers" aria-label="Yenile">${v.refreshing ? '<span class="spin" style="color:var(--primary)"></span>' : ic("refresh")}</button>`), body: `<div class="screen-inner">${body}</div>` };
  };
  SCR.fis = (p) => {
    const v = data("vouchers", () => A.vouchers()), sess = S();
    if (v.status === "loading") return { nav: navbar("Fiş", "Fişlerim"), body: `<div class="screen-inner">${loadingCard(2)}</div>` };
    const x = v.data && v.data.find((i) => i.id === p.id);
    if (!x) return { nav: navbar("Fiş", "Fişlerim"), body: `<div class="screen-inner">${errorCard(v.error || { message: "Fiş bulunamadı." }, "vouchers")}</div>` };
    const prev = sess.lastVoucher[x.id];
    if (prev === "active" && x.status === "used") sess.changed["v" + x.id] = true;
    sess.lastVoucher[x.id] = x.status;
    const stale = v.status === "error";
    const head = `<div class="between"><div class="h2 ell">${esc(x.reward.title)}</div>${x.status === "active" ? pill("ok", "Aktif", "ticket") : pill("used", "Kullanıldı", "check")}</div>`;
    let body;
    if (x.status === "active") body = `${head}${banner("info", "info", "Fiş QR kodunu görevliye göster.", "Görevli onayladığında bu ekran kendiliğinden güncellenir.")}
      ${stale ? banner("warn", "wifioff", "Fiş durumu güncellenemedi", "Bağlantını kontrol et. QR'ı göstermeye devam edebilirsin.") : ""}
      <div style="padding-top:12px"><div class="qr"><span class="stamp">ÖRNEK · İŞLEVSİZ QR</span>${fakeQr(x.code)}<div class="t12 ms w800">Fiş kodu</div><div class="code-text mono">${esc(F.code(x.code))}</div></div></div>
      <div class="between t13"><span class="row ms" style="gap:6px">${v.refreshing ? '<span class="spin" style="width:14px;height:14px;border-width:2px"></span>Durum kontrol ediliyor…' : `Onay bekleniyor · son kontrol ${F.time(v.at || now())}`}</span><button class="link" data-a="refresh" data-k="vouchers">Yenile</button></div>`;
    else body = `${head}${sess.changed["v" + x.id] ? banner("ok", "check", "Görevli onayladı", "Fiş başka bir cihazda onaylandı; durum güncellendi.") : ""}
      <div class="result"><div class="disc used">${ic("check", "xl")}</div><div class="h2">Kullanıldı</div><div class="t15 ms">Bu fiş tekrar kullanılamaz. Onay sırasında ek puan düşülmedi.</div></div>
      <div class="qr" style="border-color:var(--used)"><div class="hidden-qr">${ic("lock", "l")}<br>QR gizlendi</div><div class="code-text mono" style="color:var(--used);text-decoration:line-through">${esc(F.code(x.code))}</div></div>`;
    return { nav: navbar(x.reward.title, "Fişlerim"), body: `<div class="screen-inner">${body}${btn("Fişlerime dön", "back", { v: "ghost" })}</div>` };
  };

  /* ---------- sıralama ve profil ---------- */
  SCR.siralama = (p, me) => {
    const scope = p.scope || "global", key = "lb:" + scope;
    const lb = data(key, () => A.leaderboard(scope)), comp = data("comp:global", () => A.competition("global"));
    const myId = me.user.publicId;
    let body;
    if (lb.status === "loading") body = loadingCard(8);
    else if (!lb.data) body = errorCard(lb.error, key, "Sıralama yüklenemedi");
    else {
      const rows = lb.data, mine = rows.find((r) => r.publicId === myId);
      const tie = mine && rows.filter((r) => r.rank === mine.rank).length;
      const pos = mine ? `<div class="card tight" aria-label="Konumun"><div class="between"><div><div class="t12 ms w800">SIRAN</div><div class="h1">${mine.rank}.</div></div><div style="text-align:right"><div class="t12 ms w800">HAFTALIK PUAN</div><div class="h2">${F.num(mine.points)}</div></div></div>
          <div class="t13 w800">${mine.gap == null ? (tie > 1 ? `Liderliği ${tie} kişi paylaşıyor` : "Liderdesin") : `${tie > 1 ? `Eşit · ${tie} kişi · ` : ""}Üstteki puana ${F.num(mine.gap)} puan`}</div></div>`
        : `<div class="card tight">${banner("info", "info", "Bu hafta listede değilsin", "İlk doğrulanmış kazanımın seni listeye taşır.")}</div>`;
      body = (lb.status === "error" ? banner("warn", "wifioff", "Güncellenemedi", "Son yüklenen sıralama gösteriliyor.") : "") + pos
        + (rows.length ? `<div class="list" style="padding:6px" role="list" aria-label="Haftalık sıralama">${rows.map((r) => personRow(r, rows, myId, { chev: true, flash: p.flash })).join("")}</div>`
          : `<div class="card result">${ic("sprout", "l")}<div class="h3">Bu hafta henüz kazanım yok</div><div class="t13 ms">İlk doğrulanmış aktivite listeyi başlatır.</div></div>`);
    }
    if (p.flash) setTimeout(() => { p.flash = null; }, 0);
    return { nav: navbar("Haftalık sıralama", "Geri", `<button class="icon-btn" data-a="refresh" data-k="${key}" aria-label="Yenile">${lb.refreshing ? '<span class="spin" style="color:var(--primary)"></span>' : ic("refresh")}</button>`),
      after: () => { if (!p.scrolled && lb.data) { const el = screenEl().querySelector('[data-me="1"]'); if (el) el.scrollIntoView({ block: "center" }); p.scrolled = true; } },
      body: `<div class="screen-inner tight" style="gap:12px">
        <div class="seg" role="group" aria-label="Kapsam"><button data-a="scope" data-v="global" aria-pressed="${scope === "global"}">Genel</button><button data-a="scope" data-v="faculty" aria-pressed="${scope === "faculty"}">Fakültem</button></div>
        <div class="t12 ms w800">${comp.data ? countdownWeek(comp.data.weekEndsAt) : ""}${scope === "faculty" ? " · Fakülte bilgin tanımlı değilse genel sıralama gösterilir." : ""}<br>Yalnız doğrulanmış kazanımlar sayılır; harcamalar sıralamayı düşürmez.</div>${body}</div>` };
  };
  SCR.profil = (p, me) => {
    const key = "prof:" + p.id, pr = data(key, () => A.profile(p.id));
    const own = p.id === me.user.publicId;
    let body;
    if (pr.status === "loading") body = `<div class="result">${skel(84, "84px")}${skel(22, "60%")}${skel(18, "40%")}</div>${loadingCard(5)}`;
    else if (!pr.data && pr.error && pr.error.status === 404) body = `<div class="result"><div class="disc info">${ic("user", "xl")}</div><div class="h2">Profil bulunamadı</div><div class="t15 ms">Bu öğrenci artık görüntülenemiyor.</div></div>${btn("Sıralamaya dön", "back")}`;
    else if (!pr.data) body = `<div class="result"><div class="disc err">${ic("alert", "xl")}</div><div class="h2">Profil yüklenemedi</div><div class="t15 ms">${pr.error.status === 0 ? "Bağlantını kontrol edip tekrar dene." : "Biraz sonra tekrar dene."}</div></div>${btn("Tekrar dene", "refresh", { icon: "refresh", attrs: `data-k="${key}"` })}${btn("Sıralamaya dön", "back", { v: "ghost" })}`;
    else {
      const d = pr.data;
      body = `${own ? banner("info", "info", "", "Diğer öğrenciler profilini böyle görür.") : ""}<div class="result"><span class="av lg ${colorOf(p.id)}" aria-hidden="true">${esc(initials(d.name))}</span><div class="h1">${esc(d.name)}</div>${pill("ok", `Bu hafta ${F.num(d.points)} puan`)}</div>
        <div class="h2">Son doğrulanmış aktiviteler</div>
        ${d.activities.length ? `<div class="list" role="list">${d.activities.map((a) => `<div class="item" role="listitem" style="align-items:center"><span class="grow w800 t15">${esc(a.title)}</span><span class="t13 ms">${F.date(a.createdAt)}</span></div>`).join("")}</div>`
          : `<div class="card result">${ic("sprout", "l")}<div class="h3">Henüz doğrulanmış aktivite yok</div><div class="t13 ms">İlk aktivite doğrulanınca burada görünür.</div></div>`}
        <div class="row t12 ms">${ic("shield", "s")}<span>Profilde yalnız görünen ad, haftalık puan ve son 5 doğrulanmış aktivite görünür.</span></div>`;
    }
    return { nav: navbar(own ? "Herkese açık profilin" : "Öğrenci profili", own && S().stack.length === 2 && S().stack[0].s === "hesabim" ? "Hesabım" : "Sıralama"), body: `<div class="screen-inner">${body}</div>` };
  };

  /* ---------- Dorm Wars ---------- */
  SCR.dorm = () => {
    const comp = data("comp:global", () => A.competition("global")), dorms = data("dorms", () => A.dorms());
    let mineCard = "", list = "";
    if (comp.status === "loading") mineCard = loadingCard(2);
    else if (!comp.data) mineCard = errorCard(comp.error, "comp:global");
    else if (!comp.data.dorm) mineCard = `<div class="card result"><div class="disc ok" style="width:64px;height:64px">${ic("building", "l")}</div><div class="h2">Henüz yurt seçmedin</div><div class="t15 ms">Yurdunu seçersen bundan sonraki doğrulanmış kazanımların yurduna da yazılır. Seçim bir kez yapılır.</div>${btn("Yurdunu seç", "go", { attrs: 'data-s="yurtSec"' })}</div>`;
    else {
      const d = comp.data.dorm, all = dorms.data || [d];
      mineCard = `<section class="card" style="border:2px solid var(--primary)" aria-label="Yurdun"><div class="between"><span class="t12 ms w900">YURDUN</span>${pill("used", "Seçimin kilitli", "lock")}</div><div class="h1">${esc(d.name)}</div>
        <div class="row" style="align-items:baseline;gap:6px"><span class="big-points" style="font-size:calc(34px*var(--k))">${avgText(all, all.find((x) => x.id === d.id) || d)}</span><span class="w800 ms">puan/kişi · yarış ölçüsü</span></div>
        ${d.points === 0 && d.average != null ? banner("info", "sprout", "Bu hafta henüz puan yok", "İlk doğrulanmış kazanım yurt sıralamasını başlatır.") : ""}
        <div class="grid2"><div class="stat"><span class="v">${d.rank && d.points ? d.rank + "." : "–"}</span><span class="k">Sıra</span></div><div class="stat"><span class="v">${!d.points ? "–" : d.gap == null ? (d.rank ? "Lider" : "–") : d.gap.toFixed(1).replace(".", ",")}</span><span class="k">${d.gap == null ? "Üstte yurt yok" : "Üstteki ortalamaya fark"}</span></div>
        <div class="stat"><span class="v">${F.num(d.points)}</span><span class="k">Toplam haftalık puan</span></div><div class="stat"><span class="v">${F.num(d.students)}</span><span class="k">Kayıtlı üye</span></div>
        <div class="stat"><span class="v">${F.num(comp.data.contribution)}</span><span class="k">Benim katkım</span></div></div>
        <div class="row t13 ms w800">${ic("clock", "s")}${countdownWeek(comp.data.weekEndsAt)}</div></section>`;
    }
    if (dorms.status === "loading") list = loadingCard(5);
    else if (!dorms.data) list = errorCard(dorms.error, "dorms", "Yurt sıralaması yüklenemedi");
    else {
      const mine = comp.data && comp.data.dorm && comp.data.dorm.id, ranked = dorms.data.filter((d) => d.rank != null), out = dorms.data.filter((d) => d.rank == null);
      list = `<div class="list" style="padding:6px" role="list" aria-label="Yurt sıralaması">${ranked.length ? ranked.map((d) => dormRow(d, dorms.data, d.id === mine)).join("") : `<div class="item">Bu hafta henüz yurt puanı yok.</div>`}
        ${out.length ? `<div class="t12 ms w900" style="padding:10px 8px 2px">YARIŞ DIŞI · KAYITLI ÜYE YOK</div>${out.map((d) => dormRow(d, dorms.data, d.id === mine)).join("")}` : ""}</div>`;
    }
    return { nav: navbar("Dorm Wars", "Geri", `<button class="icon-btn" data-a="refreshMany" data-k="comp:global,dorms" aria-label="Yenile">${ic("refresh")}</button>`), body: `<div class="screen-inner">${mineCard}
      ${comp.data ? `<div class="card tight">${winnersLine(comp.data.previousWinners, "dorms").replace('<div class="divider"></div>', "")}</div>` : ""}
      <div class="t12 ms">Yarış ölçüsü kişi başı ortalamadır: haftalık toplam ÷ kayıtlı üye. Yurt yarışı kampüs genelidir; fakülte seçimi yurtları değiştirmez.</div>${list}</div>` };
  };
  SCR.yurtSec = () => {
    const dorms = data("dorms", () => A.dorms()), sel = S().form && S().form.dorm;
    let body;
    if (dorms.status === "loading") body = loadingCard(5);
    else if (!dorms.data) body = errorCard(dorms.error, "dorms");
    else body = `<div class="col" role="radiogroup" aria-label="Yurtlar">${dorms.data.map((d) => `<button class="choice ${sel === d.id ? "on" : ""}" role="radio" aria-checked="${sel === d.id}" data-a="pickDorm" data-id="${d.id}"><span class="radio"></span><span class="grow"><span class="w800 t15">${esc(d.name)}</span><br><span class="t12 ms w800">${d.students ? `${F.num(d.students)} kayıtlı üye` : "Kayıtlı üye yok · şu an yarış dışı. Seçersen ilk üye olursun."}</span></span></button>`).join("")}</div>`;
    return { nav: navbar("Yurdunu seç", "Geri"), body: `<div class="screen-inner">${banner("warn", "lock", "Seçim bir kez yapılır", "Onayladıktan sonra yurdunu değiştiremezsin.")}${body}${btn("Devam", "go", { dis: !sel, attrs: 'data-s="yurtOnay"' })}</div>` };
  };
  SCR.yurtOnay = () => {
    if (!S().form || !S().form.dorm || !S().cache.dorms || !S().cache.dorms.data) return SCR.yurtSec();
    const sess = S(), d = sess.cache.dorms.data.find((x) => x.id === sess.form.dorm);
    return { nav: navbar("Onay", "Geri"), body: `<div class="screen-inner"><div class="result"><div class="disc warn">${ic("lock", "xl")}</div><div class="h2">${esc(d.name)} seçilsin mi?</div><div class="t15 ms">Bu seçim geri alınamaz. Bundan sonraki doğrulanmış kazanımların ${esc(d.name)} puanına katkı sağlar.${d.students ? "" : " Bu yurtta henüz üye yok; seçince yarışa katılır."}</div></div>
      ${sess.form.error ? banner("err", sess.form.error.status === 0 ? "wifioff" : "alert", sess.form.error.error === "dorm_locked" ? "Yurdun zaten kayıtlı" : sess.form.error.status === 0 ? "Bağlantı yok" : "Kaydedilemedi", sess.form.error.status === 0 ? "Seçim kaydedilmedi. Tekrar dene." : esc(sess.form.error.message)) : ""}
      <div class="col" style="margin-top:auto">${btn(sess.form.busy ? "Kaydediliyor…" : "Seç ve kilitle", "saveDorm", { busy: sess.form.busy, dis: sess.form.busy, icon: "lock" })}${btn("Vazgeç", "back", { v: "line", dis: sess.form.busy })}</div></div>` };
  };

  /* ---------- diğer öğrenci sekmeleri (mevcut ekranlar, bu turda değişmedi) ---------- */
  SCR.gorevler = () => {
    const a = data("activities", () => A.activities());
    return { tabs: true, body: `<div class="screen-inner"><div class="h1">Görevler</div>${pill("used", "Mevcut ekran · bu turda değişmedi")}
      ${a.data ? `<div class="list">${a.data.map((x) => `<div class="item" style="align-items:center"><span class="grow"><span class="w800">${esc(x.title)}</span><br><span class="t12 ms w800">${x.verification === "qr" ? "QR ile doğrulanır" : "Bildirim onaylanınca puan"}</span></span><span class="pts"><span class="coin"></span>+${x.points}</span></div>`).join("")}</div>` : a.status === "loading" ? loadingCard(4) : errorCard(a.error, "activities")}
      <div class="t12 ms">Arıza bildirimleri ayrı bir akıştır; etkinlik bildirimleriyle (çan) karışmaz.</div></div>` };
  };
  SCR.topluluk = () => ({ tabs: true, body: `<div class="screen-inner"><div class="h1">Topluluk</div>
    <button class="card tight" data-a="go" data-s="siralama" style="flex-direction:row;align-items:center"><img class="trophy" src="${IMG}kupa.png" alt=""><span class="grow"><span class="h3">Haftalık sıralama</span><br><span class="t13 ms">Genel ve fakülte sıralaması</span></span>${ic("cr")}</button>
    <button class="card tight" data-a="go" data-s="dorm" style="flex-direction:row;align-items:center"><span class="tile" style="width:34px;height:34px;border-radius:10px;background:#e5f1ff;color:#2a5f99;display:grid;place-items:center">${ic("building")}</span><span class="grow"><span class="h3">Dorm Wars</span><br><span class="t13 ms">Kişi başı yurt yarışı</span></span>${ic("cr")}</button>
    <div class="card tight"><div class="between"><span class="h3">Eco Sponsor</span>${pill("used", "Mevcut ekran")}</div><div class="t13 ms">Kampüs fidan hedefi · 1.240 / 2.000 EcoPoint</div></div>
    <div class="card tight"><div class="between"><span class="h3">Eco Lottery</span>${pill("used", "Mevcut ekran")}</div><div class="t13 ms">Bisiklet çekilişi · katılım 20 EcoPoint</div></div></div>` });
  SCR.gecmis = () => ({ nav: navbar("Puan geçmişi"), body: `<div class="screen-inner">${pill("used", "Mevcut ekran · bu turda değişmedi")}<div class="t15 ms">Puan geçmişi mevcut uygulamadaki gibi kalır. Haftalık puan, harcanabilir bakiye ve ömür boyu kazanım ayrı adlarla gösterilir.</div></div>` });

  /* ---------- organizatör ---------- */
  function phase(e) { const t = now(); return t >= Date.parse(e.endsAt) ? "ended" : t >= Date.parse(e.startsAt) ? "started" : "upcoming"; }
  const PH = { started: ["ok", "Devam ediyor", "play"], upcoming: ["info", "Yaklaşan", "clock"], ended: ["used", "Sona erdi", "check"] };
  SCR.orgHome = () => {
    const ev = data("events", () => A.events());
    let body;
    if (ev.status === "loading") body = loadingCard(3);
    else if (!ev.data) body = errorCard(ev.error, "events", "Etkinlikler yüklenemedi");
    else if (!ev.data.length) body = `<div class="card result"><img src="${IMG}logo.png" alt="" style="width:72px;height:72px"><div class="h2">Henüz etkinliğin yok</div><div class="t15 ms">İlk etkinliğini oluştur. QR'ı katılımcılara bu uygulamadan gösterirsin.</div>${btn("İlk etkinliğini oluştur", "newEvent", { icon: "plus" })}</div>`;
    else body = ["started", "upcoming", "ended"].map((ph) => {
      const items = ev.data.filter((e) => phase(e) === ph).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
      if (!items.length) return "";
      return `<div class="h2">${{ started: "Devam eden", upcoming: "Yaklaşan", ended: "Sona eren" }[ph]}</div>` + items.map((e) => `<button class="card tight" data-a="go" data-s="orgDetail" data-id="${e.id}" aria-label="${esc(`${e.title}, ${PH[ph][1]}, ${F.range(e.startsAt, e.endsAt)}, ${e.participants} katılımcı`)}">
        <div class="between"><span class="h3 ell">${esc(e.title)}</span>${pill(PH[ph][0], PH[ph][1], PH[ph][2])}</div>
        <div class="t13 ms w800">${F.range(e.startsAt, e.endsAt)} (Kıbrıs)</div>
        <div class="between t13"><span class="row" style="gap:5px">${ic("users", "s")}<b>${F.num(e.participants)} katılımcı</b></span><span class="ms">${ph === "started" ? `Bitişine ${F.dur(Date.parse(e.endsAt) - now())}` : ph === "upcoming" ? `Başlamasına ${F.dur(Date.parse(e.startsAt) - now())}` : ""}</span></div></button>`).join("");
    }).join("");
    return { tabs: true, body: `<div class="screen-inner"><div class="h1">Etkinliklerim</div>${ev.data && ev.data.length ? btn("Etkinlik oluştur", "newEvent", { icon: "plus" }) : ""}${body}</div>` };
  };
  function dayOptions() { const out = []; for (let i = 0; i < 8; i++) { const t = now() + i * 86400000; const iso = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(t)); out.push([iso, i === 0 ? "Bugün · " + F.day(t) : i === 1 ? "Yarın · " + F.day(t) : F.day(t)]); } return out; }
  const TIMES = (() => { const o = []; for (let h = 7; h < 24; h++) for (let m = 0; m < 60; m += 15) o.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`); return o; })();
  // Prototip Aralık ayı için +02:00 kullanır. Uygulamada saat dilimi dönüşümü Asia/Nicosia kuralıyla yapılmalı.
  const toIso = (d, t) => new Date(`${d}T${t}:00+02:00`).toISOString();
  SCR.orgCreate = () => {
    if (!S().form || !S().form.sd) S().form = newForm();
    const sess = S(), f = sess.form, types = data("activities", () => A.activities());
    const qrTypes = types.data ? types.data.filter((a) => a.verification === "qr") : [];
    const chosen = qrTypes.find((a) => a.code === f.code);
    const st = Date.parse(toIso(f.sd, f.st)), en = Date.parse(toIso(f.ed, f.et));
    const errs = {};
    if (f.tried && !f.code) errs.code = "Bir aktivite türü seç.";
    if (st >= en) errs.time = "Başlangıç, bitişten önce olmalı.";
    else if (en <= now()) errs.time = "Bitiş saati gelecekte olmalı.";
    const days = dayOptions();
    const sel = (id, val, opts, label) => `<select id="${id}" class="input ${errs.time && f.tried ? "bad" : ""}" data-f="${id}" aria-label="${label}">${opts.map(([v, l]) => `<option value="${v}" ${v === val ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    const timeOpts = TIMES.map((t) => [t, t]);
    return { nav: navbar("Etkinlik oluştur", "Vazgeç"), body: `<div class="screen-inner">
      <div class="field"><span class="lbl" id="tl">Aktivite türü</span>
        ${types.status === "loading" ? loadingCard(3) : !types.data ? errorCard(types.error, "activities", "Aktivite türleri yüklenemedi") : `<div class="col" role="radiogroup" aria-labelledby="tl">${qrTypes.map((a) => `<button class="choice ${f.code === a.code ? "on" : ""}" role="radio" aria-checked="${f.code === a.code}" data-a="pickType" data-id="${a.code}"><span class="radio"></span><span class="grow w800">${esc(a.title)}</span><span class="pts"><span class="coin"></span>${a.points}</span></button>`).join("")}</div>`}
        ${errs.code ? `<span class="err-text">${ic("alert", "s")}${errs.code}</span>` : `<span class="hint">Yalnız QR ile doğrulanan türler listelenir. Etkinlik adı seçilen türden gelir.</span>`}</div>
      <div class="field"><span class="lbl">Taban EcoPoint</span><div class="input ro" aria-label="Taban EcoPoint, salt okunur"><span class="row" style="gap:6px">${chosen ? `<span class="coin"></span><b>${chosen.points} EcoPoint</b>` : "Tür seçince görünür"}</span>${ic("lock")}</div><span class="hint">Puan seçilen türden gelir, değiştirilemez. Jackpot ve seri bonusu öğrenciye ayrıca eklenebilir.</span></div>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lbl" style="padding:0;margin-bottom:6px">Başlangıç (Kıbrıs saati)</legend><div class="grid2" style="grid-template-columns:1.6fr 1fr">${sel("sd", f.sd, days, "Başlangıç günü")}${sel("st", f.st, timeOpts, "Başlangıç saati")}</div></fieldset>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lbl" style="padding:0;margin-bottom:6px">Bitiş (Kıbrıs saati)</legend><div class="grid2" style="grid-template-columns:1.6fr 1fr">${sel("ed", f.ed, days, "Bitiş günü")}${sel("et", f.et, timeOpts, "Bitiş saati")}</div>
        ${errs.time ? `<span class="err-text" role="alert">${ic("alert", "s")}${errs.time}</span>` : `<span class="hint">Süre: ${F.dur(en - st)}. Başlangıç dahil, bitiş hariç.</span>`}</fieldset>
      ${banner("info", "info", "", "Aynı QR'ı tüm katılımcılar okutabilir. Her öğrenci bu etkinlikten bir kez puan alır.")}
      ${f.error ? banner("err", f.error.status === 0 ? "wifioff" : "alert", f.error.status === 0 ? "Bağlantı yok" : "Etkinlik oluşturulamadı", f.error.status === 0 ? "Etkinlik oluşturulmadı; seçimlerin korunuyor. Tekrar dene." : "Tarihleri ve aktivite türünü kontrol et.") : ""}
      ${btn(f.busy ? "Oluşturuluyor…" : "Oluştur ve QR'ı göster", "createEvent", { busy: f.busy, dis: f.busy })}
      ${btn("Vazgeç", "back", { v: "line", dis: f.busy })}</div>` };
  };
  function newForm() {
    // varsayılan: bir sonraki tam saat, 1 saat süre (Kıbrıs)
    const d = dayOptions()[0][0], h = Number(F.time(now() + HOUR).slice(0, 2));
    return { code: null, sd: d, st: `${String(Math.min(h, 22)).padStart(2, "0")}:00`, ed: d, et: `${String(Math.min(h + 1, 23)).padStart(2, "0")}:00`, tried: false, busy: false, error: null };
  }
  SCR.orgDetail = (p) => {
    const key = "event:" + p.id, ev = data(key, () => A.event(p.id));
    if (ev.status === "loading") return { nav: navbar("Etkinlik", "Etkinlikler"), body: `<div class="screen-inner">${skel(30, "60%")}${skel(280)}${skel(60)}</div>` };
    if (!ev.data) return { nav: navbar("Etkinlik", "Etkinlikler"), body: `<div class="screen-inner"><div class="result"><div class="disc err">${ic(ev.error.status === 0 ? "wifioff" : "alert", "xl")}</div><div class="h2">Etkinlik açılamadı</div><div class="t15 ms">${ev.error.status === 0 ? "Bağlantını kontrol edip tekrar dene." : ev.error.status === 404 ? "Etkinlik bulunamadı." : esc(ev.error.message)}</div></div>${btn("Tekrar dene", "refresh", { icon: "refresh", attrs: `data-k="${key}"` })}${btn("Etkinliklere dön", "back", { v: "ghost" })}</div>` };
    const e = ev.data, ph = phase(e);
    let main;
    if (ph === "upcoming") main = `<div class="card result"><div class="t12 ms w900">BAŞLAMASINA</div><div class="big-points" style="color:var(--info)">${F.dur(Date.parse(e.startsAt) - now())}</div><div class="qr" style="border-style:dashed"><div class="hidden-qr">${ic("lock", "l")}<br>QR, etkinlik ${F.time(e.startsAt)}'te başlayınca burada açılır.</div></div></div>`;
    else if (ph === "started") main = `<div style="padding-top:12px"><div class="qr"><span class="stamp">ÖRNEK · İŞLEVSİZ QR</span>${fakeQr(e.qr)}<div class="t13 ms w800">Öğrenciler EcoCampus › QR Tara ile okutur</div></div></div>
      <div class="row t13 ms">${ic("sun", "s")}<span>Bu ekran açıkken parlaklığı artır; ekran kararmaz.</span></div>`;
    else main = `${banner("used", "check", "Etkinlik sona erdi", "QR artık puan vermiyor.")}<div class="qr" style="border-color:var(--used)"><div class="hidden-qr">${ic("lock", "l")}<br>QR kapatıldı</div></div>`;
    return { nav: navbar(e.title, "Etkinlikler", `<button class="icon-btn" data-a="refresh" data-k="${key}" aria-label="Yenile">${ev.refreshing ? '<span class="spin" style="color:var(--primary)"></span>' : ic("refresh")}</button>`), body: `<div class="screen-inner tight" style="gap:12px">
      <div class="between">${pill(PH[ph][0], PH[ph][1], PH[ph][2])}<span class="t13 ms w800">${ph === "started" ? `${F.dur(Date.parse(e.endsAt) - now())} kaldı · ${F.time(e.endsAt)}'te kapanır` : ""}</span></div>
      <div class="h1">${esc(e.title)}</div><div class="t13 ms w800">${F.range(e.startsAt, e.endsAt)} (Kıbrıs)</div>
      ${main}
      <div class="card tight grid2"><div class="stat"><span class="v">${F.num(e.participants)}</span><span class="k">Katılımcı</span></div><div class="stat"><span class="v">Bir kez</span><span class="k">Öğrenci başına puan</span></div></div>
      ${ph !== "ended" ? `<div class="t12 ms">Aynı QR'ı birçok öğrenci okutur; ilk okutmadan sonra QR kapanmaz.</div>` : ""}</div>` };
  };

  /* ---------- görevli ---------- */
  SCR.staffHome = () => ({ tabs: true, body: `<div class="screen-inner"><div class="h1">Fiş kontrolü</div><div class="card result"><img src="${IMG}fis.png" alt="" style="width:130px;height:130px"><div class="h2">Öğrencinin fiş QR kodunu tara</div><div class="t15 ms">Tarama fişi kullanmaz. Önce ödülü kontrol eder, sonra onaylarsın.</div>${btn("Fiş tara", "go", { icon: "scan", attrs: 'data-s="staffScan"' })}</div></div>` });
  SCR.staffScan = () => ({ nav: navbar("Fiş tara", "Geri"), role: "staff", body: `<div class="screen-inner">${camGate("Öğrencinin fiş QR'ını çerçeveye getir")}<div class="t13 ms center">Önizlemede yalnız ödül adı, türü ve durumu görünür.</div></div>` });
  SCR.staffPreview = (p) => {
    const v = p.preview, active = v.status === "active";
    return { nav: navbar("Fiş kontrol", "Geri"), role: "staff", body: `<div class="screen-inner">
      <div class="card"><div>${active ? pill("ok", "Aktif · kullanılabilir", "ticket") : pill("err", "Kullanılmış", "x")}</div><div class="t12 ms w900">ÖDÜL</div><div class="h1">${esc(v.reward.title)}</div><div class="t15"><span class="ms">Tür:</span> <b>${TYPE[v.reward.type] || esc(v.reward.type)}</b></div></div>
      ${active ? `<div class="t13 ms">Ödülü verdikten sonra onayla. Onay geri alınamaz.</div>` : banner("err", "x", "Bu fiş kullanılmış", "Ödülü verme. Onay düğmesi bu fiş için kapalı.")}
      <div class="col" style="margin-top:auto">${active ? btn(p.busy ? "Onaylanıyor…" : "Kullanımı onayla", "confirmVoucher", { icon: "check", busy: p.busy, dis: p.busy }) + btn("İptal", "cancelVoucher", { v: "line", dis: p.busy }) : btn("Başka fiş tara", "rescanStaff", { icon: "scan" })}</div></div>` };
  };
  const STAFF_RES = {
    onay: ["ok", "check", "Kullanım onaylandı", "Ödülü verebilirsin. Bu fiş artık kullanılamaz. Onay öğrenciden ek puan düşmez."],
    iptal: ["used", "x", "İptal edildi", "Fiş kullanılmadı, öğrencide aktif kalır. Sunucuya istek gönderilmedi."],
    zaten: ["err", "alert", "Bu fiş az önce kullanıldı", "Başka bir görevli onaylamış olabilir. Ödülü verme."],
    yok: ["err", "alert", "Fiş bulunamadı", "Kod tanınmadı. Öğrenciden fiş ekranını yenilemesini iste ve tekrar tara."],
    yetki: ["err", "lock", "Bu işlem için yetkin yok", "Fiş onayı yalnız fiş görevlisi hesaplarında yapılır."],
    agTara: ["err", "wifioff", "Bağlantı yok", "Fiş kontrol edilemedi. Ödülü vermeden önce bağlantı gelince tekrar tara."],
    agOnay: ["warn", "wifioff", "Onay gönderilemedi", "Bağlantı kesildi; onayın kaydedilip kaydedilmediği belli değil. Ödülü vermeden önce fişi yeniden tara."],
  };
  SCR.staffResult = (p) => {
    const m = STAFF_RES[p.kind];
    return { nav: navbar("Fiş kontrol", "Kapat"), role: "staff", body: `<div class="screen-inner"><div class="result"><div class="disc ${m[0]}">${ic(m[1], "xl")}</div><div class="h2">${m[2]}</div>${p.title ? `<div class="h3">${esc(p.title)}</div>` : ""}<div class="t15 ms">${m[3]}</div></div>
      <div class="col" style="margin-top:auto">${btn(p.kind === "agOnay" ? "Fişi yeniden tara" : "Sıradaki fişi tara", "rescanStaff", { icon: "scan" })}${btn("Ana ekrana dön", "home", { v: "ghost" })}</div></div>` };
  };

  /* =====================================================================
     EYLEMLER
     ===================================================================== */
  const ACT = {
    go: (el) => go(el.dataset.s, el.dataset.id ? { id: el.dataset.id } : {}),
    back, home: () => tab(S().stack[0].s && ROOT[roleNow()] ? ROOT[roleNow()] : "home"),
    tab: (el) => tab(el.dataset.s),
    noop() {},
    refresh: (el) => { S().changed.notif = false; refresh(el.dataset.k); },
    refreshMany: (el) => el.dataset.k.split(",").forEach(refresh),
    profil: (el) => go("profil", { id: el.dataset.id }),
    scope: (el) => { top().p.scope = el.dataset.v; top().p.scrolled = false; render(); },
    closeModal: () => { ui.modal = null; render(); },
    login() {
      const s = S(); s.busy = true; render();
      setTimeout(() => { s.busy = false; s.authed = true; s.cache = {}; s.stack = [{ s: null, p: {} }]; render(true); }, 600);
    },
    register: () => { back(); toast("Hesabın oluşturuldu. Giriş yapabilirsin."); },
    askLogout: () => { ui.modal = { type: "logout" }; render(); },
    logout: () => { ui.modal = null; const s = S(); s.authed = false; s.cache = {}; s.stack = [{ s: "giris", p: {} }]; render(true); },
    relogin: () => { ui.modal = null; const s = S(); s.authed = false; s.cache = {}; s.stack = [{ s: "giris", p: {} }]; render(true); },
    askCam: () => { ui.modal = { type: "os" }; render(); },
    allowCam: () => { ui.modal = null; S().perm = "verildi"; render(); },
    denyCam: () => { ui.modal = null; S().perm = "reddedildi"; render(); },
    openSettings: () => { ui.modal = { type: "settings" }; render(); },
    settingsOn: () => { ui.modal = null; S().perm = "verildi"; render(); toast("Kamera izni açıldı."); },
    retryCam: () => toast("Kamera izni hâlâ kapalı. Ayarlar'dan açman gerekiyor."),
    torch: () => { S().torch = !S().torch; render(); },
    openNotif(el) {
      const id = el.dataset.id, ph = el.dataset.phase;
      ui.modal = { type: "notif", id };
      render();
      A.readNotification(id, ph).then(() => {
        const n = S().cache.notif; const it = n && n.data && n.data.items.find((i) => i.eventId === id && i.phase === ph);
        if (it && !it.read) { it.read = true; n.data.unreadCount = Math.max(0, n.data.unreadCount - 1); }
        render();
      }).catch((e) => {
        if (e.error === "phase_changed") { S().changed.notif = true; if (ui.modal) ui.modal.changed = true; refresh("notif"); }
        else if (e.error === "not_found") { refresh("notif"); }
        else if (e.status === 0) toast("Bağlantı yok. Okundu bilgisi kaydedilemedi.");
        render();
      });
    },
    notifScan: () => { ui.modal = null; tab("tara"); },
    rescan: (el) => { back(); doScan(el.dataset.qr); },
    buy: (el) => { ui.modal = { type: "buy", id: el.dataset.id }; render(); },
    confirmBuy(el) {
      const m = ui.modal; if (m.busy) return; m.busy = true; m.error = null; render();
      A.redeem(el.dataset.id).then((r) => {
        const title = S().cache.rewards.data.find((x) => x.id === el.dataset.id).title;
        ui.modal = null; drop("me", "rewards", "vouchers");
        go("odulBasari", { id: r.voucher.id, newBalance: r.newBalance, title });
      }).catch((e) => { m.busy = false; m.error = e; render(); });
    },
    openVoucher: (el) => { drop("vouchers"); go("fis", { id: el.dataset.id }); },
    pickDorm: (el) => { S().form = { dorm: el.dataset.id }; render(); },
    saveDorm() {
      const f = S().form; if (f.busy) return; f.busy = true; f.error = null; render();
      A.chooseDorm(f.dorm).then(() => { S().form = null; drop("comp", "dorms", "progress"); S().stack = S().stack.filter((x) => !["yurtSec", "yurtOnay"].includes(x.s)); render(true); toast("Yurdun kaydedildi ve kilitlendi."); })
        .catch((e) => { f.busy = false; f.error = e; render(); });
    },
    newEvent() { S().form = newForm(); go("orgCreate"); },
    pickType: (el) => { S().form.code = el.dataset.id; render(); },
    createEvent() {
      const f = S().form; if (f.busy) return; f.tried = true; f.error = null;
      const st = Date.parse(toIso(f.sd, f.st)), en = Date.parse(toIso(f.ed, f.et));
      if (!f.code || st >= en || en <= now()) { render(); return; }
      f.busy = true; render();
      A.createEvent({ activityCode: f.code, startsAt: toIso(f.sd, f.st), endsAt: toIso(f.ed, f.et) })
        .then((e) => { S().form = null; drop("events"); replace("orgDetail", { id: e.id }); toast("Etkinlik oluşturuldu."); })
        .catch((e) => { f.busy = false; f.error = e; render(); });
    },
    confirmVoucher() {
      const t = top(); if (t.p.busy) return; t.p.busy = true; render();
      const code = t.p.code, title = t.p.preview.reward.title;
      A.confirmVoucher(code).then(() => replace("staffResult", { kind: "onay", title }))
        .catch((e) => replace("staffResult", { kind: e.error === "already_used" ? "zaten" : e.status === 0 ? "agOnay" : e.status === 403 ? "yetki" : e.status === 404 ? "yok" : "agOnay", title }));
    },
    cancelVoucher: () => replace("staffResult", { kind: "iptal", title: top().p.preview.reward.title }),
    rescanStaff: () => { S().stack = [{ s: "staffHome", p: {} }, { s: "staffScan", p: {} }]; S().busy = false; render(true); },
  };
  function roleNow() { const me = S().cache.me; return me && me.data ? me.data.user.role : "student"; }

  function doScan(qr) {
    const sess = S();
    if (sess.busy) return;
    sess.busy = true; sess.busyText = "QR doğrulanıyor…"; render();
    A.scan(qr).then((r) => { sess.busy = false; if (r.eventId) sess.titles[r.eventId] = r.activity.title; drop("me", "myev", "progress", "comp", "lb", "notif", "dorms", "prof"); go("taraSonuc", { ok: r }); })
      .catch((e) => { sess.busy = false; go("taraSonuc", { err: e, qr }); });
  }
  function doStaffScan(code) {
    const sess = S();
    if (sess.busy) return;
    sess.busy = true; sess.busyText = "Fiş kontrol ediliyor…"; render();
    A.previewVoucher(code).then((v) => { sess.busy = false; go("staffPreview", { code, preview: v }); })
      .catch((e) => { sess.busy = false; go("staffResult", { kind: e.status === 404 ? "yok" : e.status === 403 ? "yetki" : "agTara" }); });
  }

  /* =====================================================================
     ÇİZİM
     ===================================================================== */
  function modalHtml(me) {
    const m = ui.modal; if (!m) return "";
    if (m.type === "expired") return `<div class="scrim mid"><div class="dialog" role="alertdialog" aria-modal="true" aria-label="Oturum sona erdi"><div class="h2">Oturumun sona erdi</div><div class="t15 ms">Güvenliğin için yeniden giriş yapman gerekiyor.</div>${btn("Giriş yap", "relogin")}</div></div>`;
    if (m.type === "logout") return `<div class="scrim mid" data-a="closeModal"><div class="dialog" data-stop="1" role="alertdialog" aria-modal="true" aria-label="Çıkış"><div class="h2">Çıkış yapılsın mı?</div><div class="t15 ms">Tekrar girmek için e-posta ve şifren gerekir.</div>${btn("Çıkış yap", "logout", { v: "danger" })}${btn("Vazgeç", "closeModal", { v: "line" })}</div></div>`;
    if (m.type === "os") return `<div class="scrim mid"><div class="os-dialog" role="alertdialog" aria-modal="true" aria-label="Kamera izni"><p><b>“EcoCampus” kameraya erişmek istiyor</b><br>QR kodlarını okumak için kamera kullanılır.</p><div class="os-btns"><button data-a="denyCam">İzin Verme</button><button data-a="allowCam">İzin Ver</button></div></div></div>`;
    if (m.type === "settings") return `<div class="scrim mid" data-a="closeModal"><div class="dialog" data-stop="1" role="dialog" aria-label="Telefon ayarları"><div class="t12 ms w900">TELEFON AYARLARI › ECOCAMPUS</div><div class="between"><span class="h3">Kamera</span><span class="pill used">Kapalı</span></div>${btn("Kamerayı aç ve uygulamaya dön", "settingsOn")}${btn("Kapat", "closeModal", { v: "line" })}</div></div>`;
    if (m.type === "notif") return notifSheet(m);
    if (m.type === "buy") return buySheet(m, me);
    return "";
  }
  function render(resetScroll) {
    const phone = document.getElementById("phone");
    phone.style.width = ui.width + 20 + "px";
    phone.classList.toggle("big", ui.big);
    const sess = S();
    let out;
    if (!sess.authed) { if (!["giris", "kayit"].includes(top().s)) sess.stack = [{ s: "giris", p: {} }]; out = SCR[top().s]({}, null); paint(out, null, resetScroll); return; }
    const me = data("me", () => A.me());
    if (me.status === "loading") { paint({ bare: true, body: `<div class="screen-inner" style="justify-content:center;align-items:center"><span class="spin lg"></span><div class="w800">Yetkin kontrol ediliyor…</div></div>` }, null, resetScroll); return; }
    if (!me.data) { paint({ bare: true, body: `<div class="screen-inner" style="justify-content:center">${errorCard(me.error, "me", "Hesap bilgisi alınamadı")}</div>` }, null, resetScroll); return; }
    const role = me.data.user.role;
    if (!sess.stack[0].s) sess.stack[0].s = ROOT[role];
    const cur = top();
    const allowed = { student: ["home", "gorevler", "tara", "odul", "topluluk", "bildirimler", "taraSonuc", "odulBasari", "fislerim", "fis", "siralama", "profil", "dorm", "yurtSec", "yurtOnay", "gecmis", "hesabim"], organizer: ["orgHome", "orgCreate", "orgDetail", "hesabim"], staff: ["staffHome", "staffScan", "staffPreview", "staffResult", "hesabim"] }[role];
    out = allowed.includes(cur.s) ? SCR[cur.s](cur.p || {}, me.data) : SCR.denied();
    paint(out, me.data, resetScroll);
  }
  function paint(out, me, resetScroll) {
    const sc = screenEl();
    const keep = sc.scrollTop;
    document.getElementById("chrome-top").innerHTML = out.nav || (out.bare ? "" : me ? appbar(me) : "");
    sc.innerHTML = out.body;
    document.getElementById("chrome-bottom").innerHTML = out.tabs && me ? tabbar(me.user.role) : "";
    document.getElementById("overlay").innerHTML = modalHtml(me) + (ui.toast ? `<div class="toast" role="status">${ic("check")}${esc(ui.toast.text)}</div>` : "");
    sc.scrollTop = resetScroll ? 0 : keep;
    if (out.after) out.after();
    document.getElementById("clock").textContent = F.time(now());
    renderPanel();
  }

  /* =====================================================================
     PROVA PANELİ (ürün dışı)
     ===================================================================== */
  function opt(label, a, pressed, data = "") { return `<button data-p="${a}" ${data} aria-pressed="${!!pressed}">${label}</button>`; }
  function renderPanel() {
    const el = document.getElementById("panel"); if (!el) return;
    const st = prova.state, onScan = top().s === "tara" && S().perm === "verildi", onStaff = top().s === "staffScan" && S().perm === "verildi";
    const evs = st.events.map((e) => { const ph = phase(e); return opt(`${e.title} · ${PH[ph][1].toLowerCase()}`, "qr", false, `data-v="${e.qr}"`); }).join("");
    const vs = st.vouchers.map((v) => { const r = st.rewards.find((x) => x.id === v.rewardId); return opt(`${ACCOUNTS[v.owner] || v.owner} · ${r.title} · ${v.code.length} kr.${v.status === "used" ? " (kullanılmış)" : ""}`, "code", false, `data-v="${v.code}"`); }).join("");
    el.innerHTML = `<h2>Prova kontrolleri · ürün ekranı değildir</h2>
      <div class="note">Bu panel yalnız prova içindir. Telefondaki ekranlar ürün tasarımıdır. Her hesap kendi ekranını ayrı bir telefon gibi saklar.</div>
      <h3>Telefondaki hesap</h3><div class="opts">${Object.keys(ACCOUNTS).map((k) => opt(ACCOUNTS[k], "acct", ui.key === k, `data-v="${k}"`)).join("")}</div>
      <h3>Saat (Kıbrıs)</h3><div class="clock">${F.day(st.now)} · ${F.time(st.now)} · Hafta ${st.week}</div>
      <div class="opts">${opt("+15 dk", "adv", false, 'data-v="15"')}${opt("+1 saat", "adv", false, 'data-v="60"')}${opt("Ağaç dikimini başlat", "startTree")}${opt("Haftayı bitir (Pzt 00.00)", "endWeek")}</div>
      <h3>Öğrenci kamerasına göster</h3><div class="note">${onScan ? "Kamera açık: bir QR seç." : "Önce öğrenci hesabında QR Tara'yı açıp kamera iznini ver."}</div>
      <div class="opts">${evs}${opt("Kampüs · plastik şişe", "qr", false, 'data-v="ECO-RECYCLE-001"')}${opt("Kampüs · kapak (günlük sınır)", "qr", false, 'data-v="ECO-CAPS-001"')}${opt("Geçersiz QR", "qr", false, 'data-v="MENU-KAFETERYA"')}</div>
      <h3>Görevli kamerasına göster</h3><div class="note">${onStaff ? "Kamera açık: bir fiş seç." : "Önce görevli hesabında Fiş tara'yı açıp kamera iznini ver."}</div>
      <div class="opts">${vs}${opt("Geçersiz kod", "code", false, 'data-v="ZZZZ0000"')}</div>
      <h3>Ağ</h3><div class="opts">${opt("Normal", "net", st.net === "normal", 'data-v="normal"')}${opt("Yavaş (yükleme durumları)", "net", st.net === "yavas", 'data-v="yavas"')}${opt("Kesik", "net", st.net === "kesik", 'data-v="kesik"')}</div>
      <h3>Senaryolar</h3>
      <div class="note">Sıralama örneği</div><div class="opts">${opt("Normal", "board", st.boardScenario === "normal", 'data-v="normal"')}${opt("İki birinci", "board", st.boardScenario === "ikiBirinci", 'data-v="ikiBirinci"')}${opt("Az kişi (2)", "board", st.boardScenario === "azKisi", 'data-v="azKisi"')}${opt("Diğer puanlar değişsin", "nudge")}</div>
      <div class="note">Geçen haftanın kazananları</div><div class="opts">${opt("Tek", "win", false, 'data-v="tek"')}${opt("Eşit iki lider", "win", false, 'data-v="esit"')}${opt("Kazanan yok", "win", false, 'data-v="yok"')}</div>
      <div class="note">Profil yanıtı (sonraki açılış)</div><div class="opts">${["normal", "bos", "yok", "hata"].map((v) => opt({ normal: "Normal", bos: "Aktivite yok", yok: "404 bulunamadı", hata: "Hata" }[v], "prof", st.profileMode === v, `data-v="${v}"`)).join("")}</div>
      <div class="opts">${opt("Okuma sırasında aşama değişsin", "race", st.phaseRace)}${opt("Rozet testi: 120 okunmamış", "badge", ui.badgeOverride)}${opt("Organizatörün etkinliği yok", "orgEmpty", st.orgEmpty)}</div>
      <div class="opts">${opt("Sonraki istekte oturum dolsun", "expire", st.expireNext)}${opt("Organizatörle fiş tarama aç (yetkisiz)", "deny")}${opt("Kamera iznini sıfırla", "perm")}${opt("Uygulamayı yeniden aç", "reopen")}</div>
      <h3>Ekran</h3><div class="opts">${[360, 390, 430].map((w) => opt(w + " px", "width", ui.width === w, `data-v="${w}"`)).join("")}${opt("Büyük yazı (%130)", "big", ui.big)}</div>
      <div class="opts">${opt("Tümünü sıfırla", "reset")}</div>
      <h3>API çağrıları (sahte, v1 yolları)</h3><div class="log" aria-live="off">${ui.log.map(esc).join("\n") || "Henüz çağrı yok."}</div>`;
  }
  const PANEL = {
    acct(v) { ui.key = v; ui.modal = null; const s = S(); if (s.authed) refreshAll(s); render(); },
    adv(v) { prova.advance(Number(v) * MIN); refreshAll(); render(); },
    startTree() { prova.startTree(); refreshAll(); render(); },
    endWeek() { prova.endWeek(); Object.values(ui.sess).forEach((s) => (s.cache = {})); render(); },
    qr(v) { if (!(top().s === "tara" && S().perm === "verildi")) return note("Önce öğrenci hesabında QR Tara ekranını açıp kamera iznini ver."); doScan(v); },
    code(v) { if (!(top().s === "staffScan" && S().perm === "verildi")) return note("Önce görevli hesabında Fiş tara ekranını açıp kamera iznini ver."); doStaffScan(v); },
    net(v) { prova.state.net = v; render(); },
    board(v) { prova.state.boardScenario = v; refreshAll(); render(); },
    nudge() { prova.nudgeScores(); render(); note("Puanlar sunucuda değişti. Telefonda Yenile'ye bas."); },
    win(v) { prova.winners(v); refreshAll(); render(); },
    prof(v) { prova.state.profileMode = v; drop("prof"); render(); },
    race() { prova.state.phaseRace = !prova.state.phaseRace; render(); },
    badge() { ui.badgeOverride = !ui.badgeOverride; render(); },
    orgEmpty() { prova.state.orgEmpty = !prova.state.orgEmpty; drop("events", "event"); render(); },
    expire() { prova.state.expireNext = !prova.state.expireNext; render(); },
    deny() { ui.key = "ORG"; S().stack.push({ s: "staffScan", p: {} }); render(true); },
    perm() { S().perm = "sorulmadi"; render(); },
    reopen() { const s = S(); s.cache = {}; s.stack = [{ s: null, p: {} }]; s.busy = false; render(true); },
    width(v) { ui.width = Number(v); render(); },
    big() { ui.big = !ui.big; render(); },
    reset() { prova.reset(); ui.sess = {}; ui.modal = null; ui.log = []; ui.seenAlerts = {}; ui.badgeOverride = false; render(true); },
  };
  function note(t) { ui.log.unshift("Prova: " + t); renderPanel(); }

  /* ---------- olay bağlama ---------- */
  document.addEventListener("click", (ev) => {
    const p = ev.target.closest("[data-p]");
    if (p) { PANEL[p.dataset.p](p.dataset.v); return; }
    const a = ev.target.closest("[data-a]");
    if (!a || !document.getElementById("phone").contains(a)) return;
    if (a.dataset.a === "closeModal" && ev.target.closest("[data-stop]") && !ev.target.closest('button[data-a="closeModal"]')) return;
    if (a.disabled) return;
    ACT[a.dataset.a](a);
  });
  document.addEventListener("change", (ev) => {
    const f = ev.target.dataset && ev.target.dataset.f;
    if (f && S().form) { S().form[f] = ev.target.value; render(); }
  });
  // uygulama ön plandayken: fiş ekranı 3 sn'de, bildirimler 30 sn'de bir yenilenir (prototipte gerçek zaman)
  setInterval(() => { if (top().s === "fis" && S().cache.vouchers && !S().cache.vouchers.refreshing) refresh("vouchers"); if (top().s === "orgDetail") { const k = "event:" + top().p.id; if (S().cache[k] && !S().cache[k].refreshing) refresh(k); } }, 3000);
  setInterval(() => { if (S().authed && S().cache.notif && roleNow() === "student") refresh("notif"); }, 30000);

  /* ---------- derin bağlantı: prototip.html#oturum=A&ekran=siralama&genislik=360 ---------- */
  function boot() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get("genislik")) ui.width = Number(h.get("genislik"));
    if (h.get("buyuk")) ui.big = true;
    if (h.get("oturum") && ACCOUNTS[h.get("oturum")]) ui.key = h.get("oturum");
    if (h.get("ag")) prova.state.net = h.get("ag");
    if (h.get("cikis")) { S().authed = false; S().stack = [{ s: "giris", p: {} }]; }
    if (h.get("izin")) S().perm = h.get("izin");
    const e = h.get("ekran");
    if (e) {
      const tabs = ["home", "gorevler", "tara", "odul", "topluluk", "orgHome", "staffHome", "hesabim"];
      if (tabs.includes(e)) S().stack = [{ s: e, p: {} }];
      else S().stack.push({ s: e, p: h.get("id") ? { id: h.get("id") } : {} });
    }
    render(true);
  }
  window.ECUI = { ui, render, PANEL, ACT, S };
  boot();
})();

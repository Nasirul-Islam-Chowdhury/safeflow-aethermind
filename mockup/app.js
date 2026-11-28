// Round 1 static prototype. Renders mock data only; nothing here is a real calculation or decision.
// In the product every panel is filled from the backend API (see docs/PLATFORM_PLAN.md).
(function () {
  const M = window.SAFEFLOW_MOCK;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const STILL = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const byId = (list, id) => list.find((x) => x.id === id);
  const TONE = { VALID: "go", OK: "go", Delivered: "go", Stored: "go", Dispatched: "go", OUT: "info", IN: "info",
    EXPIRING: "caution", LOW: "caution", "At risk": "caution", WARNING: "caution", "Waiting to load": "caution",
    EXPIRED: "stop", CRITICAL: "stop", Held: "stop", HELD: "stop", "Held at gate": "stop", INFO: "info" };
  const tone = (k) => TONE[k] || "info";
  const badge = (text, t) => `<span class="badge ${t || tone(text)}">${esc(text)}</span>`;
  const DUR = 9000, VIEWS = ["overview", "gate", "review"];
  const TITLES = { overview: "Command centre", gate: "Gate log", review: "Daily review" };
  let D = null, idx = 0, cur = "overview", board = "inbound", gate = "ALL", open = null, auto = null, typing = null, lastQ = 0;

  // The state at step i is the starting data with steps 1..i applied in order.
  function stateAt(i) {
    const d = JSON.parse(JSON.stringify(M.factory));
    for (let k = 1; k <= i; k++) if (M.steps[k].apply) M.steps[k].apply(d);
    return d;
  }
  const zoneName = (id) => byId(D.zones, id).name;

  // ================================================================ indicators
  function spark(arr) {
    const w = 68, h = 24, min = Math.min(...arr), max = Math.max(...arr), r = max - min || 1;
    const pts = arr.map((v, i) => [(i / (arr.length - 1)) * w, h - 3 - ((v - min) / r) * (h - 6)]);
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="var(--text-3)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${w}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="3" fill="var(--tone)"/></svg>`;
  }
  function drawKpis() {
    const k = D.kpi, held = D.vehicles.filter((v) => v.licence === "EXPIRED").length;
    const low = D.inventory.filter((p) => p.status === "LOW").length, crit = D.inventory.filter((p) => p.status === "CRITICAL").length;
    const risk = D.outbound.filter((s) => s.status === "At risk").length;
    const items = [
      ["Vehicles on site", k.vehicles, held ? "stop" : "go", held ? `${held} held at gate` : "All cleared at gate", ""],
      ["In today", k.inbound, "info", `${D.inbound.filter((x) => !["Scheduled", "Stored"].includes(x.status)).length} being handled now`, ""],
      ["Out today", k.outbound, "info", "Since 06:00", spark(D.trend.outbound)],
      ["Pending deliveries", k.pending, risk ? "caution" : "go", risk ? `${risk} at risk` : "All on schedule", ""],
      ["Stock level", `${k.stock}<small>%</small>`, crit ? "stop" : low ? "caution" : "go", `${low} low, ${crit} critical`, spark(D.trend.stock)],
      ["Dispatched today", esc(k.value), "info", "Demo data", ""]
    ];
    $("kpis").innerHTML = items.map(([l, v, t, sub, sp]) => `<div class="kpi ${t}"><div class="kpi-l">${l}</div><div class="kpi-row"><div class="kpi-v">${v}</div>${sp}</div><div class="kpi-s"><i class="dot"></i>${sub}</div></div>`).join("");
  }

  // ================================================================ site flow map
  function zoneMark(z) {
    const gateZ = z.kind === "GATE", w = gateZ ? 132 : 168, h = 92, vs = D.vehicles.filter((v) => v.at === z.id);
    const shown = vs.slice(0, vs.length > 3 ? 2 : 3);
    let chips = shown.map((v, i) => { const t = v.licence === "EXPIRED" ? "stop" : v.licence === "EXPIRING" ? "caution" : "";
      return `<g class="chip ${t}" data-open="vehicle:${v.id}" tabindex="0" role="button" aria-label="${v.id} ${esc(v.type)}, ${esc(v.state)}" transform="translate(${12 + i * 49} 60)"><rect width="45" height="21" rx="10.5"/><text x="22.5" y="14.5" text-anchor="middle">${v.id}</text></g>`; }).join("");
    if (vs.length > shown.length) chips += `<text class="more" x="${12 + shown.length * 49 + 4}" y="74.5">+${vs.length - shown.length}</text>`;
    if (!vs.length) chips = `<text class="more" x="12" y="74.5">No vehicles</text>`;
    const side = gateZ ? `<text class="z-num" x="${w - 12}" y="34" text-anchor="end">${z.count}</text><text class="z-kind" x="${w - 12}" y="48" text-anchor="end">${z.dir} TODAY</text>`
      : `<text class="z-num sm" x="${w - 12}" y="29" text-anchor="end">${z.fill}%</text><rect x="12" y="45" width="${w - 24}" height="3.5" rx="1.75" class="z-track"/><rect x="12" y="45" width="${((w - 24) * z.fill) / 100}" height="3.5" rx="1.75" class="z-fill ${z.kind === "WAREHOUSE" && z.fill < 40 ? "caution" : ""}"/>`;
    return `<g class="zone ${z.kind.toLowerCase()}${gateZ ? " " + z.dir.toLowerCase() : ""}${open === "zone:" + z.id ? " sel" : ""}" data-open="zone:${z.id}" tabindex="0" role="button" aria-label="${esc(z.name)}" transform="translate(${z.x - w / 2} ${z.y - h / 2})">
      <rect class="z-box" width="${w}" height="${h}" rx="11"/><text x="12" y="24" class="z-name">${esc(z.name)}</text>${gateZ ? "" : `<text x="12" y="38" class="z-kind">${z.kind}</text>`}${side}${chips}</g>`;
  }
  let S3 = null;
  function drawMap() {
    if (S3 === null) { S3 = (window.SafeFlowSite3D && window.SafeFlowSite3D($("site3d"))) || false; if (S3) $("site3d").parentNode.classList.add("is3d"); }
    if (S3) return S3.update(D);
    $("site-map").innerHTML = `${D.links.map((l) => `<path class="lk" d="${l.d}" stroke-width="${l.w}"/><path class="lk-dash" d="${l.d}"/>`).join("")}${D.zones.map(zoneMark).join("")}`;
  }

  // ================================================================ lists
  function drawAttention() {
    const order = ["CRITICAL", "WARNING", "INFO"], list = D.attention.slice().sort((a, b) => order.indexOf(a.sev) - order.indexOf(b.sev));
    $("att-count").textContent = list.length ? `${list.length} open` : "";
    $("attention").innerHTML = list.length ? list.map((a) => `<li class="alert ${tone(a.sev)}"><div><span class="sev">${a.sev} · ${esc(a.module).toUpperCase()}</span>
      <h3>${esc(a.what)}</h3><dl><dt>Why</dt><dd>${esc(a.why)}</dd><dt>Do</dt><dd>${esc(a.action)}</dd></dl><button class="link" data-open="${a.ref}">Open details →</button></div></li>`).join("")
      : '<li class="calm go"><i class="dot"></i>All clear. Nothing needs your attention.</li>';
  }
  function table(head, rows) { return `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`; }
  function drawBoard() {
    document.querySelectorAll("#board-tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.board === board)));
    if (board === "inventory") {
      $("board").innerHTML = table(["Product", "Category", "Warehouse", "On hand", "Level", "Status"], D.inventory.map((p) => `<tr data-open="zone:${p.wh}" tabindex="0"><td><b>${esc(p.name)}</b><small>${p.sku}</small></td><td>${p.cat}</td><td>${zoneName(p.wh)}</td><td class="n">${p.qty}</td>
        <td><span class="lvl ${p.level < 30 ? "stop" : p.level < 45 ? "caution" : ""}"><i style="width:${p.level}%"></i></span></td><td>${badge(p.status)}<small>${esc(p.note)}</small></td></tr>`));
      return;
    }
    const inb = board === "inbound";
    $("board").innerHTML = table([inb ? "Shipment" : "Delivery", "Vehicle", "Product", "Qty", inb ? "From" : "To", "Time", "Status"],
      D[board].map((s) => `<tr ${s.vehicle ? `data-open="vehicle:${s.vehicle}" tabindex="0"` : ""}><td><b>${s.id}</b><small>${esc(s.party)}</small></td><td>${s.vehicle || "—"}</td><td>${esc(s.product)}</td><td class="n">${s.qty}</td><td>${s.country}</td><td class="n">${s.time}</td><td>${badge(s.status)}</td></tr>`));
  }
  function drawLog() {
    const tn = { Compliance: "stop", Inventory: "caution", "Gate in": "info", "Gate out": "go", Delivery: "go" };
    $("site-log").innerHTML = D.timeline.slice(0, 9).map(([t, k, m]) => `<li><time>${t}</time><i class="dot ${tn[k] || "info"}"></i><span><b>${k}</b> ${esc(m)}</span></li>`).join("");
  }
  function drawTrade() {
    const col = (title, rows) => { const max = Math.max(...rows.map((r) => r[1])); return `<div><div class="eyebrow">${title}</div>${rows.map(([c, n]) => `<div class="tr-row"><span>${c}</span><span class="tr-bar"><i style="width:${(n / max) * 100}%"></i></span><b>${n}</b></div>`).join("")}</div>`; };
    $("trade").innerHTML = col("Imports from", D.trade.imports) + col("Exports to", D.trade.exports);
  }
  function drawGate() {
    document.querySelectorAll("#gate-tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.gate === gate)));
    const rows = D.gatelog.filter((g) => gate === "ALL" || g.dir === gate);
    $("gate-board").innerHTML = rows.length ? table(["Time", "Direction", "Vehicle", "Company", "Cargo", "Gate", "Licence check"], rows.map((g) => `<tr><td class="n">${g.t}</td><td>${badge(g.dir, g.dir === "HELD" ? "stop" : g.dir === "OUT" ? "go" : "info")}</td><td><b>${g.vehicle}</b></td><td>${esc(g.company)}</td><td>${esc(g.cargo)}</td><td>${g.gate}</td><td>${badge(g.check)}</td></tr>`))
      : '<p class="empty-row">No vehicles in this group today.</p>';
  }

  // ================================================================ review
  function drawReview() {
    const R = D.review, el = $("c-flow"), W = Math.max(el.clientWidth, 280), H = 240, l = 30, r = 12, t = 16, b = 26, max = 5;
    const step = (W - l - r) / R.hours.length, bw = Math.min(step * 0.3, 18), y = (v) => t + (1 - v / max) * (H - t - b);
    const grid = [0, max].map((v) => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(255,255,255,.07)"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("");
    const bars = R.hours.map((h, i) => { const cx = l + step * (i + 0.5);
      return `<rect x="${cx - bw - 1.5}" y="${y(R.vin[i])}" width="${bw}" height="${y(0) - y(R.vin[i])}" rx="2" fill="#ECEEF1"><title>${h}:00 · ${R.vin[i]} in</title></rect>
        <rect x="${cx + 1.5}" y="${y(R.vout[i])}" width="${bw}" height="${y(0) - y(R.vout[i])}" rx="2" fill="#666D78"><title>${h}:00 · ${R.vout[i]} out</title></rect><text x="${cx}" y="${H - 6}" text-anchor="middle">${h}</text>`; }).join("");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vehicles in and out by hour">${grid}${bars}</svg>`;
    const goods = (rows) => rows.map(([n, q, c]) => `<li><b>${esc(n)}</b><span>${c}</span><em>${q}</em></li>`).join("");
    $("g-in").innerHTML = goods(R.received); $("g-out").innerHTML = goods(R.dispatched);
    $("mgr").innerHTML = R.managers.map(([n, a, d]) => `<div class="mgr"><div><span>${esc(n)}</span><b>${d}<small> / ${a}</small></b></div><span class="tr-bar"><i style="width:${(d / a) * 100}%"></i></span></div>`).join("");
    $("stats").innerHTML = R.stats.map(([v, lab]) => `<div><b>${esc(v)}</b>${lab}</div>`).join("");
  }

  // ================================================================ detail sheet
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  function sheetHtml() {
    const [kind, id] = open.split(":");
    if (kind === "vehicle") {
      const v = byId(D.vehicles, id);
      if (!v) return null;
      return [`${esc(v.type)} · ${esc(v.company)}`, `${v.id} <small>${esc(v.reg)}</small>`, `
        <div class="sh-badges">${badge(v.state)}${badge("Licence " + v.licence.toLowerCase(), tone(v.licence))}</div>
        <dl class="sh-dl">${row("Location", zoneName(v.at))}${row(v.since === "Fleet" ? "Belongs to" : "On site since", v.since === "Fleet" ? "Factory fleet" : v.since)}${row("Cargo", esc(v.cargo))}${v.ship ? row("Shipment", v.ship) : ""}${row("Driver", esc(v.driver))}
          ${row(v.type === "Forklift" ? "Inspection" : v.licence === "EXPIRED" ? "Licence expired" : "Licence valid to", esc(v.expires))}${row("Responsible", esc(D.managers[v.manager]))}</dl>
        ${v.licence === "EXPIRED" ? '<p class="sh-note stop">Entry is blocked until a valid licence is on record. The gate check runs before a vehicle is let in.</p>' : ""}`];
    }
    const z = byId(D.zones, id), vs = D.vehicles.filter((v) => v.at === id), stock = D.inventory.filter((p) => p.wh === id), heading = D.inbound.filter((s) => s.to === id && s.status !== "Stored");
    const log = D.gatelog.filter((g) => g.gate === z.name).slice(0, 5);
    return [z.kind === "GATE" ? `Gate · ${z.dir.toLowerCase()}` : z.kind.charAt(0) + z.kind.slice(1).toLowerCase(), esc(z.name), `
      <div class="sh-stats">${z.kind === "GATE" ? `<div><b>${z.count}</b>Vehicles ${z.dir.toLowerCase()} today</div>` : `<div><b>${z.fill}%</b>${z.kind === "WAREHOUSE" ? "Space used" : "Utilisation"}</div>`}<div><b>${vs.length}</b>Vehicles here now</div></div>
      <h3>Vehicles here</h3><ul class="sh-list">${vs.length ? vs.map((v) => `<li data-open="vehicle:${v.id}" tabindex="0"><b>${v.id}</b><span>${esc(v.type)} · ${esc(v.state)}</span>${v.licence !== "VALID" ? badge(v.licence) : ""}</li>`).join("") : "<li class='none'>None right now</li>"}</ul>
      ${stock.length ? `<h3>Stock held here</h3><ul class="sh-list">${stock.map((p) => `<li><b>${esc(p.name)}</b><span>${p.qty} · ${esc(p.note)}</span>${p.status !== "OK" ? badge(p.status) : ""}</li>`).join("")}</ul>` : ""}
      ${heading.length ? `<h3>Inbound heading here</h3><ul class="sh-list">${heading.map((s) => `<li ${s.vehicle ? `data-open="vehicle:${s.vehicle}" tabindex="0"` : ""}><b>${s.id}</b><span>${esc(s.product)} · ${s.qty}</span>${badge(s.status)}</li>`).join("")}</ul>` : ""}
      ${log.length ? `<h3>Latest through this gate</h3><ul class="sh-list">${log.map((g) => `<li><b>${g.t}</b><span>${g.vehicle} · ${esc(g.cargo)}</span>${badge(g.dir, g.dir === "HELD" ? "stop" : "info")}</li>`).join("")}</ul>` : ""}`];
  }
  function drawSheet() {
    const el = $("sheet"), parts = open && sheetHtml();
    if (!parts) { open = null; el.classList.remove("on"); return; }
    el.innerHTML = `<header><div><div class="eyebrow">${parts[0]}</div><h2>${parts[1]}</h2></div><button class="x" data-close aria-label="Close details">×</button></header><div class="sh-body">${parts[2]}</div>`;
    el.classList.add("on");
  }
  function openRef(ref) { open = ref; drawSheet(); drawMap(); }

  // ================================================================ assistant (canned; the real one runs read-only queries)
  const QA = [
    { q: "How many deliveries are pending?", src: ["shipments"], a: () => { const r = D.outbound.filter((s) => s.status === "At risk"); return `${D.kpi.pending} deliveries are pending today. ${r.length ? `${r.map((s) => s.id).join(", ")} is at risk of missing its dispatch time.` : "All of them are on schedule."}`; } },
    { q: "Which products are low in stock?", src: ["stock_batches", "products"], a: () => { const l = D.inventory.filter((p) => p.status !== "OK"); return l.length ? l.map((p) => `${p.name}: ${p.qty} (${p.status.toLowerCase()}).`).join(" ") : "Nothing is below its reorder level."; } },
    { q: "Any vehicle with a licence problem?", src: ["vehicles", "compliance_documents"], a: () => { const l = D.vehicles.filter((v) => v.licence !== "VALID"); return l.length ? l.map((v) => `${v.id} (${v.company}): licence ${v.licence === "EXPIRED" ? "expired on" : "expires on"} ${v.expires}${v.licence === "EXPIRED" ? ", held at the gate" : ""}.`).join(" ") : "Every vehicle on site has a valid licence."; } },
    { q: "What is arriving from China?", src: ["shipments"], a: () => D.inbound.filter((s) => s.country === "China").map((s) => `${s.id}: ${s.product}, ${s.qty}, status ${s.status.toLowerCase()}.`).join(" ") },
    { q: "Which country got the most exports?", src: ["shipments"], a: () => { const t = D.trade.exports.slice().sort((a, b) => b[1] - a[1])[0]; return `${t[0]}, with ${t[1]} shipments this month.`; } },
    { q: "আজ কত গাড়ি ঢুকেছে ও বের হয়েছে?", src: ["vehicle_movements", "bn"], a: () => `আজ ${D.kpi.inbound}টি গাড়ি ঢুকেছে এবং ${D.kpi.outbound}টি বের হয়েছে। এখন কারখানার ভেতরে আছে ${D.kpi.vehicles}টি।` }
  ];
  QA.forEach((x, i) => { const b = document.createElement("button"); b.textContent = x.q; b.onclick = () => answer(i, true); $("chips").appendChild(b); });
  function answer(i, animate, asked) {
    lastQ = i; const x = QA[i], text = x.a(); clearInterval(typing);
    $("reply").innerHTML = `<div class="reply-q">${esc(asked || x.q)}</div><div class="reply-a" id="reply-a"></div><div class="reply-src">From ${x.src.map((t) => `<code>${t}</code>`).join("")}<span>· mock data</span></div>`;
    const el = $("reply-a");
    if (!animate || STILL) { el.textContent = text; return; }
    const words = text.split(" "); let n = 0;
    typing = setInterval(() => { el.textContent = words.slice(0, ++n).join(" "); if (n >= words.length) clearInterval(typing); }, 26);
  }
  $("q").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.value.trim()) return;
    const v = e.target.value.toLowerCase();
    const hit = /[ঀ-৿]/.test(v) ? 5 : /pending|deliver/.test(v) ? 0 : /stock|low|inventory/.test(v) ? 1 : /licen|compli|expire/.test(v) ? 2 : /china|arriv|import/.test(v) ? 3 : /export|country/.test(v) ? 4 : -1;
    if (hit < 0) { clearInterval(typing); $("reply").innerHTML = `<div class="reply-q">${esc(e.target.value)}</div><div class="reply-a">This prototype answers the suggested questions. The full assistant arrives with the backend build.</div>`; }
    else answer(hit, true, e.target.value);
    e.target.value = "";
  });

  // ================================================================ clicks and keys
  function act(e) {
    const t = e.target.closest("[data-open],[data-close],[data-board],[data-gate]");
    if (!t) return false;
    if (t.dataset.board) { board = t.dataset.board; drawBoard(); }
    else if (t.dataset.gate) { gate = t.dataset.gate; drawGate(); }
    else if ("close" in t.dataset) openRef(null);
    else openRef(t.dataset.open);
    return true;
  }
  [$("main"), $("sheet")].forEach((n) => {
    n.addEventListener("click", act);
    n.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("[tabindex]") && act(e)) e.preventDefault(); });
  });

  // ================================================================ views and walkthrough
  function view(v) {
    if (!VIEWS.includes(v)) v = "overview";
    cur = v;
    VIEWS.forEach((n) => { $("view-" + n).hidden = n !== v; });
    document.querySelectorAll(".rail-nav button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === v)));
    $("title").innerHTML = `${esc(M.factory.name)} <span>· ${TITLES[v]}</span>`;
    if (v !== "overview" && open) openRef(null);
    if (v === "review") drawReview();
    if (location.hash.slice(1) !== v) history.replaceState(null, "", "#" + v);
  }
  document.querySelectorAll(".rail-nav button").forEach((b) => (b.onclick = () => view(b.dataset.view)));
  let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (cur === "review") drawReview(); }, 150); });

  $("scenes").style.setProperty("--dur", DUR + "ms");
  M.steps.forEach((s, i) => {
    const b = document.createElement("button");
    b.setAttribute("role", "tab"); b.title = s.label;
    b.innerHTML = `<div class="bar"><i></i></div><span><em>0${i + 1}</em>${esc(s.label)}</span>`;
    b.onclick = () => { stop(); show(i, true); };
    $("scenes").appendChild(b);
  });
  function play() {
    if (auto) return stop();
    $("play").classList.add("on"); $("play").setAttribute("aria-label", "Pause walkthrough"); $("scenes").classList.add("playing");
    show(idx === M.steps.length - 1 ? 0 : idx, true);
    auto = setInterval(() => { if (idx === M.steps.length - 1) return stop(); show(idx + 1, true); }, DUR);
  }
  function stop() { clearInterval(auto); auto = null; $("play").classList.remove("on"); $("play").setAttribute("aria-label", "Play walkthrough"); $("scenes").classList.remove("playing"); }
  $("play").onclick = play;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) return openRef(null);
    if (e.target.matches("input, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") { stop(); show(Math.min(idx + 1, M.steps.length - 1), true); }
    else if (e.key === "ArrowLeft") { stop(); show(Math.max(idx - 1, 0), true); }
    else if (e.key === " " && !e.target.matches("button, [tabindex]")) { e.preventDefault(); play(); }
  });

  // nav = the walkthrough moved, so follow the step to the screen it is about.
  function show(i, nav) {
    idx = i; const s = M.steps[i]; D = stateAt(i);
    [...$("scenes").children].forEach((b, j) => { b.setAttribute("aria-selected", String(j === i)); b.classList.toggle("past", j < i);
      if (j === i) { const f = b.querySelector(".bar i"); f.style.animation = "none"; void f.offsetWidth; f.style.animation = ""; } });
    $("narration").textContent = s.narration;
    $("crumb").textContent = M.campus;
    $("clock").textContent = s.clock + " BST";
    drawKpis(); drawMap(); drawAttention(); drawBoard(); drawLog(); drawTrade(); drawGate(); drawSheet(); answer(lastQ, false);
    view(nav ? s.view || "overview" : cur);
    const m = $("main"); m.classList.remove("swap"); void m.offsetWidth; m.classList.add("swap");
  }

  cur = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "overview";
  show(0, false);
  window.addEventListener("hashchange", () => view(location.hash.slice(1)));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (cur === "review") drawReview(); });
})();

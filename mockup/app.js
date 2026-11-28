// Round 1 static prototype. Renders hard-coded mock scenes and makes NO traffic decisions.
// In the real product every panel is populated from the backend API (see docs/ARCHITECTURE.md).
(function () {
  const M = window.SAFEFLOW_MOCK;
  const $ = (id) => document.getElementById(id);
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const DIRS = ["NORTH", "SOUTH", "EAST", "WEST"];
  const VCOL = { T: "#8e9bab", F: "#f5b301", E: "#3fa7ff", X: "#ef4b4b" };
  const VNAME = { T: "truck", F: "forklift", E: "staff vehicle", X: "emergency" };
  let idx = 0, countdown = null, timer = null, autoplay = null;

  $("site").textContent = M.site;

  // ---------- scene selector
  M.scenes.forEach((s, i) => {
    const b = document.createElement("button");
    b.textContent = s.label; b.setAttribute("role", "tab");
    b.onclick = () => { stopAuto(); show(i); };
    $("scenes").appendChild(b);
  });
  $("play").onclick = () => {
    if (autoplay) return stopAuto();
    $("play").textContent = "⏸ Stop";
    autoplay = setInterval(() => show((idx + 1) % M.scenes.length), 9000);
  };
  function stopAuto() { clearInterval(autoplay); autoplay = null; $("play").textContent = "▶ Auto"; }

  // ---------- KPIs
  function scoreLevel(n) { return n >= 75 ? "HIGH" : n >= 45 ? "MEDIUM" : "LOW"; }
  function renderKpis(k) {
    const items = [
      ["System health", k.health + "%", k.health >= 85 ? "GOOD" : k.health >= 60 ? "FAIR" : "CRITICAL", "explainable component score"],
      ["Congestion", k.congestion + "/100", scoreLevel(k.congestion), scoreLevel(k.congestion)],
      ["Safety risk", k.risk, k.risk, "never overrides the safety gate"],
      ["Active alerts", k.alerts, k.alerts > 2 ? "CRITICAL" : k.alerts ? "MEDIUM" : "LOW", k.alerts ? "needs attention" : "all clear"],
      ["Vehicles today", k.vehicles, "", "since 06:00"],
      ["Avg wait", k.avgWait + " s", k.avgWait > 30 ? "HIGH" : k.avgWait > 20 ? "MEDIUM" : "LOW", "rolling 15 min"]
    ];
    $("kpis").innerHTML = items.map(([l, v, lvl, s]) =>
      `<div class="kpi"><div class="l">${l}</div><div class="v lvl-${lvl}">${esc(v)}</div><div class="s">${esc(s)}</div></div>`).join("");
  }

  // ---------- digital twin (SVG)
  function vehicleRects(dir, queue) {
    let out = "", offset = 0;
    queue.forEach((t) => {
      const len = t === "T" ? 30 : 20, w = 16, gap = 6;
      let x, y, W, H;
      // Bangladesh drives on the LEFT: approaching vehicles queue in the left-hand lane.
      if (dir === "NORTH") { W = w; H = len; x = 222; y = 128 - offset - len; }
      if (dir === "SOUTH") { W = w; H = len; x = 162; y = 272 + offset; }
      if (dir === "EAST")  { W = len; H = w; x = 272 + offset; y = 222; }
      if (dir === "WEST")  { W = len; H = w; x = 128 - offset - len; y = 162; }
      out += `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="3" fill="${VCOL[t]}"><title>${VNAME[t]}</title></rect>`;
      if (t === "X") out += `<circle cx="${x + W / 2}" cy="${y + H / 2}" r="3" fill="#fff"><animate attributeName="opacity" values="1;0.2;1" dur="0.8s" repeatCount="indefinite"/></circle>`;
      offset += len + gap;
    });
    return out;
  }
  function signalHead(dir, colour) {
    const pos = { NORTH: [258, 112], SOUTH: [142, 288], EAST: [288, 258], WEST: [112, 142] }[dir];
    const fill = { GREEN: css("--green"), YELLOW: css("--amber"), RED: css("--red") }[colour] || "#666";
    const lab = { NORTH: [258, 92], SOUTH: [142, 316], EAST: [318, 262], WEST: [82, 146] }[dir];
    return `<circle cx="${pos[0]}" cy="${pos[1]}" r="11" fill="${fill}" stroke="${css("--bg")}" stroke-width="3"/>
      <text x="${lab[0]}" y="${lab[1]}" text-anchor="middle" font-size="11" font-weight="700" fill="${css("--muted")}">${dir[0]}</text>`;
  }
  function renderTwin(s) {
    const road = css("--road"), line = css("--road-line");
    const heat = (dir) => {
      const sc = s.dirs[dir].score, c = sc >= 75 ? css("--red") : sc >= 45 ? css("--amber") : css("--green");
      return c;
    };
    const centre = s.stage === "ALL_RED" ? (s.mode === "DEGRADED" ? "DEGRADED · ALL RED" : "ALL RED") : `${s.phase.replace("_", "–")}`;
    const sub = s.stage === "ALL_RED" ? (s.mode === "DEGRADED" ? "held until resync" : "clearance") : s.stage;
    $("twin").innerHTML = `
      <rect x="0" y="0" width="400" height="400" fill="none"/>
      <rect x="140" y="0" width="120" height="400" fill="${road}"/>
      <rect x="0" y="140" width="400" height="120" fill="${road}"/>
      <rect x="140" y="140" width="120" height="120" fill="${road}"/>
      <line x1="200" y1="0" x2="200" y2="138" stroke="${line}" stroke-dasharray="10 8" stroke-width="2"/>
      <line x1="200" y1="262" x2="200" y2="400" stroke="${line}" stroke-dasharray="10 8" stroke-width="2"/>
      <line x1="0" y1="200" x2="138" y2="200" stroke="${line}" stroke-dasharray="10 8" stroke-width="2"/>
      <line x1="262" y1="200" x2="400" y2="200" stroke="${line}" stroke-dasharray="10 8" stroke-width="2"/>
      <line x1="200" y1="134" x2="260" y2="134" stroke="${line}" stroke-width="4"/>
      <line x1="140" y1="266" x2="200" y2="266" stroke="${line}" stroke-width="4"/>
      <line x1="266" y1="200" x2="266" y2="260" stroke="${line}" stroke-width="4"/>
      <line x1="134" y1="140" x2="134" y2="200" stroke="${line}" stroke-width="4"/>
      <rect x="200" y="4" width="60" height="5" rx="2" fill="${heat("NORTH")}" opacity=".85"/>
      <rect x="140" y="391" width="60" height="5" rx="2" fill="${heat("SOUTH")}" opacity=".85"/>
      <rect x="391" y="200" width="5" height="60" rx="2" fill="${heat("EAST")}" opacity=".85"/>
      <rect x="4" y="140" width="5" height="60" rx="2" fill="${heat("WEST")}" opacity=".85"/>
      ${DIRS.map((d) => vehicleRects(d, s.dirs[d].queue)).join("")}
      ${DIRS.map((d) => signalHead(d, s.signals[d])).join("")}
      <text x="200" y="192" text-anchor="middle" font-size="13" font-weight="800" fill="${css("--text")}">${centre}</text>
      <text x="200" y="210" text-anchor="middle" font-size="11" fill="${css("--muted")}">${sub}</text>
      <text id="cd" x="200" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="${css("--accent")}"></text>`;
  }
  function tick() {
    const el = document.getElementById("cd");
    if (!el) return;
    if (countdown == null) { el.textContent = ""; return; }
    el.textContent = countdown + " s";
    if (countdown > 0) countdown--;
  }

  function renderDirs(s) {
    $("dirs").innerHTML = DIRS.map((d) => {
      const x = s.dirs[d], c = x.score >= 75 ? "var(--red)" : x.score >= 45 ? "var(--amber)" : "var(--green)";
      return `<div class="dir"><b>${d}</b> <span class="muted small">· ${s.signals[d]}</span>
        <div class="bar"><span style="width:${x.score}%;background:${c}"></span></div>
        <div class="row2"><span>score ${x.score}</span><span>${x.queue.length} queued</span></div>
        <div class="row2"><span>wait ${x.wait}s</span><span>${esc(x.forecast)}</span></div></div>`;
    }).join("");
  }

  function renderRec(r) {
    $("rec").innerHTML = `<div class="rec-title">${esc(r.title)}</div>
      <ul class="reasons">${r.reasons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <div class="gate ${r.gate.ok ? "ok" : "no"}">${r.gate.ok ? "✔" : "✖"} ${esc(r.gate.text)}</div>`;
  }

  function renderAlerts(list) {
    $("alert-count").textContent = list.length ? `${list.length} active` : "";
    $("alerts").innerHTML = list.length ? list.map((a) => `<li class="alert ${a.sev}"><span class="sev">${a.sev}</span>
      <dl><dt>What</dt><dd>${esc(a.what)}</dd><dt>Why</dt><dd>${esc(a.why)}</dd><dt>Action</dt><dd>${esc(a.action)}</dd></dl></li>`).join("")
      : `<li class="empty">No active alerts.</li>`;
  }

  function renderHealth(s) {
    $("health-pct").textContent = s.kpi.health + "%";
    const h = s.health;
    $("health").innerHTML = [["Traffic flow", h.flow], ["Sensors", h.sensors], ["Controller", h.controller], ["Safety", h.safety], ["Congestion", h.congestion]]
      .map(([k, v]) => `<span>${k}</span><span class="lvl-${v}">${v}</span>`).join("");
    const d = s.devices;
    $("devices").innerHTML = `<span>Controller: <b class="lvl-${d.controller === "ONLINE" ? "GOOD" : "CRITICAL"}">${d.controller}</b></span>` +
      DIRS.map((x) => `<span>Sensor ${x[0]}: <b class="lvl-${d.sensors[x] === "ONLINE" ? "GOOD" : "CRITICAL"}">${d.sensors[x]}</b></span>`).join("") +
      `<span>Desired vs actual: <b class="lvl-${d.sync === "IN SYNC" ? "GOOD" : "CRITICAL"}">${d.sync}</b></span>`;
  }

  // ---------- assistant (canned answers composed from the mock scene; the real one calls backend tools)
  const QUESTIONS = [
    ["Why is this phase active?", (s) => s.stage === "ALL_RED" ? `No phase is GREEN. The junction is in ALL_RED (${s.mode === "DEGRADED" ? "fail-safe after a controller fault" : "clearance before the next green"}). ${s.rec.title}.` : `${s.phase} is ${s.stage}. ${s.rec.reasons.join(". ")}.`, "tools: get_status, get_last_decision"],
    ["Which direction has waited longest?", (s) => { const d = DIRS.reduce((a, b) => (s.dirs[a].wait >= s.dirs[b].wait ? a : b)); return `${d}: the oldest vehicle has waited ${s.dirs[d].wait} s with ${s.dirs[d].queue.length} queued (congestion score ${s.dirs[d].score}).`; }, "tools: get_queues"],
    ["Any abnormal conditions?", (s) => s.alerts.length ? s.alerts.map((a) => `[${a.sev}] ${a.what}`).join(" · ") : "No anomalies detected in the last 15 minutes.", "tools: list_anomalies"],
    ["What is the current risk?", (s) => `Safety risk is ${s.kpi.risk}. Main factors: congestion ${s.kpi.congestion}/100, controller ${s.devices.controller}, ${s.alerts.filter((a) => a.sev === "CRITICAL").length} critical alert(s). Risk scoring only advises. It can't override the safety gate.`, "tools: get_risk_breakdown"],
    ["What should I investigate?", (s) => s.alerts.length ? s.alerts[0].action : "Nothing urgent. Review the predicted 16:50 shift-change surge on EAST_WEST.", "tools: list_anomalies, get_forecast"],
    ["এখন কোন দিকে সবুজ কেন?", (s) => s.stage === "ALL_RED" ? "এখন সব দিক লাল (ALL RED) — নিরাপত্তার জন্য পরবর্তী সবুজের আগে ক্লিয়ারেন্স চলছে।" : `${s.phase} সবুজ/হলুদ — কারণ: ${s.rec.reasons[0]}।`, "tools: get_status · Bangla phrasing"]
  ];
  QUESTIONS.forEach(([q], i) => {
    const b = document.createElement("button"); b.textContent = q;
    b.onclick = () => answer(i); $("chips").appendChild(b);
  });
  function answer(i) {
    const [q, fn, src] = QUESTIONS[i], s = M.scenes[idx];
    $("answer").innerHTML = `<b>${esc(q)}</b><div>${esc(fn(s))}</div><div class="src">Grounded in: ${esc(src)} (mock)</div>`;
  }

  function renderTimeline(t) {
    $("timeline").innerHTML = t.map(([time, cls, msg]) => `<li><span class="t">${time}</span><span class="${cls}">${esc(msg)}</span></li>`).join("");
  }

  // ---------- analytics
  function charts() {
    if (!window.Chart) { document.querySelectorAll(".chart-box").forEach((b) => (b.innerHTML = '<p class="empty">Charts need network access (Chart.js CDN).</p>')); return; }
    const A = M.analytics, text = css("--muted"), grid = css("--line");
    Chart.defaults.color = text; Chart.defaults.borderColor = grid; Chart.defaults.font.family = "system-ui, sans-serif";
    const base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true } } };
    new Chart($("c-queue"), { type: "line", data: { labels: A.hours, datasets: [
      { label: "Queue", data: A.queue, borderColor: css("--accent"), tension: .3, pointRadius: 2 },
      { label: "Forecast", data: A.forecast, borderColor: css("--violet"), borderDash: [5, 4], tension: .3, pointRadius: 0 }] },
      options: { ...base, plugins: { legend: { display: true, labels: { boxWidth: 10 } } } } });
    new Chart($("c-wait"), { type: "bar", data: { labels: A.hours, datasets: [{ label: "Avg wait (s)", data: A.wait, backgroundColor: css("--amber"), borderRadius: 3 }] }, options: base });
    new Chart($("c-mix"), { type: "doughnut", data: { labels: Object.keys(A.mix), datasets: [{ data: Object.values(A.mix), backgroundColor: ["#8e9bab", "#f5b301", "#3fa7ff", "#ef4b4b"], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "right", labels: { boxWidth: 10 } } } } });
    $("stats").innerHTML = A.stats.map(([l, v]) => `<div><b>${v}</b>${l}</div>`).join("");
  }

  // ---------- what-if
  Object.entries(M.whatif).forEach(([k, v]) => { const o = document.createElement("option"); o.value = k; o.textContent = v.label; $("wi-select").appendChild(o); });
  $("wi-select").onchange = renderWhatIf;
  function renderWhatIf() {
    const w = M.whatif[$("wi-select").value];
    $("wi-table").innerHTML = `<table class="wi"><thead><tr><th>Metric</th><th>Fixed-time</th><th>SafeFlow</th><th>Change</th></tr></thead><tbody>${
      w.rows.map(([m, a, b]) => { const better = m.startsWith("Throughput") ? b > a : b < a; const pct = Math.round(((b - a) / a) * 100);
        return `<tr><td>${m}</td><td class="n">${a}</td><td class="n">${b}</td><td class="n ${better ? "delta" : ""}">${pct > 0 ? "+" : ""}${pct}%</td></tr>`; }).join("")}</tbody></table>`;
    $("wi-rec").innerHTML = `<b>Recommended action:</b> ${esc(w.rec)}`;
  }

  // ---------- main
  function show(i) {
    idx = i; const s = M.scenes[i];
    [...$("scenes").children].forEach((b, j) => b.setAttribute("aria-selected", String(j === i)));
    $("narration").textContent = s.narration;
    $("mode").textContent = s.mode; $("mode").className = "pill " + s.mode;
    countdown = s.countdown;
    renderKpis(s.kpi); renderTwin(s); renderDirs(s); renderRec(s.rec); renderAlerts(s.alerts);
    renderHealth(s); renderTimeline(s.timeline); answer(0); tick();
  }
  show(0); charts(); renderWhatIf();
  timer = setInterval(tick, 1000);
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => show(idx));
})();

// ILLUSTRATIVE MOCK DATA for the Round 1 static prototype.
// None of these numbers are measurements. In the real product every value comes from the backend API.
window.SAFEFLOW_MOCK = {
  site: "Demo Knit Campus · Junction A (Loading Dock Gate)",
  scenes: [
    {
      id: "normal", label: "1 · Normal shift",
      narration: "Steady mid-shift traffic. The optimizer holds North–South because demand is balanced.",
      kpi: { health: 96, congestion: 31, risk: "LOW", alerts: 0, vehicles: 412, avgWait: 14 },
      mode: "AUTOMATIC", phase: "NORTH_SOUTH", stage: "GREEN", countdown: 22,
      signals: { NORTH: "GREEN", SOUTH: "GREEN", EAST: "RED", WEST: "RED" },
      dirs: {
        NORTH: { queue: ["E", "F"], wait: 6, score: 18, forecast: "+1 in 15 min" },
        SOUTH: { queue: ["E"], wait: 4, score: 12, forecast: "stable" },
        EAST:  { queue: ["T", "E", "E"], wait: 19, score: 34, forecast: "+2 in 15 min" },
        WEST:  { queue: ["F", "E"], wait: 15, score: 26, forecast: "stable" }
      },
      rec: {
        title: "Hold NORTH_SOUTH for about 9 s more",
        reasons: ["Phase pressure EW / NS = 1.1× (below the 1.25× switch margin)", "Max wait 19 s (well under the 90 s starvation limit)", "No emergency demand"],
        gate: { ok: true, text: "Safety gate: no transition requested" }
      },
      alerts: [],
      devices: { controller: "ONLINE", sensors: { NORTH: "ONLINE", SOUTH: "ONLINE", EAST: "ONLINE", WEST: "ONLINE" }, sync: "IN SYNC" },
      health: { flow: "GOOD", sensors: "GOOD", controller: "GOOD", safety: "GOOD", congestion: "LOW" },
      timeline: [
        ["10:41:52", "info", "TRUCK DH-TR-118 arrived from EAST"],
        ["10:41:30", "ok", "Controller ACK cmd-4f1a: NORTH/SOUTH GREEN confirmed"],
        ["10:41:28", "info", "ALL_RED → NORTH_SOUTH GREEN (scheduler: highest score)"]
      ]
    },
    {
      id: "surge", label: "2 · Truck surge EW",
      narration: "A container batch arrives at the East dock. Congestion on East–West rises, and the optimizer switches and explains why.",
      kpi: { health: 88, congestion: 78, risk: "MEDIUM", alerts: 1, vehicles: 431, avgWait: 29 },
      mode: "AUTOMATIC", phase: "NORTH_SOUTH", stage: "YELLOW", countdown: 3,
      signals: { NORTH: "YELLOW", SOUTH: "YELLOW", EAST: "RED", WEST: "RED" },
      dirs: {
        NORTH: { queue: ["E"], wait: 5, score: 14, forecast: "stable" },
        SOUTH: { queue: [], wait: 0, score: 4, forecast: "stable" },
        EAST:  { queue: ["T", "T", "T", "F", "E", "T"], wait: 41, score: 82, forecast: "+5 in 15 min ▲" },
        WEST:  { queue: ["T", "F", "E"], wait: 33, score: 61, forecast: "+2 in 15 min" }
      },
      rec: {
        title: "Switch to EAST_WEST (in progress)",
        reasons: ["Congestion score EAST 82 · WEST 61", "Average wait EW 37 s, oldest 41 s", "4 heavy trucks waiting (weight 4 each)", "EW pressure is 1.7× NS (margin 1.25×)", "Forecast: East dock queue +5 within 15 min"],
        gate: { ok: true, text: "Safety gate: APPROVED via YELLOW → ALL_RED → GREEN" }
      },
      alerts: [
        { sev: "WARNING", what: "Queue spike at EAST (6 vehicles, 3.2σ above the 10:00–11:00 baseline)", why: "Dock trucks are blocking the internal road, and forklifts are rerouting through the pedestrian zone.", action: "Confirm the dock schedule with logistics. Consider staggering truck release." }
      ],
      devices: { controller: "ONLINE", sensors: { NORTH: "ONLINE", SOUTH: "ONLINE", EAST: "ONLINE", WEST: "ONLINE" }, sync: "IN SYNC" },
      health: { flow: "FAIR", sensors: "GOOD", controller: "GOOD", safety: "GOOD", congestion: "HIGH" },
      timeline: [
        ["10:44:10", "warn", "ANOMALY: queue spike EAST (z = 3.2)"],
        ["10:44:08", "info", "NORTH_SOUTH GREEN → YELLOW, next EAST_WEST. Reason: EW 1.7× NS"],
        ["10:43:55", "info", "TRUCK DH-TR-131 arrived from EAST"],
        ["10:43:41", "info", "TRUCK DH-TR-127 arrived from EAST"]
      ]
    },
    {
      id: "emergency", label: "3 · Emergency vehicle",
      narration: "A fire tender approaches from North. Emergency priority activates, but only through the safe ALL_RED clearance.",
      kpi: { health: 85, congestion: 64, risk: "HIGH", alerts: 2, vehicles: 447, avgWait: 26 },
      mode: "EMERGENCY", phase: null, stage: "ALL_RED", countdown: 1,
      signals: { NORTH: "RED", SOUTH: "RED", EAST: "RED", WEST: "RED" },
      dirs: {
        NORTH: { queue: ["X", "E"], wait: 4, score: 100, forecast: "emergency" },
        SOUTH: { queue: ["E"], wait: 7, score: 15, forecast: "stable" },
        EAST:  { queue: ["T", "F"], wait: 12, score: 38, forecast: "+1 in 15 min" },
        WEST:  { queue: ["E"], wait: 9, score: 22, forecast: "stable" }
      },
      rec: {
        title: "Serve NORTH_SOUTH for emergency FIRE-02",
        reasons: ["Emergency vehicle detected at NORTH 4 s ago", "Safest serving phase: NORTH_SOUTH (no conflicting emergency)", "Estimated time to green: 1 s (all-red clearance)", "Manual and automatic requests are suspended until it clears"],
        gate: { ok: true, text: "Safety gate: APPROVED after controller confirmed ALL RED" }
      },
      alerts: [
        { sev: "CRITICAL", what: "Emergency vehicle FIRE-02 approaching from NORTH", why: "Emergency access to Production Hall 3 must not be blocked.", action: "Keep the North approach clear. Alert floor wardens. Response time is being recorded." },
        { sev: "WARNING", what: "Queue spike at EAST (resolving)", why: "Truck backlog is still above baseline.", action: "No action needed. The backlog is clearing after the emergency." }
      ],
      devices: { controller: "ONLINE", sensors: { NORTH: "ONLINE", SOUTH: "ONLINE", EAST: "ONLINE", WEST: "ONLINE" }, sync: "IN SYNC" },
      health: { flow: "FAIR", sensors: "GOOD", controller: "GOOD", safety: "WATCH", congestion: "MEDIUM" },
      timeline: [
        ["10:47:03", "ok", "Controller ACK: ALL RED confirmed"],
        ["10:47:01", "crit", "EMERGENCY FIRE-02 detected from NORTH (priority 100)"],
        ["10:46:59", "info", "EAST_WEST GREEN → YELLOW (emergency preemption)"]
      ]
    },
    {
      id: "unsafe", label: "4 · Unsafe AI proposal",
      narration: "Mid-transition, the optimizer proposes jumping straight to EAST_WEST GREEN. The safety gate rejects it and the rejection is audited.",
      kpi: { health: 90, congestion: 52, risk: "MEDIUM", alerts: 1, vehicles: 455, avgWait: 21 },
      mode: "AUTOMATIC", phase: "NORTH_SOUTH", stage: "YELLOW", countdown: 2,
      signals: { NORTH: "YELLOW", SOUTH: "YELLOW", EAST: "RED", WEST: "RED" },
      dirs: {
        NORTH: { queue: [], wait: 0, score: 3, forecast: "stable" },
        SOUTH: { queue: ["E"], wait: 3, score: 9, forecast: "stable" },
        EAST:  { queue: ["T", "T", "E"], wait: 24, score: 58, forecast: "+2 in 15 min" },
        WEST:  { queue: ["F", "E"], wait: 18, score: 35, forecast: "stable" }
      },
      rec: {
        title: "Proposal: EAST_WEST GREEN now (REJECTED)",
        reasons: ["Optimizer wanted to cut the yellow interval short to clear the East backlog"],
        gate: { ok: false, text: "Safety gate: REJECTED. NORTH is YELLOW (not RED); GREEN must follow a confirmed ALL_RED. The safe sequence continues." }
      },
      alerts: [
        { sev: "INFO", what: "Unsafe proposal rejected by the safety gate", why: "This shows that optimization can never bypass the conflict rules.", action: "None. Logged for audit." }
      ],
      devices: { controller: "ONLINE", sensors: { NORTH: "ONLINE", SOUTH: "ONLINE", EAST: "ONLINE", WEST: "ONLINE" }, sync: "IN SYNC" },
      health: { flow: "GOOD", sensors: "GOOD", controller: "GOOD", safety: "GOOD", congestion: "MEDIUM" },
      timeline: [
        ["10:52:20", "warn", "SAFETY_GATE_REJECTED: EAST_WEST GREEN while NORTH=YELLOW"],
        ["10:52:18", "info", "NORTH_SOUTH GREEN → YELLOW, next EAST_WEST"]
      ]
    },
    {
      id: "failure", label: "5 · Controller failure",
      narration: "The signal controller NACKs a command. SafeFlow fails safe: everything is held ALL RED, the junction is DEGRADED, and a CRITICAL alert tells the operator what to do.",
      kpi: { health: 41, congestion: 58, risk: "CRITICAL", alerts: 3, vehicles: 461, avgWait: 34 },
      mode: "DEGRADED", phase: null, stage: "ALL_RED", countdown: null,
      signals: { NORTH: "RED", SOUTH: "RED", EAST: "RED", WEST: "RED" },
      dirs: {
        NORTH: { queue: ["E", "F"], wait: 22, score: 40, forecast: "+2 in 15 min" },
        SOUTH: { queue: ["E"], wait: 20, score: 28, forecast: "stable" },
        EAST:  { queue: ["T", "T", "E"], wait: 35, score: 66, forecast: "+3 in 15 min" },
        WEST:  { queue: ["E"], wait: 31, score: 37, forecast: "stable" }
      },
      rec: {
        title: "Dispatch technician to Junction A controller",
        reasons: ["Controller returned NACK for cmd-9c2e", "3rd controller fault in 24 h (anomaly: repeated failure)", "Physical signal state is UNKNOWN, so GREEN is blocked until resync ACK"],
        gate: { ok: true, text: "Safety gate: all GREEN requests refused while DEGRADED" }
      },
      alerts: [
        { sev: "CRITICAL", what: "Junction A DEGRADED: controller NACK", why: "Signals can't be verified. The junction is held ALL RED for safety.", action: "Send a technician. Deploy a manual flagger until the resync ACK arrives." },
        { sev: "WARNING", what: "Repeated controller failures (3 in 24 h)", why: "This points to a hardware or power fault rather than a one-off glitch.", action: "Schedule controller inspection and check the UPS/power supply." },
        { sev: "WARNING", what: "Average wait rising (34 s)", why: "Traffic is stopped by the fail-safe.", action: "Notify logistics to hold truck releases." }
      ],
      devices: { controller: "DEGRADED", sensors: { NORTH: "ONLINE", SOUTH: "ONLINE", EAST: "ONLINE", WEST: "ONLINE" }, sync: "UNKNOWN" },
      health: { flow: "POOR", sensors: "GOOD", controller: "FAULT", safety: "FAIL-SAFE", congestion: "MEDIUM" },
      timeline: [
        ["10:58:44", "crit", "DEGRADED_ENTERED: controller NACK cmd-9c2e. Desired → ALL RED"],
        ["10:58:44", "crit", "CONTROLLER_FAILURE: NACK"],
        ["10:58:40", "info", "ALL_RED → EAST_WEST GREEN requested"]
      ]
    }
  ],
  analytics: {
    hours: ["06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17"],
    queue: [3, 9, 14, 7, 6, 8, 11, 6, 7, 9, 15, 12],
    wait:  [10, 24, 38, 19, 16, 18, 27, 15, 17, 22, 41, 30],
    forecast: [null, null, null, null, null, null, null, null, null, 9, 13, 16],
    mix: { "Truck": 96, "Forklift": 141, "Staff vehicle": 211, "Emergency": 3 },
    phaseUse: { "NORTH_SOUTH": 54, "EAST_WEST": 46 },
    stats: [["Emergencies handled today", "3"], ["Avg emergency time-to-green", "4.1 s"], ["Manual overrides today", "2"], ["Sensor uptime (24 h)", "99.2%"], ["Controller ACK success", "98.7%"]]
  },
  whatif: {
    shift: { label: "Peak factory shift change", rows: [["Average wait (s)", 48, 29], ["Max queue (vehicles)", 17, 10], ["Emergency time-to-green (s)", 31, 4], ["Throughput (vehicles/h)", 310, 352], ["Risk-minutes HIGH+", 22, 7]], rec: "Pre-extend EAST_WEST green by about 8 s from 16:50 to 17:20 (predicted dock surge)." },
    trucks: { label: "Heavy truck surge (East dock)", rows: [["Average wait (s)", 44, 27], ["Max queue (vehicles)", 14, 8], ["Emergency time-to-green (s)", 28, 5], ["Throughput (vehicles/h)", 280, 318], ["Risk-minutes HIGH+", 15, 6]], rec: "Stagger dock releases in batches of 3 and raise the heavy-vehicle weight on EAST." },
    sensor: { label: "East sensor failure", rows: [["Average wait (s)", 39, 33], ["Max queue (vehicles)", 12, 11], ["Emergency time-to-green (s)", 30, 6], ["Throughput (vehicles/h)", 295, 301], ["Risk-minutes HIGH+", 12, 9]], rec: "Fall back to the time-of-day baseline for EAST and dispatch sensor maintenance." },
    emergencies: { label: "Two simultaneous emergencies", rows: [["Average wait (s)", 41, 35], ["Max queue (vehicles)", 13, 12], ["Emergency time-to-green (s)", 34, 9], ["Throughput (vehicles/h)", 290, 297], ["Risk-minutes HIGH+", 18, 10]], rec: "Serve the earliest emergency first. The second is served after its ALL_RED clearance, and conflicting greens are never granted." }
  }
};

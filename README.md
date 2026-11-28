# SafeFlow — Industrial Traffic Intelligence & Safety Platform

> Explainable, safety-first traffic control and operational intelligence for factory campuses,
> EPZs and industrial zones in Bangladesh.

**Aethermind 2026 · Category 2.5 Industry & Enterprise Automation · SDG Target 8.8 (secondary 9.4)**

> **Round 1 status:** this repository currently contains **only a static frontend mockup and documentation**,
> as Aethermind rule 5.3 requires. All backend, database and AI code will be written from scratch during the
> official build window (Dec 11–20, 2026). See [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md).

## 1. Problem
Garment (RMG) and manufacturing campuses move trucks, forklifts, worker shuttles, staff vehicles and
pedestrians through the same internal junctions. Most of them run on fixed-time signals or manual
flagging. That leads to:
- **Worker safety risk.** Heavy vehicles and pedestrians conflict at shift change, and no one can see near-misses.
- **Congestion and idle time.** Loading-dock trucks queue for a long time, and production logistics slow down.
- **Slow emergency response.** Fire trucks and ambulances have no reliable priority path inside the campus.
- **Invisible failures.** A dead sensor or controller goes unnoticed until something goes wrong.
- **No data.** Managers can't measure, predict or improve internal traffic.

> TODO (team): add sourced Bangladesh-specific evidence, such as BEPZA/EPZ vehicle volumes, workplace
> transport incident data and interviews with factory admin/safety officers. Don't use unsourced figures.

## 2. Solution
SafeFlow connects the sensors and signal controllers at each junction to a backend that:
1. Runs a **safety-gated signal state machine**. GREEN is never granted unless every conflicting direction
   is confirmed RED by the controller.
2. Uses an **explainable optimizer** that chooses phases from queue, waiting time, vehicle type, emergencies
   and predicted demand, and states *why* in plain language.
3. **Predicts congestion** (for example, shift-change peaks) and **detects anomalies** such as sensor flapping,
   controller NACKs, queue spikes and long waits. Each alert says what happened, why it matters and what to do.
4. Gives operators a **grounded AI assistant** (English and Bangla) that answers from live system data.
5. Includes a **digital twin and what-if simulator** that compares fixed-time and SafeFlow control on
   reproducible scenarios.

**Architecture principle:** `SAFETY GATE > RULES > OPTIMIZER > AI`. AI can recommend and explain.
It can never override the safety layer.

## 3. Why industrial sites need this
City traffic systems are tuned for cars. Factory campuses have different needs: heavy and slow vehicles
(forklifts, container trucks), dense pedestrian flows at fixed shift times, emergency vehicles that must
reach production halls, and strict compliance and audit requirements from buyers and regulators.

## 4. Repository contents (Round 1)
```
mockup/            Static control-room UI prototype (HTML/CSS/JS, mock data only)
docs/ARCHITECTURE.md        Planned system architecture and data flow
docs/AI_DECISION_FLOW.md    How the optimizer, predictor, anomaly engine and assistant work
docs/SAFETY.md              Safety architecture and invariants
docs/DEMO_SCRIPT.md         8-minute Demo Day script + 3-minute video plan
docs/SDG_AND_BUSINESS.md    SDG mapping and business model draft
docs/BUILD_PLAN.md          Day-by-day plan for the Dec 11–20 build window
```

## 5. Running the mockup
Open `mockup/index.html` in a browser, or serve the folder:
```bash
cd mockup && python3 -m http.server 8080
```
**Live mockup:** https://nasirul-islam-chowdhury.github.io/safeflow-aethermind/ (deployed from `mockup/` by `.github/workflows/pages.yml`).

Use the **Demo scenario** stepper at the top to walk through: normal traffic → truck surge →
emergency vehicle → unsafe AI proposal rejected → controller failure.
**All numbers in the mockup are illustrative mock data, not measurements.**

## 6. Planned tech stack (built Dec 11–20)
Python 3.11, Flask, SQLAlchemy, PostgreSQL/SQLite, and pytest. The frontend is vanilla JS with Chart.js.
The optional LLM (Claude API) only phrases assistant answers from tool results.
MQTT is planned as the future controller adapter.

## 7. AI & third-party tool disclosure (rule 7.2)
- **Claude Code (Anthropic)** helped draft this README, the docs and the static mockup.
- **Chart.js** (MIT), loaded from cdnjs, is used in the mockup.
- No AI-generated images or videos are used. If any are added, they will be labelled.

## 8. License
MIT. See [LICENSE](LICENSE).

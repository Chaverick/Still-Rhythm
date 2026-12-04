# Still & Still Rhythm — Product & Feature Backlog

A living roadmap of ideas, check-ins, and design decisions across **Still** (camera-only) and **Still Rhythm** (camera + optional voice). Updated as we learn from real daily use.

> **Core Safety Principle:** Any self-improving detection must stay **recall-first** — never silently suppress alerts until shadow-mode verification proves real urges aren't being missed.

---

## Up Next (Near-Term)

| Priority | Item | Status | Notes |
| :--- | :--- | :--- | :--- |
| **High** | **Personalized Real-UI Demo Video (v2)** | Queued (needs your photo(s)) | Upgrade the 7/7 real-MediaPipe E2E demo video ([run_detection_demo.mjs](https://github.com/Chaverick/Still/blob/main/tests/e2e/run_detection_demo.mjs)) with: (1) **your face** (from 1 straight-on photo or 4 Photo Booth snaps, kept strictly local/private), (2) **UI spotlight highlights** calling out each reacting control/counter (`Hand near zone`, Pause modal, `Urges redirected`, `Face touches`, `Speaking · ✕`), and (3) a **Patterns & Insights** closing scene showing 7-day trends + "What came together" takeaways. |
| **High** | **Lip-Picking Awareness Mode** | Planned (requested by friends) | Dedicated lower-lip/mouth zone option (with careful drinking/eating/talking false-positive guards, reusing our visual lip-motion & pinch-posture signals). |
| **High** | **Local Hand-Pose Sample Collection** | Active now (zero behavior change) | Silently saves lightweight 8-number hand-pose snapshots (no video or images) on both real catches (`Auto-catch`, `Caught it`, `Grace`) and 1-tap labeled false alarms (`Eye scratch`, `Drink`, `Ear`, `Other`). Builds a real personal dataset before turning on any adaptive filter. |
| **Medium** | **Evaluate Hand Resets for Brow Urges** | Delayed +1 week (OOO) | Check in once back with ~5+ active desk days to review whether the rotating hand-reset cards on the `Calm` tab are getting used, or if guided breathing (currently the #1 tool) should stay front and center. |

---

## Check-In (Target: Late December 2026 · Delayed +1 Week for OOO)

> **Data-Gated Timeline:** Don't force this by calendar date while OOO — wait until local pose sample collection hits critical mass from real daily sessions.

### 1. Recall-Safe Self-Improving Local Detection (High Priority)
- **Activation Gate:** Only turn on once a critical mass of local examples is collected (e.g., at least **15 real catches** and **8 labeled false alarms**).
- **Shadow-Mode / Mid-Level Verification First:** Never silently suppress alerts right away. Start with a mid-level verification state that still prioritizes catching every real urge, showing a gentle prompt:
  > *"Predicted eye scratch — was that right? `[Yes, false alarm]` `[No, real urge]`"*
- **Safe Personal Tuning & Escape Hatch:** Compare confirmed false alarms, predicted false alarms, and corrected real urges to safely refine personal thresholds (for example, adding `+0.6s` extra grace time over the eyelid on brief eye rubs). Always include a **1-click Reset** to return to defaults.

### 2. Per-Microphone Auto-Calibration (Medium Priority — Still Rhythm)
- **Automatic Per-Mic Offsets (`deviceId`-keyed):** Save a separate voice volume (dBA) calibration offset for each microphone automatically (MacBook Built-in vs. AirPods vs. Logitech webcam mic).
- **Visible Active Mic:** Display the currently active microphone name so switching headphones or mics never throws off the comfort meter.

---

## Longer-Term Exploration (After 1+ Month of Daily Use)

- **Native macOS Menu-Bar App (Swift + Apple Vision):** If Still / Still Rhythm becomes an everyday staple, evaluate porting to a lightweight native Mac menu-bar app:
  - No Chrome tab required and no `chaverick.github.io` title bar.
  - ~4x lower battery usage.
  - Subtle native screen-edge tint visible over full-screen apps when muted.
- **Away-from-Desk Companion (Apple Watch):** Explore an Apple Watch companion for catching urges away from the desk (couch, bed, watching TV) if needed.

---

## Recently Shipped ✓

- **Full `Still` Parity Port (Camera-Only)** — ported all Still Rhythm improvements (minus mic/voice) into `Chaverick/Still` while preserving 100% of existing `still:*` localStorage data.
- **Privacy-First 4-Tier Analytics + Daily Gmail Report** — Cloudflare Worker + D1 (`still-pulse`) tracking Visits → Explorers → Good Visits (2m+) → Retained across both apps, with conditional daily Gmail digest & `?me=1` self-exclusion.
- **Reusable 7/7 Real MediaPipe E2E Detection Test & Demo Generator** — automated Playwright + real MediaPipe verification harness in `Chaverick/Still/tests/e2e/`.
- **Smart Opt-In Mic & Collapsible Voice Wave (Still Rhythm)** — collapsed-by-default persisted voice wave, direct `Begin (Camera + Mic)` hero button, clearer Camera vs. optional Mic intro, and 3-tier multi-day mic memory.
- **LinkedIn Open Graph Social Preview Cards + GitHub Footer Links** — `1200×630` dark-mode `og-preview.png` and `GitHub ↗` links live on both apps.
- **Fixed Face-Touch Tracking, Today Quick-Note & Smart Welcome Intro** — fingertip-only closest-region face touches, 1-line Quick Note on Today, and first-time intro auto-hidden for returning users.

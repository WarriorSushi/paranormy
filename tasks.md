# Paranormy — Build Tasks

## Phase 1: Project Setup
- [x] Create plan.md, design.md, prd.md, tasks.md
- [ ] Scaffold Next.js project with Tailwind, fonts, OLED theme
- [ ] Install dependencies: dexie, lucide-react
- [ ] Configure next.config.ts for static export + basePath
- [ ] Create .impeccable.md

## Phase 2: Core Layout
- [ ] Landing page (hero, features grid, CTA, footer)
- [ ] App layout (sidebar/bottom tabs, header)
- [ ] Case list dashboard (empty state + case cards)
- [ ] Create case modal/form

## Phase 3: Case Detail
- [ ] Case detail page with tabs (Tools, Evidence, Logs, Report)
- [ ] Evidence gallery component
- [ ] Log timeline component
- [ ] Case settings/edit

## Phase 4: Investigation Tools
- [ ] EMF Scanner
  - [ ] Magnetometer API integration (with fallback)
  - [ ] Real-time circular gauge (SVG)
  - [ ] Historical line chart
  - [ ] Anomaly detection + auto-logging
- [ ] Audio Recorder (EVP)
  - [ ] Web Audio API recording
  - [ ] Real-time waveform visualization (Canvas)
  - [ ] Frequency spectrum display
  - [ ] Playback with speed control
  - [ ] Save recording as evidence
- [ ] Photo Capture
  - [ ] Camera API (getUserMedia)
  - [ ] Timestamp + location overlay
  - [ ] Save to evidence gallery
- [ ] Environment Monitor
  - [ ] Ambient light sensor
  - [ ] Device motion/acceleration
  - [ ] Multi-gauge dashboard layout

## Phase 5: Data & Reports
- [ ] IndexedDB setup with Dexie
- [ ] CRUD operations for cases, evidence, logs
- [ ] Report generator (compile case data)
- [ ] Export as PDF (jsPDF or html2canvas)

## Phase 6: Polish & Deploy
- [ ] Mobile optimization (375px testing)
- [ ] Empty states for all views
- [ ] Loading states
- [ ] Error handling (sensor permission denied, etc.)
- [ ] QA check (qa-check.js)
- [ ] Screenshots (screenshot.js)
- [ ] Deploy to GitHub Pages
- [ ] Post to #deployed + #sf-updates

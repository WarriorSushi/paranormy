# Paranormy — Paranormal Investigation Toolkit

## What It Is
A professional-grade paranormal investigation toolkit that runs entirely in the browser. Think "ghost hunting command center" — multiple real-time sensor tools, evidence capture, case management, and investigation reports. All data stays on-device.

## Target Audience
- Paranormal investigation teams
- Ghost hunting enthusiasts
- Urban explorers
- Content creators doing paranormal content
- Curious people who want professional-looking investigation tools

## Why $30/mo
This replaces multiple expensive apps and physical equipment:
- EMF meters ($30-100 physical devices)
- EVP recorders ($50-200)
- Case management software
- Report generation tools

## Core Features (MVP)

### 1. Investigation Dashboard
- Create/manage investigation cases
- Log locations, dates, team members
- Evidence gallery per case
- Status tracking (planning → active → review → closed)

### 2. EMF Scanner
- Uses device magnetometer (Magnetometer API / DeviceMotion)
- Real-time gauge display with color-coded zones
- Historical graph showing readings over time
- Alert when readings exceed threshold
- Fallback: simulated mode when sensor unavailable

### 3. Audio Analyzer (EVP Tool)
- Web Audio API for recording
- Real-time waveform + frequency spectrum visualization
- Playback with speed control (0.25x to 2x)
- Mark segments as "evidence"
- Save recordings to case

### 4. Environment Monitor
- Temperature estimation (if available via sensors)
- Ambient light level (AmbientLightSensor)
- Device motion/vibration tracking
- Barometric pressure (if available)
- All readings displayed on live dashboard

### 5. Photo Evidence
- Camera capture with timestamp overlay
- Geolocation tagging
- Evidence notes per photo
- Gallery view within each case

### 6. Session Logger
- Timestamped text entries
- Auto-logged sensor anomalies
- Export session as PDF report

### 7. Investigation Report Generator
- Compile all evidence from a case
- Generate printable/shareable report
- Include sensor data, photos, audio clips, notes

## Tech Stack
- Next.js 16 (static export)
- Tailwind CSS (OLED dark theme)
- IndexedDB (Dexie.js) for case data persistence
- Web Audio API for EVP
- Sensor APIs (Magnetometer, AmbientLight, DeviceMotion)
- Canvas/SVG for real-time gauges and charts
- html2canvas or jsPDF for report generation

## Competitors
- Ghost Tube ($10 app)
- Paranormal Investigation Tools (iOS app)
- Ghost Hunting Tools (Android)
- None of them are web-based — this is the first professional web toolkit

## Monetization Path
- Free tier: 1 active case, basic tools
- Pro ($30/mo): unlimited cases, report generation, all tools, team features

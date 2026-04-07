# Paranormy — Design System

## Visual Direction
Dark, mysterious, professional. Not campy or horror-movie cheesy.
Think: a real investigation command center meets modern SaaS dashboard.

## Colors
- **Background:** #0a0a0b (OLED black)
- **Surface:** #111113 (cards, panels)
- **Surface elevated:** #18181b
- **Border:** #1e1e21
- **Primary:** teal-500 (#14b8a6) — clean, tech-forward
- **Accent:** amber-500 (#f59e0b) — alerts, anomalies, warnings
- **Danger:** red-500 (#ef4444) — high readings, critical alerts
- **Success:** emerald-500 (#10b981) — normal readings
- **Text primary:** #e4e4e7
- **Text secondary:** #71717a
- **BANNED:** violet, purple, fuchsia — never

## Typography
- **Display/Headings:** Space Grotesk — bold, technical feel
- **Body:** DM Sans — clean readability
- **Data/Readings:** JetBrains Mono — monospace for sensor values, timestamps

## Components
- Gauges: circular SVG with animated fill, glowing teal/amber/red based on reading
- Charts: dark background, teal line, subtle grid
- Cards: #111113 bg, 1px #1e1e21 border, rounded-xl
- Buttons: teal-500 primary, ghost secondary, no gradients
- Audio waveforms: teal on dark, real-time Canvas rendering
- Status badges: dot + text, colored per state

## Layout
- Sidebar navigation on desktop, bottom tabs on mobile
- Dashboard grid layout for investigation view
- Full-screen mode for active scanning tools
- Mobile-first: tools must work well on phone (handheld investigation)

## Icons
- Lucide only
- Key icons: Activity (EMF), Mic (audio), Camera, FileText (logs), Shield (cases), Radio (EVP), Compass, Thermometer, Eye

## Atmosphere
- Subtle scan lines or grid overlay on active tools (very subtle, not distracting)
- Pulsing glow on active readings
- Smooth transitions, no jarring animations
- Professional, not spooky — this is a tool, not a haunted house

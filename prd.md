# Paranormy — Product Requirements Document

## Overview
Paranormy is a browser-based paranormal investigation toolkit. All processing is client-side. Data persists in IndexedDB. No accounts, no server, no uploads.

## User Flow
1. Land on homepage → see product overview + CTA to launch toolkit
2. Enter dashboard → see list of investigation cases (or empty state)
3. Create a new case → name, location, date, notes
4. Open a case → see tabbed interface: Tools | Evidence | Logs | Report
5. Use tools → EMF scanner, audio recorder, photo capture, environment monitor
6. Evidence auto-saves to the case
7. Generate a report → PDF export of all findings

## Pages
1. `/` — Landing page (hero, features, CTA)
2. `/app` — Main dashboard (case list, create new)
3. `/app/case/[id]` — Case detail (tabs: tools, evidence, logs, report)
4. `/app/case/[id]/emf` — Full-screen EMF scanner
5. `/app/case/[id]/audio` — Full-screen audio recorder/analyzer
6. `/app/case/[id]/photo` — Camera capture
7. `/app/case/[id]/environment` — Environment monitor dashboard

## Data Model (IndexedDB via Dexie)
```
Case {
  id: string (uuid)
  name: string
  location: string
  date: string
  status: 'planning' | 'active' | 'review' | 'closed'
  notes: string
  createdAt: number
  updatedAt: number
}

Evidence {
  id: string (uuid)
  caseId: string
  type: 'emf' | 'audio' | 'photo' | 'note'
  data: Blob | string
  metadata: {
    timestamp: number
    location?: { lat: number, lng: number }
    sensorReadings?: object
    notes?: string
  }
  createdAt: number
}

LogEntry {
  id: string (uuid)
  caseId: string
  timestamp: number
  type: 'manual' | 'anomaly' | 'system'
  message: string
}
```

## Technical Requirements
- Static export (GitHub Pages)
- No server, no API calls
- IndexedDB for all persistence
- Service worker for offline support (future)
- Responsive: works on mobile (primary use case is handheld)
- Camera, microphone, sensor permissions requested only when tool is opened
- Graceful degradation when sensors unavailable

## Non-functional
- First contentful paint < 1.5s
- All tools work offline after first load
- Zero data leaves the device
- Accessibility: keyboard navigation, screen reader labels

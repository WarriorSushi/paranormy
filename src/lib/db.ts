import Dexie, { type EntityTable } from 'dexie';

export interface Case {
  id: string;
  name: string;
  location: string;
  date: string;
  status: 'planning' | 'active' | 'review' | 'closed';
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface Evidence {
  id: string;
  caseId: string;
  type: 'emf' | 'audio' | 'photo' | 'note';
  data: string; // base64 or text
  thumbnail?: string; // base64 thumbnail for photos
  metadata: {
    timestamp: number;
    location?: { lat: number; lng: number };
    sensorReadings?: Record<string, number>;
    notes?: string;
    duration?: number;
    filename?: string;
  };
  createdAt: number;
}

export interface LogEntry {
  id: string;
  caseId: string;
  timestamp: number;
  type: 'manual' | 'anomaly' | 'system';
  message: string;
}

const db = new Dexie('ParanormyDB') as Dexie & {
  cases: EntityTable<Case, 'id'>;
  evidence: EntityTable<Evidence, 'id'>;
  logs: EntityTable<LogEntry, 'id'>;
};

db.version(1).stores({
  cases: 'id, status, createdAt',
  evidence: 'id, caseId, type, createdAt',
  logs: 'id, caseId, timestamp, type',
});

export { db };

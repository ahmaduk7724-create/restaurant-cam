import { useState } from 'react';
import type { ObservationRecord } from '../services/monitorApi';

interface CameraPanelProps {
  onObservationCreated: (record: ObservationRecord) => void;
}

export function CameraPanel({ onObservationCreated }: CameraPanelProps) {
  const [zone, setZone] = useState('Kitchen');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;

    const record: ObservationRecord = {
      id: crypto.randomUUID(),
      zone,
      source: 'manual',
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };

    onObservationCreated(record);
    setNote('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-4"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          placeholder="Zone (e.g. Kitchen)"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Observation note..."
          className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <button
          type="submit"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Add Log
        </button>
      </div>
    </form>
  );
}

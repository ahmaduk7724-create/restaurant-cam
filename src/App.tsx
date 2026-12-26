import { useEffect, useState } from 'react';
import { CameraPanel } from './components/CameraPanel';
import { fetchObservations, ObservationRecord } from './services/monitorApi';

export function App() {
  const [logs, setLogs] = useState<ObservationRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchObservations()
      .then(setLogs)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Unable to load logs')
      );
  }, []);

  const handleCreated = (record: ObservationRecord) => {
    setLogs((prev) => [record, ...prev]);
    setError(null);
  };

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-6 bg-slate-950 p-4 text-white">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Restaurant AI Monitor</h1>
        <p className="text-sm text-slate-400">
          Live camera capture, uploads, and observation history
        </p>
      </header>

      <CameraPanel onObservationCreated={handleCreated} />

      {error && (
        <p className="rounded-lg border border-amber-600/50 bg-amber-950/50 p-3 text-sm text-amber-200">
          {error}
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Recent Logs</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-400">No observations yet.</p>
        ) : (
          <div className="space-y-3">
            {logs.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {item.zone} • {item.source}
                  </span>
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1 text-sm text-slate-100">{item.summary}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;

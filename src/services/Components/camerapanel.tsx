import React, { useEffect, useRef, useState } from 'react';
import {
  CameraFacingMode,
  INTERVAL_OPTIONS,
  RESTAURANT_ZONES,
  RestaurantZone,
} from '../types';
import {
  analyzeCameraFrame,
  analyzeUploadedImage,
  ObservationRecord,
} from '../services/monitorApi';

interface CameraPanelProps {
  onObservationCreated?: (record: ObservationRecord) => void;
}

export const CameraPanel: React.FC<CameraPanelProps> = ({
  onObservationCreated,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [zone, setZone] = useState<RestaurantZone>(RESTAURANT_ZONES[0]);
  const [facingMode, setFacingMode] = useState<CameraFacingMode>('environment');
  const [intervalSec, setIntervalSec] = useState<number>(0);
  const [streaming, setStreaming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string>('Ready');

  const startCamera = async (mode: CameraFacingMode = facingMode) => {
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStreaming(true);
      setStatus(`Camera live (${mode})`);
    } catch {
      setStatus('Camera permission denied or unavailable');
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    stream?.getTracks().forEach((track) => track.stop());
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreaming(false);
  };

  const handleCapture = async () => {
    if (!videoRef.current || !streaming || busy) return;
    setBusy(true);
    setStatus('Capturing & analyzing frame...');
    try {
      const record = await analyzeCameraFrame(videoRef.current, zone);
      onObservationCreated?.(record);
      setStatus(`Saved log for ${zone}`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Capture failed');
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || busy) return;
    setBusy(true);
    setStatus('Uploading photo...');
    try {
      const record = await analyzeUploadedImage(file, zone);
      onObservationCreated?.(record);
      setStatus(`Uploaded & logged for ${zone}`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  useEffect(() => {
    if (!streaming || intervalSec <= 0) return;
    const id = window.setInterval(() => {
      void handleCapture();
    }, intervalSec * 1000);
    return () => window.clearInterval(id);
  }, [streaming, intervalSec, zone, busy]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const toggleFacing = () => {
    const next: CameraFacingMode =
      facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (streaming) {
      void startCamera(next);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Restaurant Camera Monitor</h2>
        <span className="text-xs text-emerald-400">{status}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <select
          value={zone}
          onChange={(e) => setZone(e.target.value as RestaurantZone)}
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm"
        >
          {RESTAURANT_ZONES.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>

        <select
          value={intervalSec}
          onChange={(e) => setIntervalSec(Number(e.target.value))}
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm"
        >
          {INTERVAL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Auto: {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-lg bg-black">
        <video
          ref={videoRef}
          playsInline
          muted
          className="aspect-video w-full object-cover"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {!streaming ? (
          <button
            type="button"
            onClick={() => void startCamera()}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium hover:bg-emerald-500"
          >
            Start Camera
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => void handleCapture()}
              disabled={busy}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              Capture Now
            </button>
            <button
              type="button"
              onClick={toggleFacing}
              className="rounded-lg bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600"
            >
              Flip Camera
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="rounded-lg bg-rose-600 px-3 py-2 text-sm hover:bg-rose-500"
            >
              Stop
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
          className="rounded-lg border border-slate-600 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
        >
          Upload Photo
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => void handleFileChange(e)}
          className="hidden"
        />
      </div>
    </div>
  );
};

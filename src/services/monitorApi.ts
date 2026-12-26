const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export interface ObservationRecord {
  id: string;
  zone: string;
  source: 'camera' | 'upload';
  imageUrl: string;
  summary: string;
  createdAt: string;
}

export async function analyzeUploadedImage(
  file: File,
  zone: string
): Promise<ObservationRecord> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('zone', zone);

  const res = await fetch(`${API_BASE}/api/observations/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upload failed (${res.status})`);
  }
  return res.json();
}

export async function analyzeCameraFrame(
  video: HTMLVideoElement,
  zone: string
): Promise<ObservationRecord> {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth || 1280;
  canvas.height = video.videoHeight || 720;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context unavailable');
  }
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85)
  );
  if (!blob) {
    throw new Error('Failed to capture camera frame');
  }

  const file = new File([blob], `frame-${Date.now()}.jpg`, {
    type: 'image/jpeg',
  });
  return analyzeUploadedImage(file, zone);
}

export async function fetchObservations(): Promise<ObservationRecord[]> {
  const res = await fetch(`${API_BASE}/api/observations`);
  if (!res.ok) {
    throw new Error(`Failed to fetch logs (${res.status})`);
  }
  return res.json();
}

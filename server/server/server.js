import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const app = express();
const PORT = process.env.PORT || 4000;

const uploadDir = path.join(process.cwd(), 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.jpg') || '.jpg';
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({ storage });
const observations = [];

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/observations', (_req, res) => {
  res.json(observations);
});

app.post('/api/observations/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Image file is required' });
  }

  const zone = String(req.body?.zone || 'Kitchen');
  const record = {
    id: crypto.randomUUID(),
    zone,
    source: req.file.originalname?.startsWith('frame-') ? 'camera' : 'upload',
    imageUrl: `/uploads/${req.file.filename}`,
    summary: `Captured ${zone} frame (${Math.round(req.file.size / 1024)} KB) — ready for AI review.`,
    createdAt: new Date().toISOString(),
  };

  observations.unshift(record);
  return res.status(201).json(record);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

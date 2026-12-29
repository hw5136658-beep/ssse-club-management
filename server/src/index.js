import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import './db.js';
import { queryOne } from './db.js';
import { seedDatabase } from './seed.js';
import { getTunnelUrl, startTunnel } from './tunnel.js';

import authRouter from './routes/auth.js';
import clubsRouter from './routes/clubs.js';
import membersRouter from './routes/members.js';
import eventsRouter from './routes/events.js';
import registrationsRouter from './routes/registrations.js';
import announcementsRouter from './routes/announcements.js';
import joinRequestsRouter from './routes/joinRequests.js';
import statsRouter from './routes/stats.js';

import { authenticateToken, requireRole } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Helper to get local network IPv4 addresses for cross-device access (phones, tablets, etc.)
function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if ((iface.family === 'IPv4' || iface.family === 4) && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  return addresses;
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads if needed
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Network information for cross-device access (Mobile phones, tablets, public internet)
app.get('/api/network-info', (req, res) => {
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  const originFromReq = host ? `${protocol}://${host}` : null;
  const isCloudHost = originFromReq && !originFromReq.includes('localhost') && !originFromReq.includes('127.0.0.1');

  const ips = getLocalIpAddresses();
  const primaryIp = ips[0] || 'localhost';
  const publicUrl = isCloudHost ? originFromReq : getTunnelUrl();
  const networkUrl = isCloudHost ? originFromReq : (publicUrl || `http://${primaryIp}:${PORT}`);

  res.json({
    port: PORT,
    ips,
    primaryIp,
    publicUrl,
    localUrl: `http://localhost:${PORT}`,
    networkUrl,
    allUrls: [
      ...(publicUrl ? [publicUrl] : []),
      ...ips.map(ip => `http://${ip}:${PORT}`)
    ]
  });
});

// Seed API endpoint for easy reset from UI (Admin only)
app.post('/api/reset-seed', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    seedDatabase();
    res.json({ message: 'Database reset and seeded with demo college data successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset database' });
  }
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/clubs', clubsRouter);
app.use('/api/clubs/:clubId/members', membersRouter);
app.use('/api/clubs/:clubId/announcements', announcementsRouter);
app.use('/api/clubs/:clubId/join-requests', joinRequestsRouter);
app.use('/api/events', eventsRouter);
app.use('/api/registrations', registrationsRouter);
app.use('/api/stats', statsRouter);

// Serve built frontend assets if dist folder exists
const clientDistPath = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// Graceful process error handlers
process.on('uncaughtException', (err) => {
  console.error('Unhandled Exception:', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Promise Rejection:', reason);
});

// Auto-seed if database is empty
try {
  const clubCount = queryOne('SELECT COUNT(*) as count FROM clubs').count;
  if (clubCount === 0) {
    console.log('⚡ Empty database detected. Seeding sample college data...');
    seedDatabase();
  }
} catch (e) {
  console.error('Error during auto-seed check:', e);
}

// Bind to 0.0.0.0 so that any phone, tablet, or PC on any network can open the app!
app.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIpAddresses();
  const publicUrl = !process.env.RENDER ? startTunnel(PORT) : null;

  console.log(`\n===============================================================`);
  console.log(`🚀 College Club & Event Management Server is LIVE!`);
  if (publicUrl) {
    console.log(`🌍 PUBLIC INTERNET URL:    ${publicUrl}`);
    console.log(`   (Works on ANY phone worldwide on 4G/5G/Wi-Fi without same Wi-Fi!)`);
  }
  console.log(`💻 Local Computer Access:   http://localhost:${PORT}`);
  if (ips.length > 0) {
    ips.forEach(ip => {
      console.log(`📱 Local Wi-Fi Device:     http://${ip}:${PORT}`);
    });
  }
  console.log(`===============================================================\n`);
});

export default app;

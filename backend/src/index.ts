import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';

import employeesRouter from './routes/employees.js';
import checkinRouter from './routes/checkin.js';
import attendanceRouter from './routes/attendance.js';
import serverInfoRouter, { setServerPort } from './routes/serverInfo.js';
import { getNetworkInfo } from './utils/networkInfo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
  console.log('[Server] Created uploads directory');
}

// Middleware
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api/employees', employeesRouter);
app.use('/api/checkin', checkinRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/server-info', serverInfoRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Set server port for server-info route
setServerPort(PORT);

// Start server
app.listen(PORT, '0.0.0.0', () => {
  const networkInfo = getNetworkInfo(PORT);
  
  console.log('\n========================================');
  console.log('  🚀 MobileAttend Backend Server');
  console.log('========================================\n');
  console.log(`  Local:    http://localhost:${PORT}`);
  console.log(`  Network:  ${networkInfo.url}`);
  console.log('\n  Share the Network URL with employees');
  console.log('  to access the check-in app.\n');
  console.log('========================================\n');
});


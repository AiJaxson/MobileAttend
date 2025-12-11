import { Router, Request } from 'express';
import multer from 'multer';
import path from 'path';
import { addCheckIn, hasCheckedInToday } from '../store/memoryStore.js';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `selfie-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

interface CheckInBody {
  employeeId: string;
  employeeName: string;
  department: string;
}

/**
 * POST /api/checkin
 * Submit a check-in with selfie
 */
router.post('/', upload.single('selfie'), (req: Request<object, object, CheckInBody>, res) => {
  try {
    const { employeeId, employeeName, department } = req.body;
    const file = req.file;

    // Validation
    if (!employeeId || !employeeName || !department) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    if (!file) {
      res.status(400).json({ error: 'Selfie is required' });
      return;
    }

    const empId = parseInt(employeeId, 10);
    if (isNaN(empId)) {
      res.status(400).json({ error: 'Invalid employee ID' });
      return;
    }

    // Check if already checked in today
    if (hasCheckedInToday(empId)) {
      res.status(409).json({ error: 'Already checked in today' });
      return;
    }

    // Record the check-in
    const record = addCheckIn(empId, employeeName, department, file.filename);

    res.status(201).json(record);
  } catch (error) {
    console.error('[CheckIn] Error:', error);
    res.status(500).json({ error: 'Failed to process check-in' });
  }
});

export default router;


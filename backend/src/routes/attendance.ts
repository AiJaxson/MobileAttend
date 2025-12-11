import { Router } from 'express';
import { getAttendanceStatus } from '../store/memoryStore.js';

const router = Router();

/**
 * GET /api/attendance
 * Returns today's attendance status
 */
router.get('/', (_req, res) => {
  const status = getAttendanceStatus();
  res.json(status);
});

export default router;


import { Router } from 'express';
import { getEmployees } from '../store/memoryStore.js';

const router = Router();

/**
 * GET /api/employees
 * Returns list of all employees for autocomplete
 */
router.get('/', (_req, res) => {
  const employees = getEmployees();
  res.json(employees);
});

export default router;


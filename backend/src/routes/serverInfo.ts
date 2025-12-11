import { Router } from 'express';
import { getNetworkInfo } from '../utils/networkInfo.js';

const router = Router();

// Will be set by the main server
let serverPort = 3001;

export const setServerPort = (port: number) => {
  serverPort = port;
};

/**
 * GET /api/server-info
 * Returns server network information
 */
router.get('/', (_req, res) => {
  const info = getNetworkInfo(serverPort);
  res.json(info);
});

export default router;


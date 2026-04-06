import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  saveMetrics, getLatestMetrics, getMetricsHistory,
  logOneRM, getOneRMLogs, previewCalculations
} from '../controllers/calculationsController.js';

const router = Router();
router.use(authenticate);

router.post('/preview', previewCalculations);
router.post('/metrics', saveMetrics);
router.get('/metrics/latest', getLatestMetrics);
router.get('/metrics/latest/:userId', getLatestMetrics);
router.get('/metrics/history', getMetricsHistory);
router.get('/metrics/history/:userId', getMetricsHistory);
router.post('/one-rm', logOneRM);
router.get('/one-rm', getOneRMLogs);

export default router;

import { Router } from 'express';
import multer from 'multer';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getMealPlans, createMealPlan,
  getMealLogs, createMealLog, updateMealLog,
  addProgressPhoto, getProgressPhotos
} from '../controllers/mealController.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const router = Router();
router.use(authenticate);

router.get('/plans', getMealPlans);
router.post('/plans', authorize('gym_admin', 'trainer'), createMealPlan);
router.get('/logs', getMealLogs);
router.get('/logs/:userId', authorize('gym_admin', 'trainer'), getMealLogs);
router.post('/logs', upload.single('photo'), createMealLog);
router.patch('/logs/:id', updateMealLog);
router.post('/progress', upload.single('photo'), addProgressPhoto);
router.get('/progress', getProgressPhotos);
router.get('/progress/:userId', authorize('gym_admin', 'trainer'), getProgressPhotos);

export default router;

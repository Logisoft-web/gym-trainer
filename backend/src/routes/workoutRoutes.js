import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { getWorkouts, getWorkoutDetail, createWorkout, deleteWorkout } from '../controllers/workoutController.js';

const router = Router();
router.use(authenticate);

router.get('/', getWorkouts);
router.get('/:id', getWorkoutDetail);
router.post('/', authorize('gym_admin', 'trainer'), createWorkout);
router.delete('/:id', authorize('gym_admin', 'trainer'), deleteWorkout);

export default router;

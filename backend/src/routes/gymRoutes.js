import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { getGyms, createGym, updateGym, getGymUsers, createUser, updateUser } from '../controllers/gymController.js';

const router = Router();
router.use(authenticate);

router.get('/', authorize('superadmin'), getGyms);
router.post('/', authorize('superadmin'), createGym);
router.put('/:id', authorize('superadmin'), updateGym);
router.get('/:gymId/users', authorize('superadmin', 'gym_admin', 'trainer'), getGymUsers);
router.post('/users', authorize('superadmin', 'gym_admin', 'trainer'), createUser);
router.put('/users/:id', authorize('superadmin', 'gym_admin'), updateUser);

export default router;

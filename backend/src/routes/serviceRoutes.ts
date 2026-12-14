import { Router } from 'express';
import {
  createService,
  getAllServices,
  getActiveServices,
  updateService,
  updateServiceStatus,
  setDefaultService,
  deleteService,
} from '../controllers/serviceController';
import { protect } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateMiddleware';
import {
  createServiceSchema,
  updateServiceSchema,
  updateServiceStatusSchema,
} from '../validators/serviceValidator';

const router = Router();

router.use(protect);

router.get('/active', getActiveServices);
router.get('/', getAllServices);
router.post('/', validateBody(createServiceSchema), createService);
router.put('/:id', validateBody(updateServiceSchema), updateService);
router.patch(
  '/:id/status',
  validateBody(updateServiceStatusSchema),
  updateServiceStatus
);
router.patch('/:id/default', setDefaultService);
router.delete('/:id', deleteService);

export default router;

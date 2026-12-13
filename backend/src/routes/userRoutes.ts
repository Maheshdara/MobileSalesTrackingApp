import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  updateBusinessSettings,
} from '../controllers/userController';
import { protect } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateMiddleware';
import {
  updateProfileSchema,
  changePasswordSchema,
  businessSettingsSchema,
} from '../validators/authValidator';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', validateBody(updateProfileSchema), updateProfile);
router.put(
  '/change-password',
  validateBody(changePasswordSchema),
  changePassword
);
router.put(
  '/business-settings',
  validateBody(businessSettingsSchema),
  updateBusinessSettings
);

export default router;

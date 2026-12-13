import { Router } from 'express';
import {
  getSalesReport,
  getServiceSummaryReport,
} from '../controllers/reportController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.get('/sales', getSalesReport);
router.get('/service-summary', getServiceSummaryReport);

export default router;

import { Router } from 'express';
import {
  getSummary,
  getSalesTrend,
  getServiceRevenue,
} from '../controllers/dashboardController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.get('/summary', getSummary);
router.get('/sales-trend', getSalesTrend);
router.get('/service-revenue', getServiceRevenue);

export default router;

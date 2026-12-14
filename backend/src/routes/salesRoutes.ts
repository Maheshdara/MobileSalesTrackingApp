import { Router } from 'express';
import {
  createSale,
  getSales,
  getSaleById,
  updateSale,
  deleteSale,
  bulkDeleteSales,
} from '../controllers/salesController';
import { protect } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateMiddleware';
import {
  createSaleSchema,
  updateSaleSchema,
  bulkDeleteSalesSchema,
} from '../validators/salesValidator';

const router = Router();

router.use(protect);

router.get('/', getSales);
router.post('/', validateBody(createSaleSchema), createSale);
router.post('/bulk-delete', validateBody(bulkDeleteSalesSchema), bulkDeleteSales);
router.delete('/bulk', validateBody(bulkDeleteSalesSchema), bulkDeleteSales);
router.get('/:id', getSaleById);
router.put('/:id', validateBody(updateSaleSchema), updateSale);
router.delete('/:id', deleteSale);

export default router;

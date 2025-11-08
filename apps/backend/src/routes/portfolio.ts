import { Router } from 'express';
import { PortfolioController } from '../controllers/PortfolioController';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const portfolioController = new PortfolioController();

router.use(authenticateToken);

router.get('/', portfolioController.getPortfolio);
router.post('/', portfolioController.addHolding);
router.put('/:id', portfolioController.updateHolding);
router.delete('/:id', portfolioController.removeHolding);

export default router;
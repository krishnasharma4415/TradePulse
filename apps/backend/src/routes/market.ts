import { Router } from 'express';
import { MarketController } from '../controllers/MarketController';

const router = Router();
const marketController = new MarketController();

router.get('/quote/:symbol', marketController.getQuote);
router.get('/quotes', marketController.getMultipleQuotes);
router.get('/movers', marketController.getTopMovers);
router.get('/search', marketController.searchSymbols);

export default router;
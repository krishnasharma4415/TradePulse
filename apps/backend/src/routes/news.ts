import { Router } from 'express';
import { NewsController } from '../controllers/NewsController';

const router = Router();
const newsController = new NewsController();

router.get('/', newsController.getNews);
router.get('/symbol/:symbol', newsController.getNewsForSymbol);
router.get('/sentiment', newsController.getNewsWithSentiment);
router.post('/sentiment', newsController.analyzeSentiment);

export default router;
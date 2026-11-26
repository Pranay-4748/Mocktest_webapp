import express from 'express';
import { submitQuestionRequest, getMyQuestionRequests } from '../controllers/questionRequest.student.controller.js';
import { protectUser } from '../middleware/auth.js';

const router = express.Router();
router.use(protectUser);

router.post('/', submitQuestionRequest);
router.get('/', getMyQuestionRequests);

export default router;

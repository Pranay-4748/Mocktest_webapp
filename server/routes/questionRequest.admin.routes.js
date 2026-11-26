import express from 'express';
import { getQuestionRequests, approveQuestionRequest, rejectQuestionRequest } from '../controllers/questionRequest.admin.controller.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();
router.use(protectAdmin);

router.get('/', getQuestionRequests);
router.put('/:id/approve', approveQuestionRequest);
router.put('/:id/reject', rejectQuestionRequest);

export default router;

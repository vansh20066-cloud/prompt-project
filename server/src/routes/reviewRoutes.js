import { Router } from 'express';
import { ReviewRequestSchema } from '../../../shared/reviewSchema.js';
import { createCodeReview } from '../services/reviewService.js';

export const reviewRouter = Router();

reviewRouter.post('/', async (req, res, next) => {
  try {
    // Validate request structure
    const validatedInput = ReviewRequestSchema.parse(req.body);

    // Call review service
    const reviewResult = await createCodeReview(validatedInput);

    return res.status(200).json(reviewResult);
  } catch (err) {
    next(err);
  }
});

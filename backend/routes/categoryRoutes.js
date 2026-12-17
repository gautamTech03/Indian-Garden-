
import express from 'express';
import { getPublicCategories } from '../controllers/adminCategoryController.js';

const router = express.Router();

// Public category list for the customer website
router.get('/', getPublicCategories);

export default router;

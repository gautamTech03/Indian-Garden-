
import express from 'express';

import { adminLogin } from '../controllers/adminController.js';

import {
  getDashboardStats,
} from '../controllers/adminDashboardController.js';

import {
  getAdminProducts,
  addAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
} from '../controllers/adminProductController.js';

import {
  getAdminCustomers,
  getAdminCustomerById,
} from '../controllers/adminCustomerController.js';

import {
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
} from '../controllers/adminOrderController.js';

import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
} from '../controllers/adminCategoryController.js';

import { protectAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Admin login
router.post('/login', adminLogin);

// Dashboard statistics
router.get('/dashboard/stats', protectAdmin, getDashboardStats);

// Product management
router.get('/products', protectAdmin, getAdminProducts);
router.post('/products', protectAdmin, addAdminProduct);
router.put('/products/:id', protectAdmin, updateAdminProduct);
router.delete('/products/:id', protectAdmin, deleteAdminProduct);

// Customer management
router.get('/customers', protectAdmin, getAdminCustomers);
router.get('/customers/:id', protectAdmin, getAdminCustomerById);

// Order management
router.get('/orders', protectAdmin, getAdminOrders);
router.get('/orders/:id', protectAdmin, getAdminOrderById);
router.patch('/orders/:id/status', protectAdmin, updateAdminOrderStatus);

// Category management
router.get('/categories', protectAdmin, getAdminCategories);
router.post('/categories', protectAdmin, createAdminCategory);
router.put('/categories/:id', protectAdmin, updateAdminCategory);
router.delete('/categories/:id', protectAdmin, deleteAdminCategory);

export default router;

import express from 'express';
import {
  getTodayMeal,
  getMeals,
  getMealByDate,
  getMealById,
  createMeal,
  updateMeal,
  deleteMeal,
  getMealHistory,
  getDashboardStats,
} from '../controllers/mealController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/today', getTodayMeal);
router.get('/date/:date', getMealByDate);
router.get('/', getMeals);

// Manager / Admin routes
router.get('/stats', protect, managerOrAdmin, getDashboardStats);
router.get('/history', protect, managerOrAdmin, getMealHistory);
router.post('/', protect, managerOrAdmin, createMeal);
router.get('/:id', protect, managerOrAdmin, getMealById);
router.put('/:id', protect, managerOrAdmin, updateMeal);
router.delete('/:id', protect, managerOrAdmin, deleteMeal);

export default router;

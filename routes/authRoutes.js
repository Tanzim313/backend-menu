import express from 'express';
import { register, login, getMe, createAdmin, createManager, getAllUsers, updateUserRole } from '../controllers/authController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/create-admin', protect, adminOnly, createAdmin);
router.post('/create-manager', protect, adminOnly, createManager);
router.get('/users', protect, adminOnly, getAllUsers);
router.put('/users/:id/role', protect, adminOnly, updateUserRole);

export default router;

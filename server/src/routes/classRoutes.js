import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = express.Router();

// Placeholder for class routes
// Normally would import controllers like:
// import { getClasses, getClass, createClass, updateClass, deleteClass } from '../controllers/classController.js';
import {
  getClasses,
  getClass,
  createClass,
  updateClass,
  deleteClass,
  enrollStudent,
  removeStudent
} from '../controllers/classController.js';
// Example routes
router.get('/', protect, authorize('admin', 'teacher', 'student'), getClasses);

router.post('/', protect, authorize(User.ADMIN, User.TEACHER), createClass);

router.get('/:id', protect, (req, res) => getClass);

router.put('/:id', protect, authorize(User.ADMIN, User.TEACHER), updateClass);

router.delete('/:id', protect, authorize(User.ADMIN), (req, res) => deleteClass);

// Enrollment routes
router.post('/:id/enroll', protect, (req, res) => enrollStudent);

router.delete('/:id/enroll/:studentId', protect, removeStudent);

export default router;
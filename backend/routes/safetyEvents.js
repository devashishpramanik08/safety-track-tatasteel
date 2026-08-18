/**
 * Safety Event routes — Feature 6: Safety Calendar
 * All authenticated users can GET; only admin can POST/PATCH/DELETE.
 */
const express = require('express');
const { body } = require('express-validator');
const { protect, restrictTo } = require('../middleware/auth');
const {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/safetyEventController');

const router = express.Router();

const createValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('type').isIn(['Fire Drill', 'Audit', 'Toolbox Talk', 'Training'])
    .withMessage('Invalid event type'),
  body('department').notEmpty().withMessage('Department is required'),
  body('date').isISO8601().withMessage('Date must be a valid ISO date'),
  body('description').optional().isLength({ max: 1000 }),
];

// All routes require authentication
router.use(protect);

router.get('/', getEvents);
router.post('/', restrictTo('admin'), createValidation, createEvent);
router.patch('/:id', restrictTo('admin'), updateEvent);
router.delete('/:id', restrictTo('admin'), deleteEvent);

module.exports = router;

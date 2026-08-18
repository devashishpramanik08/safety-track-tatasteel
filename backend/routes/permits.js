/**
 * Permit routes — Feature 1: PTW Module
 * All routes require JWT authentication. Approve/Reject restricted to admin.
 */
const express = require('express');
const { body } = require('express-validator');
const { protect, restrictTo } = require('../middleware/auth');
const {
  createPermit,
  getPermits,
  getPermitById,
  approvePermit,
  rejectPermit,
} = require('../controllers/permitController');

const router = express.Router();

const createValidation = [
  body('permitType').isIn(['Hot Work', 'Confined Space', 'Electrical', 'Working at Height'])
    .withMessage('Invalid permit type'),
  body('department').notEmpty().withMessage('Department is required'),
  body('validFrom').isISO8601().withMessage('Valid from must be a valid date'),
  body('validTo').isISO8601().withMessage('Valid to must be a valid date'),
  body('workDescription').optional().isLength({ max: 1000 }),
];

// All routes require authentication
router.use(protect);

router.get('/', getPermits);
router.post('/', createValidation, createPermit);
router.get('/:id', getPermitById);
router.patch('/:id/approve', restrictTo('admin'), approvePermit);
router.patch('/:id/reject', restrictTo('admin'), rejectPermit);

module.exports = router;

const express = require('express');
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const { protect, restrictTo } = require('../middleware/auth');
const {
  createIncident,
  getMyIncidents,
  getAllIncidents,
  getIncidentById,
  updateIncident,
  getAnalytics,
} = require('../controllers/incidentController');

const router = express.Router();

// ─── Multer config for photo uploads ─────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `incident-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) return cb(null, true);
  cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter,
});

// ─── Validation ───────────────────────────────────────────────────────────────
const createValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 5, max: 200 }),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 }),
  body('department').notEmpty().withMessage('Department is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('severity')
    .isIn(['Low', 'Medium', 'High', 'Critical'])
    .withMessage('Invalid severity level'),
];

const updateValidation = [
  body('status')
    .optional()
    .isIn(['Open', 'In Progress', 'Resolved'])
    .withMessage('Invalid status'),
  body('adminRemarks').optional().isLength({ max: 1000 }).withMessage('Remarks too long'),
];

// ─── All routes require authentication ───────────────────────────────────────
router.use(protect);

// Analytics (admin only) — must be before /:id to avoid route conflict
router.get('/analytics/summary', restrictTo('admin'), getAnalytics);

// Employee: get their own incidents
router.get('/my', getMyIncidents);

// Admin: get all incidents
router.get('/', restrictTo('admin'), getAllIncidents);

// Create new incident (any authenticated user)
router.post('/', upload.single('photo'), createValidation, createIncident);

// Get single incident (employee: own only; admin: any)
router.get('/:id', getIncidentById);

// Admin: update status / remarks
router.patch('/:id', restrictTo('admin'), updateValidation, updateIncident);

module.exports = router;

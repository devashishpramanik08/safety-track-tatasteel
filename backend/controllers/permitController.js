/**
 * permitController — Feature 1: Permit to Work (PTW) Module
 * Handles CRUD + approval workflow for work permits.
 */
const Permit = require('../models/Permit');

/**
 * POST /api/permits
 * Any authenticated user can request a permit
 */
const createPermit = async (req, res, next) => {
  try {
    const { permitType, department, validFrom, validTo, precautions, workDescription } = req.body;

    const permit = await Permit.create({
      permitType,
      department,
      validFrom,
      validTo,
      precautions: Array.isArray(precautions) ? precautions : [],
      workDescription: workDescription || '',
      requestedBy: req.user._id,
    });

    await permit.populate('requestedBy', 'name email department employeeId');

    res.status(201).json({ message: 'Permit request submitted successfully', permit });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/permits
 * Admin: all permits | Employee: own permits only
 */
const getPermits = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { requestedBy: req.user._id };

    // Optional status filter
    if (req.query.status) filter.status = req.query.status;

    // Mark expired permits before returning
    await Permit.updateMany(
      { status: 'Approved', validTo: { $lt: new Date() } },
      { $set: { status: 'Expired' } }
    );

    const permits = await Permit.find(filter)
      .populate('requestedBy', 'name email department employeeId')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ permits });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/permits/:id
 * Get a single permit (employee: own only; admin: any)
 */
const getPermitById = async (req, res, next) => {
  try {
    const permit = await Permit.findById(req.params.id)
      .populate('requestedBy', 'name email department employeeId')
      .populate('approvedBy', 'name email');

    if (!permit) return res.status(404).json({ message: 'Permit not found.' });

    if (
      req.user.role === 'employee' &&
      permit.requestedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ permit });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/permits/:id/approve
 * Admin only: approve a pending permit
 */
const approvePermit = async (req, res, next) => {
  try {
    const permit = await Permit.findById(req.params.id);
    if (!permit) return res.status(404).json({ message: 'Permit not found.' });
    if (permit.status !== 'Pending') {
      return res.status(400).json({ message: `Cannot approve a permit with status: ${permit.status}` });
    }

    permit.status = 'Approved';
    permit.approvedBy = req.user._id;
    await permit.save();

    await permit.populate('requestedBy', 'name email department employeeId');
    await permit.populate('approvedBy', 'name email');

    res.json({ message: 'Permit approved successfully', permit });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/permits/:id/reject
 * Admin only: reject a pending permit
 */
const rejectPermit = async (req, res, next) => {
  try {
    const permit = await Permit.findById(req.params.id);
    if (!permit) return res.status(404).json({ message: 'Permit not found.' });
    if (permit.status !== 'Pending') {
      return res.status(400).json({ message: `Cannot reject a permit with status: ${permit.status}` });
    }

    permit.status = 'Rejected';
    permit.approvedBy = req.user._id; // record who rejected
    permit.rejectionReason = req.body.rejectionReason || '';
    await permit.save();

    await permit.populate('requestedBy', 'name email department employeeId');
    await permit.populate('approvedBy', 'name email');

    res.json({ message: 'Permit rejected', permit });
  } catch (err) {
    next(err);
  }
};

module.exports = { createPermit, getPermits, getPermitById, approvePermit, rejectPermit };

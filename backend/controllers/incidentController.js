const { validationResult } = require('express-validator');
const Incident = require('../models/Incident');

/**
 * POST /api/incidents
 * Employee or Admin: create a new incident
 */
const createIncident = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { title, description, department, location, severity, incidentType } = req.body;

    // Parse PPE compliance from form fields (sent as individual booleans in FormData)
    const ppeCompliance = {
      helmet:  req.body['ppeCompliance.helmet']  === 'true',
      shoes:   req.body['ppeCompliance.shoes']   === 'true',
      gloves:  req.body['ppeCompliance.gloves']  === 'true',
      goggles: req.body['ppeCompliance.goggles'] === 'true',
      jacket:  req.body['ppeCompliance.jacket']  === 'true',
    };

    // Handle optional photo upload
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const incident = await Incident.create({
      reportedBy: req.user._id,
      title,
      description,
      department,
      location,
      severity,
      photoUrl,
      incidentType: incidentType || 'Incident',
      ppeCompliance,
    });

    await incident.populate('reportedBy', 'name email department employeeId');

    res.status(201).json({ message: 'Incident reported successfully', incident });
  } catch (err) {
    next(err);
  }
};


/**
 * GET /api/incidents/my
 * Employee: get their own incidents only
 */
const getMyIncidents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = { reportedBy: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .populate('reportedBy', 'name email department')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Incident.countDocuments(filter),
    ]);

    res.json({
      incidents,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/incidents
 * Admin only: get ALL incidents with filters
 */
const getAllIncidents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    // Filters
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.department) filter.department = req.query.department;

    // Date range
    if (req.query.startDate || req.query.endDate) {
      filter.createdAt = {};
      if (req.query.startDate) filter.createdAt.$gte = new Date(req.query.startDate);
      if (req.query.endDate) {
        const end = new Date(req.query.endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    // Search (title or description)
    if (req.query.search) {
      const regex = new RegExp(req.query.search, 'i');
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .populate('reportedBy', 'name email department employeeId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Incident.countDocuments(filter),
    ]);

    res.json({
      incidents,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/incidents/:id
 * Employee: own incident only; Admin: any incident
 */
const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id).populate(
      'reportedBy',
      'name email department employeeId'
    );

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found.' });
    }

    // Employees can only view their own
    if (
      req.user.role === 'employee' &&
      incident.reportedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ incident });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/incidents/:id
 * Admin only: update status and/or adminRemarks
 */
const updateIncident = async (req, res, next) => {
  try {
    const { status, adminRemarks } = req.body;

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found.' });
    }

    if (status) incident.status = status;
    if (adminRemarks !== undefined) incident.adminRemarks = adminRemarks;

    await incident.save(); // triggers pre-save hook for resolvedAt

    await incident.populate('reportedBy', 'name email department employeeId');

    res.json({ message: 'Incident updated successfully', incident });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/incidents/analytics/summary
 * Admin only: aggregated data for charts, leaderboard, zero harm, and IFR/LTIFR calculations
 */
const getAnalytics = async (req, res, next) => {
  try {
    // ── Basic aggregations ────────────────────────────────────────────────
    const byDepartment = await Incident.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const bySeverity = await Incident.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]);

    const byStatus = await Incident.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Monthly trend — last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyTrend = await Incident.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // ── Summary counts ────────────────────────────────────────────────────
    const totalIncidents    = await Incident.countDocuments();
    const openIncidents     = await Incident.countDocuments({ status: 'Open' });
    const resolvedIncidents = await Incident.countDocuments({ status: 'Resolved' });
    const criticalIncidents = await Incident.countDocuments({ severity: 'Critical' });

    // ── Zero Harm: Days since last Critical incident ───────────────────────
    const lastCritical = await Incident.findOne({ severity: 'Critical' }).sort({ createdAt: -1 });
    const daysSinceLastCritical = lastCritical
      ? Math.floor((Date.now() - new Date(lastCritical.createdAt)) / 86400000)
      : null; // null means no critical incidents on record

    // ── Zero Harm: Month-over-month comparison ────────────────────────────
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd   = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const [thisMonthCount, lastMonthCount] = await Promise.all([
      Incident.countDocuments({ createdAt: { $gte: thisMonthStart } }),
      Incident.countDocuments({ createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } }),
    ]);

    // ── Zero Harm: % resolved within 48 hours ────────────────────────────
    const resolved48h = await Incident.countDocuments({
      status: 'Resolved',
      $expr: {
        $lte: [
          { $subtract: ['$resolvedAt', '$createdAt'] },
          48 * 60 * 60 * 1000, // 48 hours in ms
        ],
      },
    });
    const resolvedWithin48hPct = resolvedIncidents > 0
      ? Math.round((resolved48h / resolvedIncidents) * 100)
      : 0;

    // ── IFR / LTIFR: Lost Time Injuries proxy ────────────────────────────
    // ASSUMPTION: Lost Time Injuries are proxied as incidents where:
    //   - severity is 'High' or 'Critical' AND incidentType is 'Incident'
    // In a real deployment, LTI requires medical/HR confirmation of
    // days-away-from-work. This is a demo calculation only.
    const lostTimeInjuries = await Incident.countDocuments({
      severity: { $in: ['High', 'Critical'] },
      incidentType: 'Incident',
    });

    // ── Department Leaderboard data ───────────────────────────────────────
    // Returns per-department: open count, resolved count, avg resolution hours
    const deptLeaderboard = await Incident.aggregate([
      {
        $group: {
          _id: '$department',
          total:    { $sum: 1 },
          open:     { $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] } },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          // Average resolution time in hours for resolved incidents
          avgResolutionMs: {
            $avg: {
              $cond: [
                { $and: [{ $eq: ['$status', 'Resolved'] }, { $ne: ['$resolvedAt', null] }] },
                { $subtract: ['$resolvedAt', '$createdAt'] },
                null,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 1,
          total: 1,
          open: 1,
          resolved: 1,
          // avgResolutionHours: null means no resolved incidents for that dept
          avgResolutionHours: {
            $cond: [
              { $gt: ['$avgResolutionMs', null] },
              { $divide: ['$avgResolutionMs', 3600000] },
              null,
            ],
          },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json({
      summary: { totalIncidents, openIncidents, resolvedIncidents, criticalIncidents },
      byDepartment,
      bySeverity,
      byStatus,
      monthlyTrend,
      zeroHarm: {
        daysSinceLastCritical,
        thisMonthCount,
        lastMonthCount,
        resolvedWithin48hPct,
      },
      lostTimeInjuries,
      deptLeaderboard,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createIncident,
  getMyIncidents,
  getAllIncidents,
  getIncidentById,
  updateIncident,
  getAnalytics,
};

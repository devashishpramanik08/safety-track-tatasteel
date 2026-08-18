/**
 * safetyEventController — Feature 6: Safety Calendar
 * CRUD for safety events. Admin can create/edit/delete; all roles can read.
 */
const SafetyEvent = require('../models/SafetyEvent');

/**
 * GET /api/safety-events
 * All authenticated users: list events, optionally filtered by month+year
 */
const getEvents = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.month && req.query.year) {
      const month = parseInt(req.query.month);
      const year  = parseInt(req.query.year);
      const start = new Date(year, month - 1, 1);
      const end   = new Date(year, month, 0, 23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    }

    if (req.query.department) filter.department = req.query.department;

    const events = await SafetyEvent.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: 1 });

    res.json({ events });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/safety-events
 * Admin only: create a new safety event
 */
const createEvent = async (req, res, next) => {
  try {
    const { title, type, department, date, description } = req.body;

    const event = await SafetyEvent.create({
      title,
      type,
      department,
      date,
      description: description || '',
      createdBy: req.user._id,
    });

    await event.populate('createdBy', 'name email');
    res.status(201).json({ message: 'Safety event created', event });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/safety-events/:id
 * Admin only: update an existing event
 */
const updateEvent = async (req, res, next) => {
  try {
    const event = await SafetyEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    const { title, type, department, date, description } = req.body;
    if (title)       event.title       = title;
    if (type)        event.type        = type;
    if (department)  event.department  = department;
    if (date)        event.date        = date;
    if (description !== undefined) event.description = description;

    await event.save();
    await event.populate('createdBy', 'name email');
    res.json({ message: 'Event updated', event });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/safety-events/:id
 * Admin only: delete an event
 */
const deleteEvent = async (req, res, next) => {
  try {
    const event = await SafetyEvent.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEvents, createEvent, updateEvent, deleteEvent };

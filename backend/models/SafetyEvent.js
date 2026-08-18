/**
 * SafetyEvent — Safety Calendar Event Model
 * Feature 6: Safety Calendar
 * Tracks fire drills, audits, toolbox talks, and training sessions.
 */
const mongoose = require('mongoose');

const safetyEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    type: {
      type: String,
      required: [true, 'Event type is required'],
      enum: ['Fire Drill', 'Audit', 'Toolbox Talk', 'Training'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: [
        'All Departments',
        'Blast Furnace',
        'Steel Melting Shop',
        'Hot Strip Mill',
        'Cold Rolling Mill',
        'Coke Oven',
        'Sinter Plant',
        'Wire Rod Mill',
        'Utilities',
        'Maintenance',
        'Safety & Health',
        'HR & Admin',
        'IT',
      ],
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Index by date for calendar queries
safetyEventSchema.index({ date: 1 });
safetyEventSchema.index({ department: 1, date: 1 });

module.exports = mongoose.model('SafetyEvent', safetyEventSchema);

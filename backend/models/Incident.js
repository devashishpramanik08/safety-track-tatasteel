const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: [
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
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Low',
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved'],
      default: 'Open',
    },
    photoUrl: {
      type: String,
      default: null,
    },
    adminRemarks: {
      type: String,
      trim: true,
      maxlength: [1000, 'Admin remarks cannot exceed 1000 characters'],
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    // Feature 3: Separate report types — extends beyond original 2 types
    incidentType: {
      type: String,
      enum: ['Incident', 'Near Miss', 'Unsafe Condition', 'Unsafe Act', 'Safety Observation'],
      default: 'Incident',
    },
    // Feature 2: PPE Compliance tracking
    // Stores which PPE items were worn at the time of the incident report.
    // All fields default to false (not worn / not tracked for legacy records).
    ppeCompliance: {
      helmet:  { type: Boolean, default: false },
      shoes:   { type: Boolean, default: false },
      gloves:  { type: Boolean, default: false },
      goggles: { type: Boolean, default: false },
      jacket:  { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

// Auto-set resolvedAt when status changes
incidentSchema.pre('save', function () {
  if (this.isModified('status')) {
    if (this.status === 'Resolved') {
      this.resolvedAt = new Date();
    } else {
      this.resolvedAt = null;
    }
  }
});

// Indexes
incidentSchema.index({ reportedBy: 1, createdAt: -1 });
incidentSchema.index({ department: 1, severity: 1, status: 1 });
incidentSchema.index({ createdAt: -1 });
incidentSchema.index({ incidentType: 1 });

module.exports = mongoose.model('Incident', incidentSchema);
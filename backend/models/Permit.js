/**
 * Permit — Permit to Work (PTW) Model
 * Feature 1: PTW Module (Demo Version)
 * Tracks hot work, confined space, electrical, and height work permits.
 * Status flows: Pending → Approved / Rejected. Expired is set when validTo passes.
 */
const mongoose = require('mongoose');

const permitSchema = new mongoose.Schema(
  {
    permitType: {
      type: String,
      required: [true, 'Permit type is required'],
      enum: ['Hot Work', 'Confined Space', 'Electrical', 'Working at Height'],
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
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Populated once admin approves
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Expired'],
      default: 'Pending',
    },
    validFrom: {
      type: Date,
      required: [true, 'Valid from date is required'],
    },
    validTo: {
      type: Date,
      required: [true, 'Valid to date is required'],
    },
    // Array of safety precautions to be observed during this permit
    precautions: {
      type: [String],
      default: [],
    },
    // Admin rejection reason (optional)
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
      default: '',
    },
    workDescription: {
      type: String,
      trim: true,
      maxlength: [1000, 'Work description cannot exceed 1000 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Indexes for efficient queries
permitSchema.index({ requestedBy: 1, createdAt: -1 });
permitSchema.index({ department: 1, status: 1 });
permitSchema.index({ validTo: 1 }); // For expiry checks

module.exports = mongoose.model('Permit', permitSchema);

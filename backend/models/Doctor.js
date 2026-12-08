const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true,
      minlength: [2, 'Doctor name must be at least 2 characters'],
      maxlength: [100, 'Doctor name cannot exceed 100 characters']
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      maxlength: [100, 'Specialization cannot exceed 100 characters']
    },
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: [0, 'Consultation fee cannot be negative'],
      max: [1000000, 'Consultation fee cannot exceed 1000000']
    },
    isAvailable: { type: Boolean, default: true },
    available: { type: Boolean, default: true },
    availableSlots: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

doctorSchema.index({ specialization: 1, isAvailable: 1 });

// Keep Task 1 and Task 3 availability fields synchronized.
doctorSchema.pre('validate', function synchronizeAvailability(next) {
  if (typeof this.isAvailable === 'boolean' && typeof this.available !== 'boolean') {
    this.available = this.isAvailable;
  } else if (typeof this.available === 'boolean' && typeof this.isAvailable !== 'boolean') {
    this.isAvailable = this.available;
  }
  next();
});

module.exports = mongoose.model('Doctor', doctorSchema);

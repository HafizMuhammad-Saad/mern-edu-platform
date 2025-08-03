import mongoose from 'mongoose';

const classSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Class name is required'],
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Class code is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'School ID is required']
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher ID is required']
    },
    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    schedule: {
      startDate: Date,
      endDate: Date,
      daysOfWeek: [Number], // 0 = Sunday, 1 = Monday, etc.
      startTime: String, // Format: "HH:MM"
      endTime: String,  // Format: "HH:MM"
    },
    capacity: {
      type: Number,
      default: 30
    },
    active: {
      type: Boolean,
      default: true
    },
    semester: {
      type: String,
      enum: ['Fall', 'Spring', 'Summer', 'Winter'],
      required: [true, 'Semester is required']
    },
    year: {
      type: Number,
      required: [true, 'Year is required']
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Create compound index for faster queries across schools
classSchema.index({ schoolId: 1, code: 1 }, { unique: true });
classSchema.index({ schoolId: 1, teacherId: 1 });
classSchema.index({ 'students': 1 }); // Index for student lookup

// Virtual for enrollment count
classSchema.virtual('enrollmentCount').get(function() {
  return this.students?.length || 0;
});

const Class = mongoose.model('Class', classSchema);

export default Class;
import mongoose from 'mongoose';

const meetingRoomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Room name is required'],
    trim: true,
    maxlength: [100, 'Room name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true
  },
  capacity: {
    type: Number,
    required: [true, 'Room capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  status: {
    type: String,
    enum: ['available', 'booked', 'maintenance'],
    default: 'available'
  },
  maintenancePeriods: [{
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    note: { type: String, trim: true }
  }],
  hasProjector: {
    type: Boolean,
    default: false
  },
  hasWhiteboard: {
    type: Boolean,
    default: false
  },
  hasVideoConference: {
    type: Boolean,
    default: false
  },
  hasAirConditioning: {
    type: Boolean,
    default: false
  },
  facilities: [{
    type: String,
    trim: true
  }],
  imageUrl: {
    type: String,
    default: ''
  },
  pricePerHour: {
    type: Number,
    default: 0,
    min: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Add text index for search functionality
meetingRoomSchema.index({ name: 'text', description: 'text' });

// Check if the model has already been compiled
const MeetingRoom = mongoose.models.MeetingRoom || mongoose.model('MeetingRoom', meetingRoomSchema);

export default MeetingRoom;

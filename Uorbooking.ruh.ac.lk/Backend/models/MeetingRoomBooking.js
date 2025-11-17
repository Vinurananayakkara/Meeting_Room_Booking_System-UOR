import mongoose from 'mongoose';

const meetingRoomBookingSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'MeetingRoom', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  startTime: { type: String, required: true }, // HH:mm
  endTime: { type: String, required: true },   // HH:mm
  purpose: { type: String, required: true },
  attendees: { type: Number, required: true, min: 1 },
  specialRequests: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' }
}, {
  timestamps: true
});

// Unique constraint to prevent exact duplicate bookings
meetingRoomBookingSchema.index({ room: 1, date: 1, startTime: 1, endTime: 1 }, { unique: true });

const MeetingRoomBooking = mongoose.models.MeetingRoomBooking || mongoose.model('MeetingRoomBooking', meetingRoomBookingSchema);

export default MeetingRoomBooking;



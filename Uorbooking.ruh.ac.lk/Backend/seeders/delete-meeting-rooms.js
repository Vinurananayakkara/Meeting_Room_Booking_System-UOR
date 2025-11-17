import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MeetingRoom from '../models/MeetingRoom.js';
import MeetingRoomBooking from '../models/MeetingRoomBooking.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

const deleteAllMeetingRooms = async () => {
  try {
    // First, check for existing bookings
    const bookingsCount = await MeetingRoomBooking.countDocuments();
    
    if (bookingsCount > 0) {
      console.log(`⚠️  Warning: Found ${bookingsCount} existing bookings.`);
      console.log('   Deleting bookings first...');
      await MeetingRoomBooking.deleteMany();
      console.log('✅ All bookings deleted');
    }

    // Get all meeting rooms before deletion
    const rooms = await MeetingRoom.find();
    console.log(`\n📋 Found ${rooms.length} meeting rooms:`);
    rooms.forEach(room => {
      console.log(`  - ${room.name} (ID: ${room._id})`);
    });

    // Delete all meeting rooms
    const result = await MeetingRoom.deleteMany();
    console.log(`\n✅ Deleted ${result.deletedCount} meeting room(s)`);
    console.log('\n✅ All meeting rooms removed successfully!');
    
  } catch (error) {
    console.error('❌ Error deleting meeting rooms:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the cleanup
connectDB().then(() => deleteAllMeetingRooms());


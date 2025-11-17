import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MeetingRoom from '../models/MeetingRoom.js';
import User from '../models/User.model.js';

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

const seedMeetingRooms = async () => {
  try {
    // Find or create admin user
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      admin = await User.create({
        username: 'admin',
        email: 'admin@ruh.ac.lk',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        phone: '+94812234567',
        role: 'admin'
      });
      console.log('✅ Created admin user');
    }

    // Clear existing meeting rooms
    await MeetingRoom.deleteMany();
    console.log('🗑️  Cleared existing meeting rooms');

    // Create meeting rooms
    const meetingRooms = [
      {
        name: 'Conference Room A',
        description: 'Large conference room with state-of-the-art facilities. Perfect for departmental meetings, seminars, and presentations. Capacity: 50 people.',
        capacity: 50,
        status: 'available',
        hasProjector: true,
        hasWhiteboard: true,
        hasVideoConference: true,
        hasAirConditioning: true,
        facilities: ['WiFi', 'Sound System', 'Microphones', 'Podium', 'Comfortable Seating'],
        imageUrl: '/uploads/room-1761881117458-429620480.png',
        pricePerHour: 0,
        createdBy: admin._id
      },
      {
        name: 'Meeting Room M1',
        description: 'Small meeting room suitable for group discussions and small meetings. Capacity: 15 people. Equipped with essential facilities.',
        capacity: 15,
        status: 'available',
        hasProjector: true,
        hasWhiteboard: true,
        hasVideoConference: false,
        hasAirConditioning: true,
        facilities: ['WiFi', 'Whiteboard', 'Projector'],
        imageUrl: '/uploads/room-1761881486089-778171677.png',
        pricePerHour: 0,
        createdBy: admin._id
      },
      {
        name: 'Meeting Room M2',
        description: 'Medium-sized meeting room ideal for team meetings and workshops. Capacity: 25 people.',
        capacity: 25,
        status: 'available',
        hasProjector: true,
        hasWhiteboard: true,
        hasVideoConference: true,
        hasAirConditioning: true,
        facilities: ['WiFi', 'Whiteboard', 'Projector', 'Video Conference'],
        imageUrl: '/uploads/room-1761881486094-586482429.png',
        pricePerHour: 0,
        createdBy: admin._id
      },
      {
        name: 'Seminar Hall',
        description: 'Large seminar hall suitable for lectures, workshops, and large gatherings. Capacity: 100 people.',
        capacity: 100,
        status: 'available',
        hasProjector: true,
        hasWhiteboard: true,
        hasVideoConference: true,
        hasAirConditioning: true,
        facilities: ['WiFi', 'Sound System', 'Projector', 'Microphones', 'Stage', 'Auditorium Seating'],
        imageUrl: '/uploads/room-1761881486098-96583878.png',
        pricePerHour: 0,
        createdBy: admin._id
      },
      {
        name: 'Board Room',
        description: 'Executive board room for high-level meetings and discussions. Capacity: 20 people.',
        capacity: 20,
        status: 'available',
        hasProjector: true,
        hasWhiteboard: true,
        hasVideoConference: true,
        hasAirConditioning: true,
        facilities: ['WiFi', 'Video Conference', 'Projector', 'Executive Seating', 'Coffee Station'],
        imageUrl: '/uploads/room-1761985279961-357147148.png',
        pricePerHour: 0,
        createdBy: admin._id
      },
      {
        name: 'Training Room',
        description: 'Flexible training room with movable furniture. Ideal for workshops and training sessions. Capacity: 30 people.',
        capacity: 30,
        status: 'available',
        hasProjector: true,
        hasWhiteboard: true,
        hasVideoConference: false,
        hasAirConditioning: true,
        facilities: ['WiFi', 'Whiteboard', 'Projector', 'Movable Tables', 'Training Materials Storage'],
        imageUrl: '/uploads/room-1761985279967-547090688.png',
        pricePerHour: 0,
        createdBy: admin._id
      }
    ];

    const createdRooms = await MeetingRoom.insertMany(meetingRooms);
    console.log(`✅ Created ${createdRooms.length} meeting rooms`);

    console.log('\n📋 Meeting Rooms Summary:');
    createdRooms.forEach(room => {
      console.log(`  - ${room.name} (Capacity: ${room.capacity})`);
    });

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Admin credentials:');
    console.log('   Email: admin@ruh.ac.lk');
    console.log('   Password: admin123');
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the seeder
connectDB().then(() => seedMeetingRooms());

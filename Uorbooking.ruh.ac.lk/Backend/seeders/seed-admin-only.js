import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model.js';
import MeetingRoom from '../models/MeetingRoom.js';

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

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await MeetingRoom.deleteMany();

    console.log('🗑️  Cleared existing data');

    // Create admin user only
    const admin = await User.create({
      username: 'admin',
      email: 'admin@ruh.ac.lk',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      phone: '+94812234567',
      role: 'admin'
    });

    console.log('✅ Created admin user');

    console.log('\n📊 Seed Summary:');
    console.log('   - Users: 1 (admin only)');
    console.log('   - Meeting Rooms: 0 (create via admin panel)');
    console.log('\n🔑 Login Credentials:');
    console.log('   Admin: admin@ruh.ac.lk / admin123');
    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Next Steps:');
    console.log('   1. Login with admin credentials');
    console.log('   2. Navigate to Admin Panel > Meeting Rooms');
    console.log('   3. Create meeting rooms as needed');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

const runSeeder = async () => {
  await connectDB();
  await seedData();
};

runSeeder();

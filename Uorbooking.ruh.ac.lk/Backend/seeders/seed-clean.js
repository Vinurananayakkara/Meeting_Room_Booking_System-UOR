import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model.js';
import Hotel from '../models/Hotel.model.js';
import Room from '../models/Room.model.js';
import Reservation from '../models/Reservation.model.js';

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
    await Hotel.deleteMany();
    await Room.deleteMany();
    await Reservation.deleteMany();

    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      username: 'admin',
      email: 'admin@ruh.ac.lk',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      phone: '+94812234567',
      role: 'admin'
    });

    // Create regular users (staff/students)
    const user1 = await User.create({
      username: 'staff_member',
      email: 'staff@ruh.ac.lk',
      password: 'password123',
      firstName: 'Nimal',
      lastName: 'Perera',
      phone: '+94771234567',
      role: 'user'
    });

    const user2 = await User.create({
      username: 'student',
      email: 'student@ruh.ac.lk',
      password: 'password123',
      firstName: 'Saman',
      lastName: 'Silva',
      phone: '+94772345678',
      role: 'user'
    });

    console.log('✅ Created users');

    // Create Meeting Room M1 as a separate entity
    const meetingRoomM1 = await Hotel.create({
      name: 'Meeting Room M1',
      description: 'Small meeting room suitable for group discussions and small meetings. Capacity: 15 people. Equipped with WiFi, Projector, Whiteboard, and Air Conditioning.',
      address: {
        street: 'Wellamadama',
        city: 'Matara',
        state: 'Southern Province',
        country: 'Sri Lanka',
        zipCode: '81000',
        coordinates: { lat: 5.9549, lng: 80.5550 }
      },
      contactInfo: {
        phone: '+94-41-2227455',
        email: 'info@ruh.ac.lk',
        website: 'www.ruh.ac.lk'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2', caption: 'Meeting Room M1', isPrimary: true }
      ],
      amenities: [
        { name: 'WiFi', icon: 'wifi', description: 'High-speed internet access' },
        { name: 'Projector', icon: 'tv', description: 'HD projector available' },
        { name: 'Whiteboard', icon: 'desk', description: 'Large whiteboard' },
        { name: 'Air Conditioning', icon: 'air-conditioning', description: 'Climate controlled' }
      ],
      facilities: ['wifi', 'parking', 'wheelchair-accessible'],
      starRating: 5,
      checkInTime: '08:00',
      checkOutTime: '17:00',
      policies: {
        cancellation: 'Cancellation allowed up to 24 hours before booking time',
        children: 'N/A',
        pets: 'Not allowed',
        smoking: 'Non-smoking facility'
      },
      totalRooms: 1,
      featured: true,
      owner: admin._id
    });

    // Create Meeting Room M2 as a separate entity
    const meetingRoomM2 = await Hotel.create({
      name: 'Meeting Room M2',
      description: 'Medium-sized meeting room perfect for seminars and workshops. Capacity: 30 people. Equipped with WiFi, HD Projector, Whiteboard, Air Conditioning, and Sound System.',
      address: {
        street: 'Wellamadama',
        city: 'Matara',
        state: 'Southern Province',
        country: 'Sri Lanka',
        zipCode: '81000',
        coordinates: { lat: 5.9549, lng: 80.5550 }
      },
      contactInfo: {
        phone: '+94-41-2227455',
        email: 'info@ruh.ac.lk',
        website: 'www.ruh.ac.lk'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72', caption: 'Meeting Room M2', isPrimary: true }
      ],
      amenities: [
        { name: 'WiFi', icon: 'wifi', description: 'High-speed internet access' },
        { name: 'HD Projector', icon: 'tv', description: 'HD projector available' },
        { name: 'Whiteboard', icon: 'desk', description: 'Large whiteboard' },
        { name: 'Air Conditioning', icon: 'air-conditioning', description: 'Climate controlled' },
        { name: 'Sound System', icon: 'tv', description: 'Professional sound system' }
      ],
      facilities: ['wifi', 'parking', 'wheelchair-accessible'],
      starRating: 5,
      checkInTime: '08:00',
      checkOutTime: '17:00',
      policies: {
        cancellation: 'Cancellation allowed up to 24 hours before booking time',
        children: 'N/A',
        pets: 'Not allowed',
        smoking: 'Non-smoking facility'
      },
      totalRooms: 1,
      featured: true,
      owner: admin._id
    });

    // Create Meeting Room M3 as a separate entity
    const meetingRoomM3 = await Hotel.create({
      name: 'Meeting Room M3',
      description: 'Large conference room ideal for lectures, conferences, and large gatherings. Capacity: 50 people. Equipped with WiFi, HD Projector, Whiteboard, Air Conditioning, Sound System, and Microphones.',
      address: {
        street: 'Wellamadama',
        city: 'Matara',
        state: 'Southern Province',
        country: 'Sri Lanka',
        zipCode: '81000',
        coordinates: { lat: 5.9549, lng: 80.5550 }
      },
      contactInfo: {
        phone: '+94-41-2227455',
        email: 'info@ruh.ac.lk',
        website: 'www.ruh.ac.lk'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678', caption: 'Meeting Room M3', isPrimary: true }
      ],
      amenities: [
        { name: 'WiFi', icon: 'wifi', description: 'High-speed internet access' },
        { name: 'HD Projector', icon: 'tv', description: 'HD projector available' },
        { name: 'Whiteboard', icon: 'desk', description: 'Large whiteboard' },
        { name: 'Air Conditioning', icon: 'air-conditioning', description: 'Climate controlled' },
        { name: 'Sound System', icon: 'tv', description: 'Professional sound system' },
        { name: 'Microphones', icon: 'tv', description: 'Wireless microphones' }
      ],
      facilities: ['wifi', 'parking', 'wheelchair-accessible'],
      starRating: 5,
      checkInTime: '08:00',
      checkOutTime: '17:00',
      policies: {
        cancellation: 'Cancellation allowed up to 24 hours before booking time',
        children: 'N/A',
        pets: 'Not allowed',
        smoking: 'Non-smoking facility'
      },
      totalRooms: 1,
      featured: true,
      owner: admin._id
    });

    console.log('✅ Created Meeting Rooms M1, M2, M3');

    // Create a single room for each meeting room (for booking purposes)
    const rooms = await Room.insertMany([
      {
        hotel: meetingRoomM1._id,
        roomNumber: 'M1',
        roomType: 'single',
        name: 'Meeting Room M1',
        description: 'Small meeting room suitable for group discussions and small meetings. Capacity: 15 people.',
        images: [
          { url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2', caption: 'Meeting Room M1' }
        ],
        capacity: { adults: 15, children: 0 },
        bedConfiguration: [],
        size: { value: 30, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'Projector', icon: 'tv' },
          { name: 'Whiteboard', icon: 'desk' },
          { name: 'Air Conditioning', icon: 'air-conditioning' }
        ],
        features: ['air-conditioning', 'tv', 'desk'],
        pricing: { basePrice: 0, currency: 'LKR' },
        floor: 1,
        status: 'available'
      },
      {
        hotel: meetingRoomM2._id,
        roomNumber: 'M2',
        roomType: 'double',
        name: 'Meeting Room M2',
        description: 'Medium-sized meeting room perfect for seminars and workshops. Capacity: 30 people.',
        images: [
          { url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72', caption: 'Meeting Room M2' }
        ],
        capacity: { adults: 30, children: 0 },
        bedConfiguration: [],
        size: { value: 50, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'HD Projector', icon: 'tv' },
          { name: 'Whiteboard', icon: 'desk' },
          { name: 'Air Conditioning', icon: 'air-conditioning' },
          { name: 'Sound System', icon: 'tv' }
        ],
        features: ['air-conditioning', 'tv', 'desk', 'seating-area'],
        pricing: { basePrice: 0, currency: 'LKR' },
        floor: 2,
        status: 'available'
      },
      {
        hotel: meetingRoomM3._id,
        roomNumber: 'M3',
        roomType: 'suite',
        name: 'Meeting Room M3',
        description: 'Large conference room ideal for lectures, conferences, and large gatherings. Capacity: 50 people.',
        images: [
          { url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678', caption: 'Meeting Room M3' }
        ],
        capacity: { adults: 50, children: 0 },
        bedConfiguration: [],
        size: { value: 80, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'HD Projector', icon: 'tv' },
          { name: 'Whiteboard', icon: 'desk' },
          { name: 'Air Conditioning', icon: 'air-conditioning' },
          { name: 'Sound System', icon: 'tv' },
          { name: 'Microphones', icon: 'tv' }
        ],
        features: ['air-conditioning', 'tv', 'desk', 'seating-area'],
        pricing: { basePrice: 0, currency: 'LKR' },
        floor: 3,
        status: 'available'
      }
    ]);

    console.log('✅ Created rooms for each meeting room');

    console.log('\n📊 Seed Summary:');
    console.log('   - Users: 3 (1 admin, 2 regular users)');
    console.log('   - Meeting Rooms: 3 (M1, M2, M3 as separate entities)');
    console.log('\n🏛️  Meeting Rooms Created:');
    console.log('   1. Meeting Room M1 - Capacity: 15 people (Small)');
    console.log('   2. Meeting Room M2 - Capacity: 30 people (Medium)');
    console.log('   3. Meeting Room M3 - Capacity: 50 people (Large)');
    console.log('\n🔑 Login Credentials:');
    console.log('   Admin: admin@ruh.ac.lk / admin123');
    console.log('   Staff: staff@ruh.ac.lk / password123');
    console.log('   Student: student@ruh.ac.lk / password123');
    console.log('\n✅ Database seeded successfully!');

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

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

    // Create University of Ruhuna
    const university = await Hotel.create({
      name: 'University of Ruhuna',
      description: 'Meeting room booking system for University of Ruhuna. Book meeting rooms for lectures, seminars, conferences, and other academic activities.',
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
        { url: 'https://images.unsplash.com/photo-1562774053-701939374585', caption: 'University Building', isPrimary: true },
        { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c', caption: 'Meeting Room' }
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
      totalRooms: 3,
      featured: true,
      owner: admin._id
    });

    console.log('✅ Created University');

    // Create Meeting Rooms M1, M2, M3
    const meetingRooms = await Room.insertMany([
      {
        hotel: university._id,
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
        hotel: university._id,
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
        hotel: university._id,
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

    console.log('✅ Created meeting rooms M1, M2, M3');

    console.log('\n📊 Seed Summary:');
    console.log('   - Users: 3 (1 admin, 2 regular users)');
    console.log('   - University: 1 (University of Ruhuna)');
    console.log('   - Meeting Rooms: 3 (M1, M2, M3)');
    console.log('\n🏛️  Meeting Rooms Created:');
    console.log('   1. Meeting Room M1 - Capacity: 15 people');
    console.log('   2. Meeting Room M2 - Capacity: 30 people');
    console.log('   3. Meeting Room M3 - Capacity: 50 people');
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
      description: 'Escape to paradise at our beachfront resort. Enjoy stunning ocean views, pristine beaches, and world-class spa facilities.',
      address: {
        street: '456 Beach Boulevard',
        city: 'Miami',
        state: 'FL',
        country: 'USA',
        zipCode: '33139',
        coordinates: { lat: 25.7617, lng: -80.1918 }
      },
      contactInfo: {
        phone: '+1-305-555-0200',
        email: 'info@seasideresort.com',
        website: 'www.seasideresort.com'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4', caption: 'Beach View', isPrimary: true }
      ],
      amenities: [
        { name: 'Private Beach', icon: 'beach', description: 'Exclusive beach access' },
        { name: 'Spa Services', icon: 'spa', description: 'Full-service spa' }
      ],
      facilities: ['wifi', 'parking', 'pool', 'gym', 'spa', 'restaurant', 'bar', 'room-service'],
      starRating: 4,
      checkInTime: '14:00',
      checkOutTime: '12:00',
      policies: {
        cancellation: 'Free cancellation up to 48 hours before check-in',
        children: 'Children welcome',
        pets: 'No pets allowed',
        smoking: 'Designated smoking areas'
      },
      totalRooms: 200,
      featured: true,
      owner: admin._id
    });

    const hotel3 = await Hotel.create({
      name: 'Mountain View Lodge',
      description: 'Nestled in the mountains, our cozy lodge offers breathtaking views, hiking trails, and a peaceful retreat from city life.',
      address: {
        street: '789 Mountain Road',
        city: 'Aspen',
        state: 'CO',
        country: 'USA',
        zipCode: '81611',
        coordinates: { lat: 39.1911, lng: -106.8175 }
      },
      contactInfo: {
        phone: '+1-970-555-0300',
        email: 'info@mountainviewlodge.com',
        website: 'www.mountainviewlodge.com'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d', caption: 'Mountain Lodge', isPrimary: true },
        { url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa', caption: 'Mountain View' }
      ],
      amenities: [
        { name: 'Ski Storage', icon: 'ski', description: 'Secure ski equipment storage' },
        { name: 'Fireplace Lounge', icon: 'fire', description: 'Cozy fireplace in common area' },
        { name: 'Hot Tub', icon: 'hot-tub', description: 'Outdoor hot tub with mountain views' }
      ],
      facilities: ['wifi', 'parking', 'gym', 'restaurant', 'bar', 'spa', 'laundry'],
      starRating: 4,
      checkInTime: '16:00',
      checkOutTime: '11:00',
      policies: {
        cancellation: 'Free cancellation up to 72 hours before check-in',
        children: 'Children of all ages welcome',
        pets: 'Pets allowed with $50 fee',
        smoking: 'Non-smoking property'
      },
      totalRooms: 80,
      featured: true,
      owner: admin._id
    });

    console.log('✅ Created hotels');

    // Create rooms for Grand Plaza Hotel
    const rooms1 = await Room.insertMany([
      {
        hotel: hotel1._id,
        roomNumber: '101',
        roomType: 'single',
        name: 'Deluxe Single Room',
        description: 'Cozy single room with modern amenities',
        images: [{ url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304', caption: 'Room View' }],
        capacity: { adults: 1, children: 0 },
        bedConfiguration: [{ type: 'single', count: 1 }],
        size: { value: 20, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'TV', icon: 'tv' }
        ],
        features: ['air-conditioning', 'tv', 'mini-bar', 'safe', 'desk'],
        pricing: { basePrice: 120, currency: 'USD' },
        floor: 1
      },
      {
        hotel: hotel1._id,
        roomNumber: '201',
        roomType: 'double',
        name: 'Executive Double Room',
        description: 'Spacious double room with city view',
        images: [{ url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427', caption: 'Room View' }],
        capacity: { adults: 2, children: 1 },
        bedConfiguration: [{ type: 'queen', count: 1 }],
        size: { value: 30, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'Smart TV', icon: 'tv' }
        ],
        features: ['air-conditioning', 'tv', 'mini-bar', 'safe', 'city-view', 'desk', 'seating-area'],
        pricing: { basePrice: 180, currency: 'USD' },
        floor: 2
      },
      {
        hotel: hotel1._id,
        roomNumber: '301',
        roomType: 'suite',
        name: 'Presidential Suite',
        description: 'Luxurious suite with panoramic city views',
        images: [{ url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b', caption: 'Suite View' }],
        capacity: { adults: 4, children: 2 },
        bedConfiguration: [{ type: 'king', count: 1 }, { type: 'sofa-bed', count: 1 }],
        size: { value: 60, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'Smart TV', icon: 'tv' },
          { name: 'Jacuzzi', icon: 'bath' }
        ],
        features: ['air-conditioning', 'tv', 'mini-bar', 'safe', 'city-view', 'balcony', 'bathtub', 'seating-area', 'kitchenette'],
        pricing: { basePrice: 450, currency: 'USD' },
        floor: 3
      }
    ]);

    // Create rooms for Seaside Resort
    const rooms2 = await Room.insertMany([
      {
        hotel: hotel2._id,
        roomNumber: '101',
        roomType: 'double',
        name: 'Ocean View Double',
        description: 'Beautiful room with ocean view',
        images: [{ url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32', caption: 'Ocean View' }],
        capacity: { adults: 2, children: 1 },
        bedConfiguration: [{ type: 'queen', count: 1 }],
        size: { value: 35, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'TV', icon: 'tv' }
        ],
        features: ['air-conditioning', 'tv', 'mini-bar', 'safe', 'sea-view', 'balcony'],
        pricing: { basePrice: 220, currency: 'USD' },
        floor: 1
      },
      {
        hotel: hotel2._id,
        roomNumber: '201',
        roomType: 'suite',
        name: 'Beachfront Suite',
        description: 'Luxurious suite with direct beach access',
        images: [{ url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6', caption: 'Suite View' }],
        capacity: { adults: 3, children: 2 },
        bedConfiguration: [{ type: 'king', count: 1 }],
        size: { value: 55, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'Smart TV', icon: 'tv' }
        ],
        features: ['air-conditioning', 'tv', 'mini-bar', 'safe', 'sea-view', 'balcony', 'bathtub', 'seating-area'],
        pricing: { basePrice: 380, currency: 'USD' },
        floor: 2
      }
    ]);

    // Create rooms for Mountain View Lodge
    const rooms3 = await Room.insertMany([
      {
        hotel: hotel3._id,
        roomNumber: '101',
        roomType: 'double',
        name: 'Cozy Mountain Double',
        description: 'Warm and inviting room with mountain views',
        images: [{ url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39', caption: 'Mountain Room' }],
        capacity: { adults: 2, children: 1 },
        bedConfiguration: [{ type: 'queen', count: 1 }],
        size: { value: 28, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'TV', icon: 'tv' },
          { name: 'Fireplace', icon: 'fire' }
        ],
        features: ['air-conditioning', 'tv', 'mini-bar', 'safe', 'mountain-view', 'heating'],
        pricing: { basePrice: 190, currency: 'USD' },
        floor: 1
      },
      {
        hotel: hotel3._id,
        roomNumber: '201',
        roomType: 'suite',
        name: 'Alpine Suite',
        description: 'Spacious suite with panoramic mountain views and private balcony',
        images: [{ url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461', caption: 'Alpine Suite' }],
        capacity: { adults: 4, children: 2 },
        bedConfiguration: [{ type: 'king', count: 1 }, { type: 'sofa-bed', count: 1 }],
        size: { value: 50, unit: 'sqm' },
        amenities: [
          { name: 'WiFi', icon: 'wifi' },
          { name: 'Smart TV', icon: 'tv' },
          { name: 'Fireplace', icon: 'fire' }
        ],
        features: ['air-conditioning', 'tv', 'mini-bar', 'safe', 'mountain-view', 'balcony', 'heating', 'seating-area', 'kitchenette'],
        pricing: { basePrice: 350, currency: 'USD' },
        floor: 2
      }
    ]);

    console.log('✅ Created rooms');

    // Create sample reservations
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    await Reservation.create({
      user: user1._id,
      hotel: hotel1._id,
      room: rooms1[0]._id,
      checkInDate: tomorrow,
      checkOutDate: new Date(tomorrow.getTime() + 3 * 24 * 60 * 60 * 1000),
      numberOfNights: 3,
      guests: { adults: 1, children: 0 },
      guestDetails: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+1234567891'
      },
      pricing: {
        roomRate: 360,
        taxes: 36,
        serviceFees: 18,
        totalAmount: 414,
        currency: 'USD'
      },
      bookingReference: 'BK' + Date.now().toString().slice(-8) + 'SEED',
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: 'credit-card'
    });

    console.log('✅ Created sample reservations');
    console.log('\n📊 Seed Summary:');
    console.log('   - Users: 3 (1 admin, 2 regular users)');
    console.log('   - Hotels: 3');
    console.log('   - Rooms: 7');
    console.log('   - Reservations: 1');
    console.log('\n🏨 Hotels Created:');
    console.log('   1. Grand Plaza Hotel (New York) - 5 stars');
    console.log('   2. Seaside Resort & Spa (Miami) - 4 stars');
    console.log('   3. Mountain View Lodge (Aspen) - 4 stars');
    console.log('\n🔑 Login Credentials:');
    console.log('   Admin: admin@hotel.com / admin123');
    console.log('   User: john@example.com / password123');
    console.log('   User: jane@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

connectDB().then(seedData);

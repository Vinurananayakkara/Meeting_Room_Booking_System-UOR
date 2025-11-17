# 🏨 Hotel Booking Management System

A full-stack hotel booking and management system built with **React**, **Tailwind CSS**, **Framer Motion**, **Node.js**, **Express**, and **MongoDB**.

## ✨ Features

### Frontend
- 🎨 **Modern UI** with Tailwind CSS and DaisyUI
- ✨ **Smooth Animations** using Framer Motion and AOS
- 🔍 **Advanced Hotel Search** with filters (location, price, rating, amenities)
- 🏨 **Hotel Details** with image galleries and room listings
- 📅 **Real-time Booking** with availability checking
- 💳 **Booking Management** - view, track, and cancel reservations
- 👤 **User Authentication** with JWT
- 📱 **Responsive Design** - works on all devices
- 🌓 **Dark/Light Mode** support

### Backend
- 🔐 **Secure Authentication** with bcrypt and JWT
- 🏨 **Hotel Management** - CRUD operations for hotels
- 🛏️ **Room Management** - manage room types, pricing, and availability
- 📝 **Reservation System** - complete booking lifecycle
- ⭐ **Review System** - multi-criteria ratings and reviews
- 💰 **Payment Integration** - payment processing ready
- 📊 **Admin Dashboard** - statistics and analytics
- 🔔 **Real-time Updates** with Socket.IO
- 📧 **Email Notifications** ready (configurable)

## 🚀 Quick Start

### Prerequisites
- Node.js (20 LTS recommended)
- MongoDB (v5+)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Booking-System-UOR
   ```

2. **Backend Setup**
   ```bash
   cd Backend
   npm install
   
   # Create .env file
   # See DEPLOYMENT.md for required variables
   
   # Seed database with sample data (optional)
   npm run seed
   
   # Start backend server
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   # In a new terminal, from project root
   npm install
   
   # Start frontend development server
   npm run dev
   ```

4. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

## 🔑 Default Login Credentials

After seeding the database:

**Admin Account:**
- Email: `admin@hotel.com`
- Password: `admin123`

**User Accounts:**
- Email: `john@example.com` / Password: `password123`
- Email: `jane@example.com` / Password: `password123`

## 📁 Project Structure

```
Booking-System-UOR/
├── Backend/                    # Node.js/Express backend
│   ├── config/                # Database configuration
│   ├── controllers/           # Route controllers
│   ├── models/               # Mongoose models
│   ├── routes/               # API routes
│   ├── middleware/           # Auth & validation middleware
│   ├── seeders/              # Database seeders
│   └── server.js             # Entry point
│
├── src/                       # React frontend
│   ├── pages/                # Page components
│   │   ├── HotelLanding.jsx  # Landing page
│   │   ├── HotelSearch.jsx   # Search & browse hotels
│   │   ├── HotelDetails.jsx  # Hotel details & rooms
│   │   ├── BookingPage.jsx   # Booking flow
│   │   └── MyBookings.jsx    # User bookings
│   ├── components/           # Reusable components
│   ├── modules/              # Admin modules
│   ├── context/              # React context
│   └── App.jsx               # Main app component
│
└── README.md
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS
- **DaisyUI** - Tailwind component library
- **Framer Motion** - Animation library
- **AOS** - Scroll animations
- **React Router** - Routing
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Socket.IO** - Real-time communication
- **Helmet** - Security headers
- **Morgan** - Logging
- **Express Validator** - Input validation

## 📖 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Hotels
- `GET /api/hotels` - Get all hotels
- `GET /api/hotels/:id` - Get hotel by ID
- `GET /api/hotels/search` - Search hotels
- `GET /api/hotels/featured` - Get featured hotels
- `POST /api/hotels` - Create hotel (Admin)
- `PUT /api/hotels/:id` - Update hotel (Admin)
- `DELETE /api/hotels/:id` - Delete hotel (Admin)

### Rooms
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/hotel/:hotelId` - Get rooms by hotel
- `GET /api/rooms/available` - Get available rooms
- `POST /api/rooms/check-availability` - Check availability
- `POST /api/rooms` - Create room (Admin)

### Reservations
- `POST /api/reservations` - Create reservation
- `GET /api/reservations/my-reservations` - Get user reservations
- `GET /api/reservations/:id` - Get reservation by ID
- `PUT /api/reservations/:id/cancel` - Cancel reservation
- `PUT /api/reservations/:id/check-in` - Check-in (Admin)
- `PUT /api/reservations/:id/check-out` - Check-out (Admin)

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/hotel/:hotelId` - Get hotel reviews
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Dashboard (Admin)
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/revenue` - Get revenue stats
- `GET /api/dashboard/occupancy` - Get occupancy stats

## 🎨 Key Features Showcase

### 1. **Animated Landing Page**
- Hero section with parallax effects
- Smooth scroll animations
- Feature cards with hover effects
- Call-to-action sections

### 2. **Advanced Search**
- Location-based search
- Date range selection
- Guest count filtering
- Price range filters
- Star rating filters
- Amenity filters

### 3. **Hotel Details**
- Image gallery with lightbox
- Room availability calendar
- Facility listings
- Reviews and ratings
- Booking widget

### 4. **Booking Flow**
- Multi-step booking process
- Guest details form
- Payment integration ready
- Booking confirmation
- Email notifications

### 5. **User Dashboard**
- View all bookings
- Filter by status
- Cancel bookings
- Booking history
- Download receipts

## 🔧 Configuration

### Environment Variables

Refer to `DEPLOYMENT.md` for the full list needed in production.

## 🚢 Deployment

See `DEPLOYMENT.md` for step-by-step Ubuntu virtual host setup (Nginx or Apache), Node/npm versions, build, and PM2 instructions.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

Your Name

## 🙏 Acknowledgments

- React team for the amazing library
- Tailwind CSS for the utility-first approach
- Framer Motion for smooth animations
- MongoDB team for the database

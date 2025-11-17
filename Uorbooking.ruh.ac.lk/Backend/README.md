# Hotel Booking System - Backend API

A comprehensive hotel management and booking system backend built with Node.js, Express, and MongoDB.

## 🚀 Features

- **User Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin, User)
  - Secure password hashing with bcrypt

- **Hotel Management**
  - Create, read, update, delete hotels
  - Search and filter hotels by location, rating, amenities
  - Featured hotels showcase
  - Hotel ratings and reviews

- **Room Management**
  - Multiple room types (Single, Double, Suite, etc.)
  - Real-time availability checking
  - Dynamic pricing
  - Room amenities and features

- **Reservation System**
  - Create and manage bookings
  - Automatic booking reference generation
  - Check-in/Check-out management
  - Cancellation handling
  - Booking status tracking

- **Payment Integration**
  - Payment intent creation
  - Payment confirmation
  - Refund processing
  - Payment history

- **Review System**
  - Multi-criteria ratings
  - Verified reviews
  - Hotel response to reviews
  - Helpful vote system

- **Admin Dashboard**
  - Real-time statistics
  - Revenue analytics
  - Occupancy tracking
  - Recent activity monitoring

- **Real-time Updates**
  - Socket.IO integration
  - Live booking notifications
  - Status updates

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   cd Backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the Backend directory:
   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your configuration:
   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/hotel_booking_system
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

5. **Seed the Database** (Optional)
   
   Populate the database with sample data:
   ```bash
   npm run seed
   ```

6. **Start the Server**
   
   Development mode:
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Hotel Endpoints

#### Get All Hotels
```http
GET /api/hotels?page=1&limit=10&city=New York&starRating=5
```

#### Get Hotel by ID
```http
GET /api/hotels/:id
```

#### Search Hotels
```http
GET /api/hotels/search?city=Miami&checkIn=2024-01-01&checkOut=2024-01-05&guests=2
```

#### Create Hotel (Admin)
```http
POST /api/hotels
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Grand Hotel",
  "description": "Luxury hotel...",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "zipCode": "10001"
  },
  "contactInfo": {
    "phone": "+1234567890",
    "email": "info@grandhotel.com"
  },
  "starRating": 5,
  "totalRooms": 100
}
```

### Room Endpoints

#### Get Available Rooms
```http
GET /api/rooms/available?hotelId=<hotel_id>&checkInDate=2024-01-01&checkOutDate=2024-01-05&guests=2
```

#### Check Room Availability
```http
POST /api/rooms/check-availability
Content-Type: application/json

{
  "roomId": "<room_id>",
  "checkInDate": "2024-01-01",
  "checkOutDate": "2024-01-05"
}
```

### Reservation Endpoints

#### Create Reservation
```http
POST /api/reservations
Authorization: Bearer <token>
Content-Type: application/json

{
  "roomId": "<room_id>",
  "checkInDate": "2024-01-01",
  "checkOutDate": "2024-01-05",
  "guests": {
    "adults": 2,
    "children": 0
  },
  "guestDetails": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }
}
```

#### Get My Reservations
```http
GET /api/reservations/my-reservations
Authorization: Bearer <token>
```

#### Cancel Reservation
```http
PUT /api/reservations/:id/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Change of plans"
}
```

### Review Endpoints

#### Create Review
```http
POST /api/reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "reservationId": "<reservation_id>",
  "hotelId": "<hotel_id>",
  "ratings": {
    "overall": 5,
    "cleanliness": 5,
    "service": 4,
    "location": 5,
    "facilities": 4,
    "valueForMoney": 5
  },
  "title": "Excellent Stay!",
  "comment": "Had a wonderful experience..."
}
```

#### Get Hotel Reviews
```http
GET /api/reviews/hotel/:hotelId?page=1&limit=10
```

### Dashboard Endpoints (Admin)

#### Get Dashboard Stats
```http
GET /api/dashboard/stats
Authorization: Bearer <admin_token>
```

#### Get Revenue Stats
```http
GET /api/dashboard/revenue?period=month
Authorization: Bearer <admin_token>
```

## 🗂️ Project Structure

```
Backend/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── auth.controller.js   # Authentication logic
│   ├── hotel.controller.js  # Hotel management
│   ├── room.controller.js   # Room management
│   ├── reservation.controller.js
│   ├── review.controller.js
│   ├── user.controller.js
│   ├── dashboard.controller.js
│   └── payment.controller.js
├── models/
│   ├── User.model.js
│   ├── Hotel.model.js
│   ├── Room.model.js
│   ├── Reservation.model.js
│   └── Review.model.js
├── routes/
│   ├── auth.routes.js
│   ├── hotel.routes.js
│   ├── room.routes.js
│   ├── reservation.routes.js
│   ├── review.routes.js
│   ├── user.routes.js
│   ├── dashboard.routes.js
│   └── payment.routes.js
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── errorHandler.js      # Error handling
│   └── validator.js         # Request validation
├── seeders/
│   └── seed.js              # Database seeder
├── .env.example
├── .gitignore
├── package.json
├── server.js                # Entry point
└── README.md
```

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Request validation
- Helmet.js for security headers
- Rate limiting
- CORS configuration

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test
```

## 📝 Default Credentials (After Seeding)

**Admin Account:**
- Email: admin@hotel.com
- Password: admin123

**User Accounts:**
- Email: john@example.com / Password: password123
- Email: jane@example.com / Password: password123

## 🚀 Deployment

1. Set `NODE_ENV=production` in your environment
2. Update MongoDB URI to production database
3. Set strong JWT secret
4. Configure CORS for production frontend URL
5. Enable SSL/TLS
6. Set up process manager (PM2 recommended)

## 📄 License

ISC

## 👥 Support

For support, email support@hotelbooking.com

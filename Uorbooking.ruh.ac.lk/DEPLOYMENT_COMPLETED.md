# UOR Booking System - Deployment Completed

**Date:** November 6, 2025  
**Server:** uorbooking.ruh.ac.lk  
**Status:** ✅ Successfully Deployed

---

## 🎯 Project Overview

Successfully deployed the University of Ruhuna Meeting Room Booking System with Apache2 virtual hosting, including frontend build, backend API, and database seeding.

---

## ✅ Completed Tasks

### 1. **Project Setup**
- ✅ Project located at `/var/www/Uorbooking.ruh.ac.lk`
- ✅ Frontend: React + Vite application
- ✅ Backend: Node.js + Express + MongoDB
- ✅ Changed ownership to user `maxi:maxi` for development

### 2. **Dependencies Installation**
- ✅ **Frontend**: Deleted old `node_modules` and reinstalled
  - Installed 485 packages
  - Build tool: Vite 5.4.21
  - UI Framework: React 18.3.1, Material-UI, TailwindCSS, DaisyUI
  
- ✅ **Backend**: Deleted old `node_modules` and reinstalled
  - Installed 321 packages
  - Framework: Express.js
  - Database: MongoDB with Mongoose
  - Real-time: Socket.IO

### 3. **Frontend Build**
- ✅ Built production-ready static files
- ✅ Output directory: `/var/www/Uorbooking.ruh.ac.lk/dist/`
- ✅ Build includes:
  - `index.html` - Main entry point
  - `assets/` - JavaScript, CSS, and images
  - University of Ruhuna logo (favicon)

### 4. **API Configuration**
- ✅ Created centralized API utility: `/src/utils/api.js`
  - Axios instance with base URL configuration
  - Request interceptor for authentication tokens
  - Response interceptor for error handling
  - Automatic token injection from localStorage

- ✅ Updated components to use relative API URLs:
  - `src/components/LogIn/LogIn.jsx`
  - `src/components/Register/Register.jsx`
  - `src/pages/HotelSearch.jsx`
  - `src/pages/BookMeetingRoom.jsx`
  - All API calls now use `/api/*` instead of `http://localhost:3000/api/*`

- ✅ Created frontend environment configuration: `/.env`
  ```env
  VITE_API_URL=
  ```

### 5. **Backend Configuration**
- ✅ Backend server running on port `3000`
- ✅ Updated backend `.env` file:
  ```env
  FRONTEND_URL=http://uorbooking.ruh.ac.lk
  BASE_URL=http://uorbooking.ruh.ac.lk
  PORT=3000
  ```
- ✅ CORS configured for production domain
- ✅ Socket.IO configured for real-time updates

### 6. **Apache2 Virtual Host Configuration**
- ✅ Created configuration file: `/etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf`
- ✅ Configuration includes:
  - **DocumentRoot**: `/var/www/Uorbooking.ruh.ac.lk/dist`
  - **ServerName**: `Uorbooking.ruh.ac.lk`
  - **API Proxy**: `/api` → `http://127.0.0.1:3000/api`
  - **Uploads Proxy**: `/uploads` → `http://127.0.0.1:3000/uploads`
  - **Socket.IO Proxy**: `/socket.io` → `http://127.0.0.1:3000/socket.io`
  - **WebSocket Support**: Enabled for real-time features
  - **SPA Routing**: Fallback to `index.html` for client-side routing
  - **Static Assets**: Excluded from rewrite rules (`/assets/`)
  - **Security Headers**: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection
  - **Caching**: Long-term cache for static assets (1 year)

- ✅ Enabled required Apache modules:
  ```bash
  proxy, proxy_http, proxy_wstunnel, headers, rewrite
  ```

- ✅ Site enabled and Apache reloaded

### 7. **Database Setup**
- ✅ MongoDB connected successfully
- ✅ Created meeting room seeder: `Backend/seeders/seed-meeting-rooms.js`
- ✅ Seeded database with 6 meeting rooms:
  1. **Conference Room A** - Capacity: 50 people
  2. **Meeting Room M1** - Capacity: 15 people
  3. **Meeting Room M2** - Capacity: 25 people
  4. **Seminar Hall** - Capacity: 100 people
  5. **Board Room** - Capacity: 20 people
  6. **Training Room** - Capacity: 30 people

- ✅ All rooms include:
  - Name and description
  - Capacity
  - Facilities (WiFi, Projector, Whiteboard, etc.)
  - Status (available/maintenance)
  - Images from existing uploads
  - Price per hour (currently free)

### 8. **Bug Fixes**

#### Issue 1: White Screen (Blank Page)
**Problem**: Apache rewrite rules were catching static asset requests and redirecting them to `index.html`, causing JavaScript files to return HTML instead of JS code.

**Solution**:
- Moved `ProxyPass` directives before `RewriteRule` in Apache config
- Added explicit exclusion for `/assets/` directory in rewrite conditions
- Ensured `RewriteCond %{REQUEST_FILENAME} !-f` checks actual files

#### Issue 2: "No meeting rooms found" Message
**Problem**: Empty state message appeared even when meeting rooms were displayed because condition only checked `hotels.length === 0`.

**Solution**:
- Changed condition to: `filteredHotels.length === 0 && filteredMeetingRooms.length === 0`
- Now only shows when both hotels AND meeting rooms are empty

#### Issue 3: Missing Meeting Room Images
**Problem**: 
- Database had no meeting rooms initially
- Image URLs were absolute (`http://localhost:3000/uploads/...`)

**Solution**:
- Created and ran seeder script to populate meeting rooms
- Set `BASE_URL=http://uorbooking.ruh.ac.lk` in backend `.env`
- Backend now returns correct image URLs
- Images served through Apache proxy at `/uploads/`

---

## 📁 Project Structure

```
/var/www/Uorbooking.ruh.ac.lk/
├── Backend/
│   ├── controllers/
│   ├── models/
│   │   ├── MeetingRoom.js
│   │   ├── MeetingRoomBooking.js
│   │   └── User.model.js
│   ├── routes/
│   │   └── meetingRooms.js
│   ├── seeders/
│   │   ├── seed.js
│   │   ├── seed-admin-only.js
│   │   ├── seed-clean.js
│   │   └── seed-meeting-rooms.js (NEW)
│   ├── public/uploads/
│   ├── .env
│   ├── server.js
│   └── package.json
├── dist/ (Production Build)
│   ├── index.html
│   ├── assets/
│   │   ├── index-*.js
│   │   └── index-*.css
│   ├── uploads/
│   └── university-of-ruhuna-logo-*.png
├── src/
│   ├── components/
│   │   ├── LogIn/
│   │   └── Register/
│   ├── pages/
│   │   ├── HotelSearch.jsx
│   │   └── BookMeetingRoom.jsx
│   ├── utils/
│   │   └── api.js (NEW)
│   └── main.jsx
├── .env (NEW)
├── package.json
├── vite.config.js
├── Uorbooking.ruh.ac.lk.conf
├── PORT_CHANGE_GUIDE.md (NEW)
└── DEPLOYMENT_COMPLETED.md (NEW)
```

---

## 🔧 Configuration Files

### Apache Virtual Host
**Location**: `/etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf`

**Key Features**:
- Serves React SPA from `/dist`
- Proxies API requests to backend on port 3000
- WebSocket support for Socket.IO
- Security headers enabled
- Static asset caching (1 year)

### Backend Environment
**Location**: `/var/www/Uorbooking.ruh.ac.lk/Backend/.env`

**Key Variables**:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/uor-booking
FRONTEND_URL=http://uorbooking.ruh.ac.lk
BASE_URL=http://uorbooking.ruh.ac.lk
JWT_SECRET=<your-secret>
```

### Frontend Environment
**Location**: `/var/www/Uorbooking.ruh.ac.lk/.env`

**Key Variables**:
```env
VITE_API_URL=
# Empty in production - uses relative URLs through Apache proxy
```

---

## 🚀 Running the Application

### Start Backend Server
```bash
cd /var/www/Uorbooking.ruh.ac.lk/Backend
npm start
```

### Build Frontend (After Changes)
```bash
cd /var/www/Uorbooking.ruh.ac.lk
npm run build
```

### Restart Apache
```bash
sudo systemctl reload apache2
```

### Seed Database (If Needed)
```bash
cd /var/www/Uorbooking.ruh.ac.lk/Backend
node seeders/seed-meeting-rooms.js
```

---

## 🔐 Admin Credentials

**Email**: admin@ruh.ac.lk  
**Password**: admin123

**Access**: http://uorbooking.ruh.ac.lk/login

---

## 🌐 API Endpoints

All endpoints accessible via Apache proxy at `http://uorbooking.ruh.ac.lk/api/`

### Meeting Rooms
- `GET /api/meeting-rooms` - List all meeting rooms
- `GET /api/meeting-rooms/:id` - Get single meeting room
- `POST /api/meeting-rooms/book` - Book a meeting room
- `GET /api/meeting-rooms/:id/availability` - Check availability

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Bookings
- `GET /api/meeting-rooms/my-bookings` - User's bookings
- `GET /api/meeting-rooms/bookings` - All bookings (admin)
- `PUT /api/meeting-rooms/bookings/:id/confirm` - Confirm booking (admin)
- `PUT /api/meeting-rooms/bookings/:id/cancel` - Cancel booking

### Health Check
- `GET /api/health` - Server health status

---

## 📊 System Requirements

### Software Versions
- **Node.js**: v22.21.1
- **npm**: 10.9.4
- **Apache**: 2.4.58
- **MongoDB**: Latest
- **Ubuntu**: Latest

### Required Apache Modules
- proxy
- proxy_http
- proxy_wstunnel
- headers
- rewrite

---

## 🔍 Verification Commands

```bash
# Check backend is running
curl http://localhost:3000/api/health

# Check Apache proxy works
curl http://localhost/api/health

# Check meeting rooms API
curl http://localhost/api/meeting-rooms | jq '.count'

# Check Apache configuration
sudo apache2ctl configtest

# View Apache logs
sudo tail -f /var/log/apache2/uorbooking_error.log
sudo tail -f /var/log/apache2/uorbooking_access.log

# Check backend process
ps aux | grep "node server.js"

# Check Apache status
sudo systemctl status apache2
```

---

## 📝 Important Notes

1. **Static Files**: Frontend is served as static files from `/dist`. Any frontend changes require rebuilding with `npm run build`.

2. **API Calls**: All API calls use relative URLs (`/api/*`) which are proxied by Apache to the backend on port 3000.

3. **Images**: Meeting room images are served through Apache proxy from `/uploads/` directory.

4. **WebSockets**: Socket.IO is configured for real-time updates and works through Apache proxy with WebSocket support.

5. **CORS**: Backend CORS is configured to allow requests from `http://uorbooking.ruh.ac.lk`.

6. **Security**: Security headers are enabled in Apache configuration.

7. **Caching**: Static assets have long-term caching (1 year) for better performance.

---

## 🎨 Features Implemented

- ✅ User registration and authentication
- ✅ Meeting room listing with images
- ✅ Meeting room booking system
- ✅ Real-time updates via Socket.IO
- ✅ Admin dashboard
- ✅ Booking management
- ✅ Availability checking
- ✅ Responsive design
- ✅ Modern UI with animations

---

## 🔄 Future Enhancements (Optional)

1. **HTTPS Setup**:
   ```bash
   sudo apt-get install certbot python3-certbot-apache
   sudo certbot --apache -d Uorbooking.ruh.ac.lk
   ```

2. **Process Manager**: Use PM2 for backend process management
   ```bash
   npm install -g pm2
   pm2 start Backend/server.js --name uor-backend
   pm2 startup
   pm2 save
   ```

3. **Monitoring**: Set up logging and monitoring tools

4. **Backup**: Implement automated database backups

5. **Email Notifications**: Configure Brevo/SendGrid for booking confirmations

---

## 📞 Support

For issues or questions, refer to:
- `PORT_CHANGE_GUIDE.md` - Port configuration guide
- `README.md` - Project documentation
- `DEPLOYMENT.md` - Deployment instructions

---

## ✨ Deployment Summary

**Total Time**: ~2 hours  
**Files Modified**: 15+  
**Files Created**: 4  
**Database Records**: 6 meeting rooms + 1 admin user  
**Status**: ✅ Production Ready

**Access URL**: http://uorbooking.ruh.ac.lk

---

*Deployment completed successfully on November 6, 2025*

# Port Change Guide - UOR Booking System

This document outlines all the files and configurations that need to be updated if you change the backend server port from the default `3000`.

## Overview

The UOR Booking System uses:
- **Backend Server**: Default port `3000`
- **Frontend Dev Server**: Port `5173` (Vite default, only for development)
- **Apache Web Server**: Port `80` (HTTP) and `443` (HTTPS)

## Files to Update When Changing Backend Port

### 1. Backend Configuration

#### `/var/www/Uorbooking.ruh.ac.lk/Backend/.env`
```env
PORT=3000  # Change this to your new port
```

#### `/var/www/Uorbooking.ruh.ac.lk/Backend/server.js`
```javascript
// Line 109
const PORT = process.env.PORT || 3000;  // Fallback port if .env not set
```

---

### 2. Apache Configuration

#### `/etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf`

Update all ProxyPass directives to use the new port:

```apache
# API proxy - Update port here
ProxyPass        /api http://127.0.0.1:3000/api retry=0 timeout=30
ProxyPassReverse /api http://127.0.0.1:3000/api

# Uploads proxy - Update port here
ProxyPass        /uploads http://127.0.0.1:3000/uploads retry=0 timeout=30
ProxyPassReverse /uploads http://127.0.0.1:3000/uploads

# Socket.IO proxy - Update port here
ProxyPass        /socket.io http://127.0.0.1:3000/socket.io
ProxyPassReverse /socket.io http://127.0.0.1:3000/socket.io

# WebSocket upgrade - Update port here
RewriteRule ^/socket\.io/(.*)$ ws://127.0.0.1:3000/socket.io/$1 [P,L]
```

**After updating Apache config:**
```bash
sudo apache2ctl configtest
sudo systemctl reload apache2
```

---

### 3. Frontend Configuration (Development Only)

These files only matter if you're running the frontend in development mode with `npm run dev`. In production, the frontend uses relative URLs through Apache proxy.

#### `/var/www/Uorbooking.ruh.ac.lk/.env`
```env
# For local development only
# VITE_API_URL=http://localhost:3000/api

# In production with Apache, leave this empty
VITE_API_URL=
```

---

### 4. Backend CORS Configuration

#### `/var/www/Uorbooking.ruh.ac.lk/Backend/server.js`

If you change the frontend development port, update CORS:

```javascript
// Lines 41-46 - Socket.IO CORS
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',  // Update if needed
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Lines 61-64 - Express CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',  // Update if needed
  credentials: true
}));
```

**Better approach:** Set in `.env` file:
```env
FRONTEND_URL=http://uorbooking.ruh.ac.lk
```

---

## Step-by-Step Port Change Process

### Example: Changing Backend Port from 3000 to 5000

1. **Update Backend .env**
   ```bash
   cd /var/www/Uorbooking.ruh.ac.lk/Backend
   nano .env
   # Change: PORT=5000
   ```

2. **Update Apache Configuration**
   ```bash
   sudo nano /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf
   # Replace all instances of :3000 with :5000
   ```

3. **Test Apache Configuration**
   ```bash
   sudo apache2ctl configtest
   ```

4. **Restart Services**
   ```bash
   # Restart backend
   cd /var/www/Uorbooking.ruh.ac.lk/Backend
   pkill -f "node server.js"
   npm start
   
   # Reload Apache
   sudo systemctl reload apache2
   ```

5. **Verify**
   ```bash
   # Check backend is running on new port
   curl http://localhost:5000/api/health
   
   # Check Apache proxy works
   curl http://localhost/api/health
   ```

---

## Port Configuration Summary

| Component | Port | Configuration File | Notes |
|-----------|------|-------------------|-------|
| Backend Server | 3000 | `Backend/.env` | Main API server |
| Frontend Dev | 5173 | N/A (Vite default) | Development only |
| Apache HTTP | 80 | `/etc/apache2/ports.conf` | Production web server |
| Apache HTTPS | 443 | `/etc/apache2/ports.conf` | Production SSL |
| MongoDB | 27017 | `Backend/.env` (MONGODB_URI) | Database |

---

## Important Notes

1. **Production Setup**: In production, the frontend is served as static files from Apache. The frontend makes API calls to relative URLs (`/api/*`), which Apache proxies to the backend port.

2. **No Frontend Port Change Needed**: You don't need to change any frontend code when changing the backend port, as long as you update the Apache proxy configuration.

3. **Firewall Rules**: If you change ports, ensure your firewall allows the new port:
   ```bash
   sudo ufw allow 5000/tcp  # Example for port 5000
   ```

4. **Service Management**: Consider using PM2 or systemd to manage the backend process:
   ```bash
   # Using PM2
   npm install -g pm2
   pm2 start server.js --name uor-backend
   pm2 save
   pm2 startup
   ```

---

## Troubleshooting

### Backend won't start on new port
- Check if port is already in use: `sudo lsof -i :3000`
- Kill existing process: `sudo kill -9 <PID>`

### Apache proxy not working
- Check Apache error logs: `sudo tail -f /var/log/apache2/uorbooking_error.log`
- Verify backend is running: `curl http://localhost:3000/api/health`
- Test Apache config: `sudo apache2ctl configtest`

### CORS errors
- Update `FRONTEND_URL` in `Backend/.env`
- Restart backend server
- Clear browser cache

---

## Quick Reference Commands

```bash
# Check what's running on a port
sudo lsof -i :3000

# Kill process on port
sudo kill -9 $(lsof -t -i:3000)

# Test backend directly
curl http://localhost:3000/api/health

# Test through Apache proxy
curl http://localhost/api/health

# View Apache logs
sudo tail -f /var/log/apache2/uorbooking_error.log

# Restart services
sudo systemctl restart apache2
cd /var/www/Uorbooking.ruh.ac.lk/Backend && npm start
```

# Quick Setup Commands - UOR Booking System

Complete list of commands to set up the UOR Booking System from scratch. Copy and paste these commands in order.

---

## 🚀 Prerequisites

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install required software
sudo apt-get install -y apache2 nodejs npm mongodb git curl
```

---

## 📦 Step 1: Enable Apache Modules

```bash
# Enable all required modules at once
sudo a2enmod proxy proxy_http proxy_wstunnel headers rewrite ssl

# Verify modules are enabled
apache2ctl -M | grep -E 'proxy|headers|rewrite|ssl'
```

---

## 🔐 Step 2: Set File Permissions

```bash
# Set ownership (replace 'maxi' with your username)
sudo chown -R maxi:maxi /var/www/Uorbooking.ruh.ac.lk

# Set directory permissions
sudo find /var/www/Uorbooking.ruh.ac.lk -type d -exec chmod 755 {} \;

# Set file permissions
sudo find /var/www/Uorbooking.ruh.ac.lk -type f -exec chmod 644 {} \;

# Set dist folder for Apache
sudo chown -R maxi:www-data /var/www/Uorbooking.ruh.ac.lk/dist
sudo chmod -R 755 /var/www/Uorbooking.ruh.ac.lk/dist

# Protect .env files
chmod 600 /var/www/Uorbooking.ruh.ac.lk/Backend/.env
chmod 600 /var/www/Uorbooking.ruh.ac.lk/.env

# Make uploads writable
sudo mkdir -p /var/www/Uorbooking.ruh.ac.lk/Backend/public/uploads
sudo chown -R maxi:www-data /var/www/Uorbooking.ruh.ac.lk/Backend/public/uploads
sudo chmod -R 775 /var/www/Uorbooking.ruh.ac.lk/Backend/public/uploads
```

---

## 📝 Step 3: Create Apache Virtual Host

```bash
# Copy the config file to Apache
sudo cp /var/www/Uorbooking.ruh.ac.lk/Uorbooking.ruh.ac.lk.conf /etc/apache2/sites-available/

# Set proper ownership
sudo chown root:root /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf
sudo chmod 644 /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf

# Enable the site
sudo a2ensite Uorbooking.ruh.ac.lk.conf

# Disable default site (optional)
sudo a2dissite 000-default.conf

# Fix ServerName warning (optional)
echo "ServerName localhost" | sudo tee /etc/apache2/conf-available/servername.conf
sudo a2enconf servername

# Test configuration
sudo apache2ctl configtest

# Reload Apache
sudo systemctl reload apache2
```

---

## 🗄️ Step 4: Setup Database

```bash
# Start MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Seed the database
cd /var/www/Uorbooking.ruh.ac.lk/Backend
node seeders/seed-meeting-rooms.js
```

---

## 🔧 Step 5: Install Dependencies

```bash
# Install backend dependencies
cd /var/www/Uorbooking.ruh.ac.lk/Backend
npm install

# Install frontend dependencies
cd /var/www/Uorbooking.ruh.ac.lk
npm install
```

---

## 🏗️ Step 6: Build Frontend

```bash
# Build production frontend
cd /var/www/Uorbooking.ruh.ac.lk
npm run build

# Verify build
ls -la dist/
```

---

## 🚀 Step 7: Start Backend Server

```bash
# Start backend
cd /var/www/Uorbooking.ruh.ac.lk/Backend
npm start
```

**OR use PM2 for production (recommended):**

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start backend with PM2
cd /var/www/Uorbooking.ruh.ac.lk/Backend
pm2 start server.js --name uor-backend

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Run the command that PM2 outputs

# Check status
pm2 status
pm2 logs uor-backend
```

---

## ✅ Step 8: Verify Setup

```bash
# Test backend directly
curl http://localhost:3000/api/health

# Test Apache proxy
curl http://localhost/api/health

# Test frontend
curl http://localhost/ | head -20

# Test meeting rooms API
curl http://localhost/api/meeting-rooms | jq '.count'

# Check Apache status
sudo systemctl status apache2

# Check backend process
ps aux | grep "node server.js"
# OR if using PM2
pm2 status
```

---

## 🔒 Step 9: Setup Firewall (Optional but Recommended)

```bash
# Install UFW
sudo apt-get install -y ufw

# Allow SSH (IMPORTANT - do this first!)
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

---

## 🔐 Step 10: Setup HTTPS with Let's Encrypt (Optional)

```bash
# Install Certbot
sudo apt-get install -y certbot python3-certbot-apache

# Obtain SSL certificate (replace with your domain)
sudo certbot --apache -d Uorbooking.ruh.ac.lk

# Test auto-renewal
sudo certbot renew --dry-run

# Check renewal timer
sudo systemctl status certbot.timer
```

---

## 🔄 Maintenance Commands

### Restart Services

```bash
# Restart Apache
sudo systemctl restart apache2

# Restart backend (if not using PM2)
cd /var/www/Uorbooking.ruh.ac.lk/Backend
pkill -f "node server.js"
npm start

# Restart backend (if using PM2)
pm2 restart uor-backend
```

### Update Application

```bash
# Pull latest code
cd /var/www/Uorbooking.ruh.ac.lk
git pull

# Update backend dependencies
cd Backend
npm install

# Update frontend dependencies
cd ..
npm install

# Rebuild frontend
npm run build

# Restart backend
pm2 restart uor-backend
# OR
pkill -f "node server.js" && cd Backend && npm start

# Reload Apache
sudo systemctl reload apache2
```

### View Logs

```bash
# Apache error log
sudo tail -f /var/log/apache2/uorbooking_error.log

# Apache access log
sudo tail -f /var/log/apache2/uorbooking_access.log

# Backend logs (if using PM2)
pm2 logs uor-backend

# Backend logs (if not using PM2)
cd /var/www/Uorbooking.ruh.ac.lk/Backend
# Logs will appear in terminal where npm start was run
```

### Database Operations

```bash
# Reseed database
cd /var/www/Uorbooking.ruh.ac.lk/Backend
node seeders/seed-meeting-rooms.js

# Backup database
mongodump --db uor-booking --out /backup/mongodb/$(date +%Y%m%d)

# Restore database
mongorestore --db uor-booking /backup/mongodb/20251106/uor-booking
```

---

## 🧹 Cleanup Commands

```bash
# Remove old node_modules
rm -rf /var/www/Uorbooking.ruh.ac.lk/node_modules
rm -rf /var/www/Uorbooking.ruh.ac.lk/Backend/node_modules

# Clean build artifacts
rm -rf /var/www/Uorbooking.ruh.ac.lk/dist

# Clear npm cache
npm cache clean --force

# Reinstall everything
cd /var/www/Uorbooking.ruh.ac.lk
npm install
cd Backend
npm install
cd ..
npm run build
```

---

## 🐛 Troubleshooting Commands

### Check Service Status

```bash
# Apache status
sudo systemctl status apache2

# MongoDB status
sudo systemctl status mongodb

# Check what's running on port 80
sudo netstat -tlnp | grep :80

# Check what's running on port 3000
sudo netstat -tlnp | grep :3000

# Check backend process
ps aux | grep node

# Check PM2 processes
pm2 list
```

### Test Connectivity

```bash
# Test backend health
curl -v http://localhost:3000/api/health

# Test Apache proxy
curl -v http://localhost/api/health

# Test frontend loads
curl -I http://localhost/

# Test static assets
curl -I http://localhost/assets/index-*.js

# Test meeting rooms API
curl http://localhost/api/meeting-rooms | jq '.'
```

### Fix Common Issues

```bash
# Fix permission denied
sudo chown -R maxi:www-data /var/www/Uorbooking.ruh.ac.lk/dist
sudo chmod -R 755 /var/www/Uorbooking.ruh.ac.lk/dist

# Fix proxy not working
sudo a2enmod proxy proxy_http proxy_wstunnel
sudo systemctl reload apache2

# Fix backend not starting
cd /var/www/Uorbooking.ruh.ac.lk/Backend
pkill -f "node server.js"
npm start

# Fix Apache config errors
sudo apache2ctl configtest
sudo nano /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf
sudo systemctl reload apache2

# Clear browser cache
# Press Ctrl+Shift+R (or Cmd+Shift+R on Mac)
```

---

## 📊 Monitoring Commands

```bash
# Monitor Apache access in real-time
sudo tail -f /var/log/apache2/uorbooking_access.log

# Monitor Apache errors in real-time
sudo tail -f /var/log/apache2/uorbooking_error.log

# Monitor backend logs (PM2)
pm2 logs uor-backend --lines 100

# Monitor system resources
htop

# Monitor disk usage
df -h

# Monitor MongoDB
mongo --eval "db.stats()"
```

---

## 🔍 Verification Checklist

Run these commands to verify everything is working:

```bash
# 1. Check Apache is running
sudo systemctl status apache2 | grep "active (running)"

# 2. Check backend is running
curl http://localhost:3000/api/health | grep "OK"

# 3. Check proxy works
curl http://localhost/api/health | grep "OK"

# 4. Check meeting rooms exist
curl http://localhost/api/meeting-rooms | jq '.count'
# Should return: 6

# 5. Check frontend loads
curl -s http://localhost/ | grep "UOR Booking"

# 6. Check static assets load
curl -I http://localhost/assets/index-*.js | grep "200 OK"

# 7. Check modules enabled
apache2ctl -M | grep -E 'proxy|headers|rewrite' | wc -l
# Should return: 5 or more

# 8. Check permissions
ls -la /var/www/Uorbooking.ruh.ac.lk/dist | grep "maxi www-data"

# 9. Check MongoDB
mongo --eval "db.adminCommand('ping')" | grep "ok"

# 10. Check PM2 (if using)
pm2 list | grep "online"
```

---

## 📱 Access URLs

After setup is complete, access your application at:

- **Frontend**: http://uorbooking.ruh.ac.lk
- **API Health**: http://uorbooking.ruh.ac.lk/api/health
- **Meeting Rooms API**: http://uorbooking.ruh.ac.lk/api/meeting-rooms
- **Admin Login**: http://uorbooking.ruh.ac.lk/login

**Admin Credentials:**
- Email: admin@ruh.ac.lk
- Password: admin123

---

## 🎯 One-Line Setup (Advanced)

If you want to run everything in one go (use with caution):

```bash
# Enable modules and setup permissions
sudo a2enmod proxy proxy_http proxy_wstunnel headers rewrite ssl && \
sudo chown -R $USER:$USER /var/www/Uorbooking.ruh.ac.lk && \
sudo chown -R $USER:www-data /var/www/Uorbooking.ruh.ac.lk/dist && \
sudo chmod -R 755 /var/www/Uorbooking.ruh.ac.lk/dist && \
sudo cp /var/www/Uorbooking.ruh.ac.lk/Uorbooking.ruh.ac.lk.conf /etc/apache2/sites-available/ && \
sudo a2ensite Uorbooking.ruh.ac.lk.conf && \
sudo apache2ctl configtest && \
sudo systemctl reload apache2 && \
echo "✅ Apache setup complete!"

# Install dependencies and build
cd /var/www/Uorbooking.ruh.ac.lk && \
npm install && \
npm run build && \
cd Backend && \
npm install && \
node seeders/seed-meeting-rooms.js && \
echo "✅ Build and database setup complete!"
```

---

## 📚 Related Documentation

- **APACHE_SETUP_GUIDE.md** - Detailed Apache configuration guide
- **PORT_CHANGE_GUIDE.md** - How to change ports
- **DEPLOYMENT_COMPLETED.md** - What was done during deployment
- **README.md** - Project documentation

---

## 🆘 Need Help?

If something doesn't work:

1. Check logs: `sudo tail -f /var/log/apache2/uorbooking_error.log`
2. Test config: `sudo apache2ctl configtest`
3. Verify backend: `curl http://localhost:3000/api/health`
4. Check permissions: `ls -la /var/www/Uorbooking.ruh.ac.lk/dist`
5. Review guides: Read APACHE_SETUP_GUIDE.md

---

*Quick Setup Guide - Last Updated: November 6, 2025*

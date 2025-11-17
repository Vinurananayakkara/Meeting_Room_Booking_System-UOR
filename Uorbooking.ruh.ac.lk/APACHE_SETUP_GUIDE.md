# Apache2 Setup Guide - UOR Booking System

Complete guide for setting up Apache2 with proxy, permissions, and virtual hosting for the UOR Booking System.

---

## 📋 Table of Contents

1. [File Permissions](#file-permissions)
2. [Apache Modules](#apache-modules)
3. [Virtual Host Configuration](#virtual-host-configuration)
4. [SSL/HTTPS Setup](#sslhttps-setup)
5. [Troubleshooting](#troubleshooting)
6. [Security Best Practices](#security-best-practices)

---

## 🔐 File Permissions

### Project Directory Permissions

```bash
# Set ownership to your user for development
sudo chown -R maxi:maxi /var/www/Uorbooking.ruh.ac.lk

# Set proper directory permissions (755 = rwxr-xr-x)
sudo find /var/www/Uorbooking.ruh.ac.lk -type d -exec chmod 755 {} \;

# Set proper file permissions (644 = rw-r--r--)
sudo find /var/www/Uorbooking.ruh.ac.lk -type f -exec chmod 644 {} \;

# Make scripts executable
sudo chmod +x /var/www/Uorbooking.ruh.ac.lk/Backend/server.js
```

### Distribution Directory (Production Build)

```bash
# Apache needs read access to dist folder
sudo chown -R maxi:www-data /var/www/Uorbooking.ruh.ac.lk/dist
sudo chmod -R 755 /var/www/Uorbooking.ruh.ac.lk/dist
```

### Uploads Directory

```bash
# Backend needs write access to uploads
sudo chown -R maxi:www-data /var/www/Uorbooking.ruh.ac.lk/Backend/public/uploads
sudo chmod -R 775 /var/www/Uorbooking.ruh.ac.lk/Backend/public/uploads
```

### Apache Configuration Files

```bash
# Apache config should be owned by root
sudo chown root:root /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf
sudo chmod 644 /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf
```

### Environment Files (Security)

```bash
# Protect sensitive .env files
chmod 600 /var/www/Uorbooking.ruh.ac.lk/Backend/.env
chmod 600 /var/www/Uorbooking.ruh.ac.lk/.env

# Ensure only owner can read
sudo chown maxi:maxi /var/www/Uorbooking.ruh.ac.lk/Backend/.env
```

### Permission Summary Table

| Path | Owner | Group | Permissions | Octal |
|------|-------|-------|-------------|-------|
| Project root | maxi | maxi | rwxr-xr-x | 755 |
| Source files | maxi | maxi | rw-r--r-- | 644 |
| dist/ | maxi | www-data | rwxr-xr-x | 755 |
| uploads/ | maxi | www-data | rwxrwxr-x | 775 |
| .env files | maxi | maxi | rw------- | 600 |
| Apache config | root | root | rw-r--r-- | 644 |

---

## 🔌 Apache Modules

### Required Modules

```bash
# Enable proxy modules
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2enmod proxy_wstunnel  # For WebSocket support

# Enable headers module (for CORS and security headers)
sudo a2enmod headers

# Enable rewrite module (for SPA routing)
sudo a2enmod rewrite

# Enable SSL module (for HTTPS)
sudo a2enmod ssl
```

### Verify Enabled Modules

```bash
# List all enabled modules
apache2ctl -M

# Check specific module
apache2ctl -M | grep proxy
apache2ctl -M | grep rewrite
apache2ctl -M | grep headers
apache2ctl -M | grep ssl
```

### Disable Unnecessary Modules (Optional)

```bash
# Disable modules you don't need
sudo a2dismod autoindex
sudo a2dismod status
```

### Module Descriptions

| Module | Purpose | Required |
|--------|---------|----------|
| `proxy` | Core proxy functionality | ✅ Yes |
| `proxy_http` | HTTP/HTTPS proxying | ✅ Yes |
| `proxy_wstunnel` | WebSocket proxying | ✅ Yes (Socket.IO) |
| `headers` | Modify HTTP headers | ✅ Yes |
| `rewrite` | URL rewriting | ✅ Yes (SPA) |
| `ssl` | HTTPS support | ⚠️ Recommended |

---

## 🌐 Virtual Host Configuration

### Step 1: Create Configuration File

```bash
# Create the config file
sudo nano /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf
```

### Step 2: Configuration Content

```apache
<VirtualHost *:80>
    ServerName Uorbooking.ruh.ac.lk
    ServerAdmin webmaster@Uorbooking.ruh.ac.lk

    # Document root points to built frontend
    DocumentRoot /var/www/Uorbooking.ruh.ac.lk/dist
    
    <Directory /var/www/Uorbooking.ruh.ac.lk/dist>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    # Separate logs for this site
    ErrorLog ${APACHE_LOG_DIR}/uorbooking_error.log
    CustomLog ${APACHE_LOG_DIR}/uorbooking_access.log combined

    # Cache static assets (JS, CSS, images, fonts)
    <FilesMatch "\.(js|mjs|css|png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf|eot)$">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </FilesMatch>

    # Proxy configuration (MUST come before RewriteRule)
    ProxyPreserveHost On
    ProxyRequests Off

    # API proxy to Node.js backend
    ProxyPass        /api http://127.0.0.1:3000/api retry=0 timeout=30
    ProxyPassReverse /api http://127.0.0.1:3000/api

    # Uploads served via backend
    ProxyPass        /uploads http://127.0.0.1:3000/uploads retry=0 timeout=30
    ProxyPassReverse /uploads http://127.0.0.1:3000/uploads

    # Socket.IO WebSocket proxy
    ProxyPass        /socket.io http://127.0.0.1:3000/socket.io
    ProxyPassReverse /socket.io http://127.0.0.1:3000/socket.io

    # SPA fallback: rewrite non-file, non-API routes to index.html
    RewriteEngine On
    
    # WebSocket upgrade for Socket.IO
    RewriteCond %{HTTP:Upgrade} websocket [NC]
    RewriteCond %{HTTP:Connection} upgrade [NC]
    RewriteRule ^/socket\.io/(.*)$ ws://127.0.0.1:3000/socket.io/$1 [P,L]
    
    # Skip rewrite for static assets, API, uploads, socket.io
    RewriteCond %{REQUEST_URI} !^/assets/
    RewriteCond %{REQUEST_URI} !^/api/
    RewriteCond %{REQUEST_URI} !^/uploads/
    RewriteCond %{REQUEST_URI} !^/socket\.io/
    # Skip rewrite for existing files and directories
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    # Fallback to index.html for SPA routing
    RewriteRule ^ /index.html [L]

    # Security headers
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-XSS-Protection "1; mode=block"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
</VirtualHost>
```

### Step 3: Enable Site

```bash
# Enable the site
sudo a2ensite Uorbooking.ruh.ac.lk.conf

# Test configuration
sudo apache2ctl configtest

# Reload Apache
sudo systemctl reload apache2
```

### Step 4: Disable Default Site (Optional)

```bash
# Disable default Apache site
sudo a2dissite 000-default.conf

# Reload Apache
sudo systemctl reload apache2
```

---

## 🔒 SSL/HTTPS Setup

### Option 1: Let's Encrypt (Free SSL)

#### Install Certbot

```bash
# Update package list
sudo apt-get update

# Install Certbot and Apache plugin
sudo apt-get install -y certbot python3-certbot-apache
```

#### Obtain SSL Certificate

```bash
# Automatic configuration (recommended)
sudo certbot --apache -d Uorbooking.ruh.ac.lk

# Follow the prompts:
# 1. Enter email address
# 2. Agree to terms
# 3. Choose whether to redirect HTTP to HTTPS (recommended: Yes)
```

#### Auto-renewal Setup

```bash
# Test renewal
sudo certbot renew --dry-run

# Certbot automatically sets up a cron job for renewal
# Check renewal timer
sudo systemctl status certbot.timer
```

### Option 2: Manual HTTPS Configuration

If you have your own SSL certificates:

```bash
# Create HTTPS virtual host
sudo nano /etc/apache2/sites-available/Uorbooking.ruh.ac.lk-ssl.conf
```

```apache
<VirtualHost *:443>
    ServerName Uorbooking.ruh.ac.lk
    ServerAdmin webmaster@Uorbooking.ruh.ac.lk

    DocumentRoot /var/www/Uorbooking.ruh.ac.lk/dist
    
    # SSL Configuration
    SSLEngine on
    SSLCertificateFile /path/to/your/certificate.crt
    SSLCertificateKeyFile /path/to/your/private.key
    SSLCertificateChainFile /path/to/your/chain.crt

    # Same configuration as HTTP version
    # ... (copy from HTTP config)

    # Additional HTTPS security header
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
</VirtualHost>
```

### HTTP to HTTPS Redirect

```apache
<VirtualHost *:80>
    ServerName Uorbooking.ruh.ac.lk
    
    # Redirect all HTTP to HTTPS
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}$1 [R=301,L]
</VirtualHost>
```

---

## 🛠️ Troubleshooting

### Common Issues and Solutions

#### 1. Permission Denied Errors

```bash
# Check Apache error log
sudo tail -f /var/log/apache2/uorbooking_error.log

# Fix permissions
sudo chown -R maxi:www-data /var/www/Uorbooking.ruh.ac.lk/dist
sudo chmod -R 755 /var/www/Uorbooking.ruh.ac.lk/dist
```

#### 2. Proxy Not Working (503 Service Unavailable)

```bash
# Check if backend is running
curl http://localhost:3000/api/health

# Check if proxy modules are enabled
apache2ctl -M | grep proxy

# Enable proxy modules if missing
sudo a2enmod proxy proxy_http proxy_wstunnel
sudo systemctl reload apache2
```

#### 3. Static Files Not Loading

```bash
# Check if files exist
ls -la /var/www/Uorbooking.ruh.ac.lk/dist/assets/

# Check Apache config for rewrite rules
sudo apache2ctl -t -D DUMP_VHOSTS

# Verify DocumentRoot
grep DocumentRoot /etc/apache2/sites-enabled/Uorbooking.ruh.ac.lk.conf
```

#### 4. CORS Errors

```bash
# Check backend CORS configuration
grep FRONTEND_URL /var/www/Uorbooking.ruh.ac.lk/Backend/.env

# Should be:
# FRONTEND_URL=http://uorbooking.ruh.ac.lk

# Restart backend
cd /var/www/Uorbooking.ruh.ac.lk/Backend
pkill -f "node server.js"
npm start
```

#### 5. WebSocket Connection Failed

```bash
# Check if proxy_wstunnel is enabled
apache2ctl -M | grep proxy_wstunnel

# Enable if missing
sudo a2enmod proxy_wstunnel
sudo systemctl reload apache2

# Check Socket.IO proxy in Apache config
grep socket.io /etc/apache2/sites-enabled/Uorbooking.ruh.ac.lk.conf
```

#### 6. Configuration Test Fails

```bash
# Test Apache configuration
sudo apache2ctl configtest

# Common errors:
# - Syntax error: Check for typos in config file
# - Invalid command: Module not enabled
# - AH00558: ServerName warning (not critical)

# Fix ServerName warning
echo "ServerName localhost" | sudo tee /etc/apache2/conf-available/servername.conf
sudo a2enconf servername
sudo systemctl reload apache2
```

### Diagnostic Commands

```bash
# Check Apache status
sudo systemctl status apache2

# Check Apache configuration syntax
sudo apache2ctl configtest

# List enabled sites
ls -la /etc/apache2/sites-enabled/

# List enabled modules
apache2ctl -M

# View error logs
sudo tail -f /var/log/apache2/error.log
sudo tail -f /var/log/apache2/uorbooking_error.log

# View access logs
sudo tail -f /var/log/apache2/access.log
sudo tail -f /var/log/apache2/uorbooking_access.log

# Check what's listening on port 80
sudo netstat -tlnp | grep :80

# Check what's listening on port 3000
sudo netstat -tlnp | grep :3000

# Test backend directly
curl http://localhost:3000/api/health

# Test through Apache proxy
curl http://localhost/api/health
```

---

## 🔐 Security Best Practices

### 1. File Permissions

```bash
# Restrict access to sensitive files
chmod 600 /var/www/Uorbooking.ruh.ac.lk/Backend/.env
chmod 600 /var/www/Uorbooking.ruh.ac.lk/Backend/config/*.json

# Prevent directory listing
# Already set in config: Options -Indexes
```

### 2. Firewall Configuration

```bash
# Install UFW if not installed
sudo apt-get install ufw

# Allow SSH (important!)
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Block direct access to backend port (optional)
# Only allow from localhost
sudo ufw deny 3000/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

### 3. Security Headers

Already configured in Apache config:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security` (HTTPS only)

### 4. Hide Apache Version

```bash
# Edit Apache security config
sudo nano /etc/apache2/conf-enabled/security.conf

# Set these values:
ServerTokens Prod
ServerSignature Off

# Reload Apache
sudo systemctl reload apache2
```

### 5. Rate Limiting (Optional)

```bash
# Install mod_evasive
sudo apt-get install libapache2-mod-evasive

# Enable module
sudo a2enmod evasive

# Configure
sudo nano /etc/apache2/mods-enabled/evasive.conf
```

### 6. Fail2Ban (Optional)

```bash
# Install Fail2Ban
sudo apt-get install fail2ban

# Configure for Apache
sudo nano /etc/fail2ban/jail.local

# Add:
[apache-auth]
enabled = true
port = http,https
filter = apache-auth
logpath = /var/log/apache2/*error.log
maxretry = 3
bantime = 600

# Restart Fail2Ban
sudo systemctl restart fail2ban
```

---

## 📊 Performance Optimization

### 1. Enable Compression

```bash
# Enable compression module
sudo a2enmod deflate

# Add to virtual host config:
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>
```

### 2. Enable HTTP/2

```bash
# Enable HTTP/2 module (requires HTTPS)
sudo a2enmod http2

# Add to SSL virtual host:
Protocols h2 http/1.1
```

### 3. Browser Caching

Already configured in Apache config:
```apache
<FilesMatch "\.(js|mjs|css|png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf|eot)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
```

---

## 🔄 Complete Setup Checklist

### Initial Setup

- [ ] Install Apache2: `sudo apt-get install apache2`
- [ ] Enable required modules
- [ ] Set file permissions
- [ ] Create virtual host configuration
- [ ] Enable site
- [ ] Test configuration
- [ ] Reload Apache

### Module Checklist

- [ ] `proxy` - Core proxy
- [ ] `proxy_http` - HTTP proxy
- [ ] `proxy_wstunnel` - WebSocket proxy
- [ ] `headers` - Header manipulation
- [ ] `rewrite` - URL rewriting
- [ ] `ssl` - HTTPS support (optional)

### Permission Checklist

- [ ] Project directory: `755` (maxi:maxi)
- [ ] Source files: `644` (maxi:maxi)
- [ ] dist directory: `755` (maxi:www-data)
- [ ] uploads directory: `775` (maxi:www-data)
- [ ] .env files: `600` (maxi:maxi)
- [ ] Apache config: `644` (root:root)

### Security Checklist

- [ ] Configure firewall (UFW)
- [ ] Set up HTTPS/SSL
- [ ] Enable security headers
- [ ] Hide Apache version
- [ ] Restrict .env file access
- [ ] Configure CORS properly

### Testing Checklist

- [ ] Backend health: `curl http://localhost:3000/api/health`
- [ ] Proxy health: `curl http://localhost/api/health`
- [ ] Frontend loads: `curl http://localhost/`
- [ ] Static assets load: `curl http://localhost/assets/index-*.js`
- [ ] WebSocket works: Check browser console
- [ ] API calls work: Test login/register

---

## 📝 Quick Command Reference

```bash
# Enable modules
sudo a2enmod proxy proxy_http proxy_wstunnel headers rewrite ssl

# Create and enable site
sudo nano /etc/apache2/sites-available/Uorbooking.ruh.ac.lk.conf
sudo a2ensite Uorbooking.ruh.ac.lk.conf

# Test and reload
sudo apache2ctl configtest
sudo systemctl reload apache2

# Set permissions
sudo chown -R maxi:maxi /var/www/Uorbooking.ruh.ac.lk
sudo chown -R maxi:www-data /var/www/Uorbooking.ruh.ac.lk/dist
sudo chmod -R 755 /var/www/Uorbooking.ruh.ac.lk/dist

# View logs
sudo tail -f /var/log/apache2/uorbooking_error.log

# Restart services
sudo systemctl restart apache2
cd /var/www/Uorbooking.ruh.ac.lk/Backend && npm start
```

---

## 🆘 Getting Help

### Log Files
- Apache Error: `/var/log/apache2/error.log`
- Site Error: `/var/log/apache2/uorbooking_error.log`
- Site Access: `/var/log/apache2/uorbooking_access.log`

### Useful Commands
- Test config: `sudo apache2ctl configtest`
- Check syntax: `sudo apache2ctl -t`
- List modules: `apache2ctl -M`
- List sites: `apache2ctl -S`

### Common Fixes
1. **503 Error**: Backend not running or proxy misconfigured
2. **404 Error**: DocumentRoot incorrect or files missing
3. **Permission Denied**: Check file permissions and ownership
4. **CORS Error**: Update FRONTEND_URL in backend .env

---

*Last Updated: November 6, 2025*

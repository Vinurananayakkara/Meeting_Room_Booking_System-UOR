# UOR Booking System – Ubuntu HTTP Deployment (Virtual Host)

This guide deploys the project on Ubuntu (HTTP, no TLS) using either Nginx or Apache as a virtual host (domain or subdomain), with the backend on Node.js and the frontend served as static files.

## Stack and Versions
- Node.js: 20 LTS (recommend 20.11+)
- npm: 10+
- Frontend: Vite 5 + React 18
- Backend: Express 4 + Mongoose 8 (MongoDB)

The repository contains two apps:
- Frontend (Vite): project root
- Backend (API): `Backend/`

## 0) Server prerequisites
```bash
sudo apt update
sudo apt install -y curl git ufw
```

### Install Node 20 LTS (nvm)
```bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.nvm/nvm.sh
nvm install 20
nvm use 20
node -v
npm -v
```

Optionally pin via `.nvmrc` in project root (already set to `20`).

### Install MongoDB (if not using Atlas)
Follow MongoDB Community install or use Atlas. For local MongoDB:
```bash
sudo apt install -y mongodb
sudo systemctl enable --now mongodb
```

## 1) Clone and prepare the project
```bash
cd /var/www
sudo mkdir -p uor-booking && sudo chown $USER:$USER uor-booking
cd uor-booking
# Upload or clone your project into this directory
# Ensure the inner folder structure is: uor-booking/Booking-System-UOR/
cd Booking-System-UOR
```

> Note: The project is inside `Booking-System-UOR/` folder. All paths below assume you’re inside that inner folder.

## 2) Configure environment variables (Backend)
Create `Backend/.env` with:
```
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/uor_booking
FRONTEND_URL=http://your-domain.com

# JWT (required)
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d

# Email (Brevo SMTP)
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587
BREVO_EMAIL=example@your-domain.com
BREVO_API_KEY=your_brevo_smtp_api_key_here
```

## 3) Install dependencies (Frontend and Backend)
Run these exactly:
```bash
# From Booking-System-UOR (frontend root)
nvm use 20
npm ci || npm install

# Backend
cd Backend
npm ci || npm install
```

If `npm ci` fails (missing lock match), use `npm install`.

## 4) Build the frontend
```bash
# From Booking-System-UOR (frontend root)
npm run build
# Output: dist/
```

## 5) Run the backend as a service (PM2 recommended)
```bash
npm install -g pm2
cd Backend
pm2 start server.js --name uor-booking-api
pm2 save
pm2 startup systemd -u $USER --hp $HOME
```

Verify:
```bash
curl http://127.0.0.1:3000/api/health
# {"status":"OK","message":"Server is running"}
```

Ensure uploads directory exists (server auto-creates): `Backend/public/uploads`

```bash
sudo chown -R www-data:www-data Backend/public/uploads || true
sudo chmod -R 775 Backend/public/uploads
```

## 6A) Nginx virtual host (HTTP)
Install Nginx and configure a server block to serve frontend and proxy API/socket:
```bash
sudo apt install -y nginx
sudo tee /etc/nginx/sites-available/uor-booking << 'EOF'
server {
    listen 80;
    server_name your-domain.com;

    # Serve built frontend
    root /var/www/uor-booking/Booking-System-UOR/dist;
    index index.html;

    # Vite SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Socket.IO (websocket) proxy
    location /socket.io/ {
        proxy_pass http://127.0.0.1:3000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # Expose uploads directly if desired
    location /uploads/ {
        alias /var/www/uor-booking/Booking-System-UOR/Backend/public/uploads/;
        add_header Access-Control-Allow-Origin *;
        add_header Cross-Origin-Resource-Policy cross-origin;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/uor-booking /etc/nginx/sites-enabled/uor-booking
sudo nginx -t && sudo systemctl reload nginx
```

Open firewall:
```bash
sudo ufw allow 'Nginx Full' || true
```

## 6B) Apache virtual host (HTTP)
Install Apache and enable needed modules:
```bash
sudo apt install -y apache2
sudo a2enmod proxy proxy_http proxy_wstunnel rewrite headers
```

Create the vhost:
```bash
sudo tee /etc/apache2/sites-available/uor-booking.conf << 'EOF'
<VirtualHost *:80>
    ServerName your-domain.com

    # Serve built frontend
    DocumentRoot /var/www/uor-booking/Booking-System-UOR/dist

    <Directory "/var/www/uor-booking/Booking-System-UOR/dist">
        AllowOverride All
        Require all granted
        FallbackResource /index.html
    </Directory>

    # API proxy
    ProxyPass /api/ http://127.0.0.1:3000/api/
    ProxyPassReverse /api/ http://127.0.0.1:3000/api/

    # Socket.IO (websocket)
    ProxyPass /socket.io/ http://127.0.0.1:3000/socket.io/
    ProxyPassReverse /socket.io/ http://127.0.0.1:3000/socket.io/

    # Uploads static
    Alias /uploads/ "/var/www/uor-booking/Booking-System-UOR/Backend/public/uploads/"
    <Directory "/var/www/uor-booking/Booking-System-UOR/Backend/public/uploads/">
        Require all granted
        Header set Access-Control-Allow-Origin "*"
        Header set Cross-Origin-Resource-Policy "cross-origin"
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/uor-booking_error.log
    CustomLog ${APACHE_LOG_DIR}/uor-booking_access.log combined
</VirtualHost>
EOF

sudo a2ensite uor-booking
sudo systemctl reload apache2
```

Open firewall:
```bash
sudo ufw allow 'Apache Full' || true
```

## 7) Frontend-backend integration settings
- Set `FRONTEND_URL` in `Backend/.env` to your site URL (e.g., `http://your-domain.com`).
- CORS and Socket.IO in the backend use `FRONTEND_URL` for allowed origins.
- Ensure the frontend makes API calls to `/api/...` (relative). If it uses absolute URLs, change to relative or set Vite env `VITE_API_BASE` and use it consistently.

## 8) Update app after changes
```bash
# Pull changes
cd /var/www/uor-booking/Booking-System-UOR
git pull  # or copy new files

# Reinstall if dependencies changed
npm ci || npm install
cd Backend && npm ci || npm install && cd ..

# Rebuild frontend
npm run build

# Restart backend
pm2 restart uor-booking-api
```

## 9) Troubleshooting
- 502/404 from Nginx/Apache: confirm `pm2 status` and that the build exists in `dist/`.
- CORS or websocket errors: ensure `FRONTEND_URL` matches your domain and your proxy rules include websocket upgrade.
- Emails not sending: verify `BREVO_EMAIL` and `BREVO_API_KEY`. Logs are printed at startup.
- Mongo connection failure: verify `MONGODB_URI` and mongod is running.

## Quick commands (summary)
```bash
# Install runtime
nvm install 20 && nvm use 20

# Install deps
npm install
cd Backend && npm install && cd ..

# Build frontend
npm run build

# Run backend with PM2
cd Backend && pm2 start server.js --name uor-booking-api && pm2 save

# Nginx (or Apache) vhost
# Configure as above, set server_name, paths and reload service
```

---

If you later enable HTTPS, add certificates (Let’s Encrypt) and switch the `server`/`VirtualHost` to listen 443 with TLS, keeping the same proxy and static directives.

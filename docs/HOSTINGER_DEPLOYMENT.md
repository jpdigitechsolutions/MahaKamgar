# Hostinger Shared Hosting Deployment Guide - MahaKamgar

## Server & Infrastructure Overview
- **Hostinger Account User**: `u245049674`
- **Server IP**: `82.25.125.133`
- **SSH Port**: `65002`
- **Root Directory**: `/home/u245049674`
- **Production PHP**: 8.2 / 8.3
- **Web Server**: LiteSpeed / Apache with `.htaccess` rewrite engine

---

## Architecture on Shared Hosting

Because Hostinger Premium Shared Hosting does not permit permanent background services like Node.js PM2, Docker, or Redis servers:

1. **Frontend Architecture**:
   - Built locally as a static Vite React Single Page Application (SPA).
   - Bundled output (`dist/*`) deployed directly to the public webroot folder (e.g., `/home/u245049674/domains/shonemherbals.com/public_html/kamgar` or a dedicated subdomain `kamgar.shonemherbals.com`).
   - Routed client-side with an `.htaccess` rewrite rule for React Router.

2. **Backend Architecture**:
   - Placed in a secure, non-public directory: `/home/u245049674/mahakamgar_backend`.
   - Only the Laravel `public/` directory is exposed to the web via a symbolic link or public folder routing:
     `/home/u245049674/domains/shonemherbals.com/public_html/api` -> `/home/u245049674/mahakamgar_backend/public`.
   - `.env` file and app code remain safe outside the public document root.
   - Database queue driver (`QUEUE_CONNECTION=database`) handles background emails or notification dispatch via standard Hostinger cron.

---

## Step-by-Step Production Deployment

### 1. Database Creation (Hostinger hPanel)
1. In hPanel, navigate to **Databases** -> **MySQL Databases**.
2. Create database: `u245049674_kamgar`.
3. Create user: `u245049674_kamgar_user` with strong password.
4. Grant all privileges to the user.

### 2. Backend Upload and Setup
Via SSH terminal (`ssh -p 65002 u245049674@82.25.125.133`):
```bash
# Clone or upload backend zip into /home/u245049674/mahakamgar_backend
cd /home/u245049674/mahakamgar_backend

# Configure environment file
cp .env.example .env
nano .env
# Set APP_ENV=production, APP_DEBUG=false, DB credentials, APP_URL=https://api.mahakamgar.com

# Install dependencies (or upload pre-installed vendor)
composer install --no-dev --optimize-autoloader

# Run database migrations and seeders
php artisan key:generate
php artisan migrate --force
php artisan db:seed --class=ProductionMasterSeeder --force

# Create storage symlink
php artisan storage:link

# Cache configuration and routes for speed
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### 3. Exposing Laravel Public Folder
Create a symlink from the subdomain public_html to Laravel's public directory:
```bash
# E.g. For subdomain api.mahakamgar.com:
ln -s /home/u245049674/mahakamgar_backend/public /home/u245049674/domains/shonemherbals.com/public_html/api
```

### 4. Frontend Build & Upload
On the local development machine:
```bash
cd d:\Projects\MahaKamgar\frontend
npm run build
```
Copy `d:\Projects\MahaKamgar\frontend\dist` to the subdomain folder on Hostinger:
```bash
scp -P 65002 -r dist/* u245049674@82.25.125.133:/home/u245049674/domains/shonemherbals.com/public_html/kamgar/
```

### 5. Frontend `.htaccess` for React Router
In the frontend public folder, create `.htaccess`:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### 6. Scheduled Tasks (Cron Jobs)
In hPanel -> **Advanced** -> **Cron Jobs**:
- Frequency: Every minute (`* * * * *`)
- Command:
  ```bash
  /usr/bin/php /home/u245049674/mahakamgar_backend/artisan schedule:run >> /dev/null 2>&1
  ```


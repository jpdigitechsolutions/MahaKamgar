# MahaKamgar - Environment Setup & Prerequisites

## 1. Local Development Environment Requirements
- **OS**: Windows 10/11 or Linux
- **PHP**: 8.2 or 8.3 (CLI & Web server, `pdo_mysql`, `curl`, `mbstring`, `openssl`, `fileinfo`, `tokenizer`, `xml` extensions enabled)
- **Composer**: 2.x
- **Node.js**: 18.x or 20.x or 22.x
- **NPM**: 9.x or 10.x
- **MySQL / MariaDB**: 8.0+ / 10.4+ (Default port: 3306)

---

## 2. Local Backend Setup Instructions

1. **Navigate to the Backend Directory**:
   ```bash
   cd d:\Projects\MahaKamgar\backend
   ```

2. **Install Composer Dependencies**:
   ```bash
   composer install
   ```

3. **Configure Environment File**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Ensure database parameters match your local MySQL:
   ```ini
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=mahakamgar_db
   DB_USERNAME=root
   DB_PASSWORD=
   
   SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173
   SESSION_DOMAIN=localhost
   ```

4. **Generate Application Key**:
   ```bash
   php artisan key:generate
   ```

5. **Run Migrations & Seeders**:
   ```bash
   php artisan migrate:fresh --seed
   ```

6. **Create Public Storage Symlink**:
   ```bash
   php artisan storage:link
   ```

7. **Start Backend Server**:
   ```bash
   php artisan serve --port=8000
   ```
   API will be accessible at: `http://127.0.0.1:8000/api/v1`

---

## 3. Local Frontend Setup Instructions

1. **Navigate to the Frontend Directory**:
   ```bash
   cd d:\Projects\MahaKamgar\frontend
   ```

2. **Install NPM Packages**:
   ```bash
   npm install
   ```

3. **Configure Frontend Environment File**:
   In `frontend/.env`:
   ```ini
   VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
   VITE_APP_NAME="MahaKamgar"
   ```

4. **Start Vite Development Server**:
   ```bash
   npm run dev
   ```
   Frontend will be accessible at: `http://localhost:5173`

---

## 4. Default Seeded Test Credentials

- **Super Admin**:
  - Mobile: `9999900000`
  - Test OTP: `123456`
  - Password: `Password@123`
- **Sample Verified Worker (Electrician - Pune)**:
  - Mobile: `9822000001`
  - Test OTP: `123456`
- **Sample Customer (Homeowner - Nashik)**:
  - Mobile: `9822000002`
  - Test OTP: `123456`
- **Sample Contractor (Building Contractor - Mumbai)**:
  - Mobile: `9822000003`
  - Test OTP: `123456`


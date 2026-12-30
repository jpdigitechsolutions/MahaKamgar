# MahaKamgar (महाकामगार) - REST API Documentation v1

Base URL: `/api/v1`  
Authentication: HTTP Bearer Token (Laravel Sanctum)  
Headers required:
- `Accept: application/json`
- `Content-Type: application/json`
- `Authorization: Bearer <TOKEN>` (for authenticated endpoints)
- `X-Locale: mr|hi|en` (optional language selection)

---

## 1. Authentication Endpoints

### 1.1 Request Mobile OTP
- **Endpoint**: `POST /auth/send-otp`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "mobile": "9876543210",
    "purpose": "login" // or "register", "password_reset"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "message": "OTP sent successfully to 9876543210",
    "data": {
      "mobile": "9876543210",
      "cooldown_seconds": 60,
      "test_otp": "123456" // present only in APP_ENV=local/testing
    }
  }
  ```

### 1.2 Verify OTP & Login
- **Endpoint**: `POST /auth/verify-otp`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "mobile": "9876543210",
    "otp": "123456",
    "purpose": "login"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "message": "Logged in successfully",
    "data": {
      "token": "1|sanctum_token_hash_here...",
      "user": {
        "id": 1,
        "mobile": "9876543210",
        "full_name": "Tukaram Shinde",
        "role": "worker",
        "status": "active"
      }
    }
  }
  ```

### 1.3 Register Worker / Customer
- **Endpoint**: `POST /auth/register`
- **Access**: Public (requires verified mobile via temporary token or OTP token)
- **Request Body**:
  ```json
  {
    "mobile": "9876543210",
    "otp": "123456",
    "full_name": "Sambhaji Kadam",
    "role": "worker", // "worker" | "customer" | "contractor"
    "preferred_language": "mr",
    "district_id": 25,
    "taluka_id": 140,
    "category_id": 2, // Required if role == "worker"
    "daily_rate": 800,
    "experience_years": 5
  }
  ```

### 1.4 Get Current User Profile (`/auth/me`)
- **Endpoint**: `GET /auth/me`
- **Access**: Authenticated

### 1.5 Logout
- **Endpoint**: `POST /auth/logout`
- **Access**: Authenticated

---

## 2. Geography & Master Data

### 2.1 List Districts
- **Endpoint**: `GET /geography/districts`
- **Access**: Public
- **Response**: List of 36 Maharashtra districts with English & Marathi names, divisions.

### 2.2 List Talukas for a District
- **Endpoint**: `GET /geography/districts/{districtId}/talukas`
- **Access**: Public

### 2.3 List Categories & Subcategories
- **Endpoint**: `GET /categories`
- **Query Params**: `?include_skills=1`
- **Access**: Public

---

## 3. Worker Marketplace & Search

### 3.1 Search & Filter Workers
- **Endpoint**: `GET /workers/search`
- **Access**: Public
- **Query Parameters**:
  - `category_id` (integer)
  - `district_id` (integer)
  - `taluka_id` (integer)
  - `wage_min`, `wage_max` (decimal)
  - `wage_type` (daily, hourly, monthly)
  - `availability` (available, busy)
  - `verified_only` (0 or 1)
  - `sort_by` (rating, experience, wage_asc, wage_desc, proximity)
  - `page`, `per_page`
- **Response**: Paginated list of worker cards with rating, verified badge, location, rates, skills.

### 3.2 Get Worker Profile Details
- **Endpoint**: `GET /workers/{workerId}`
- **Access**: Public
- **Response**: Full worker profile, portfolio photos, verified badges, reviews summary.

---

## 4. Worker Self-Management

### 4.1 Update Profile & Availability
- **Endpoint**: `PUT /worker/profile`
- **Access**: Worker Only

### 4.2 Update Skills & Wages
- **Endpoint**: `POST /worker/skills`
- **Access**: Worker Only

### 4.3 Upload Portfolio Image
- **Endpoint**: `POST /worker/portfolio`
- **Access**: Worker Only (Multipart `image`, `caption_en`, `caption_mr`)

### 4.4 Submit KYC Documents
- **Endpoint**: `POST /worker/documents`
- **Access**: Worker Only (Multipart `document_type`, `document_number`, `document_file`)

---

## 5. Hiring & Bookings

### 5.1 Create Direct Hire Request
- **Endpoint**: `POST /bookings/direct-hire`
- **Access**: Customer/Contractor
- **Request Body**:
  ```json
  {
    "worker_id": 14,
    "start_date": "2026-11-20",
    "end_date": "2026-11-22",
    "job_description": "Tile fitting for 500 sq ft hall",
    "district_id": 25,
    "taluka_id": 140,
    "specific_address": "Flat 302, Sai Residency, Narhe",
    "agreed_rate": 900,
    "agreed_rate_unit": "daily"
  }
  ```

### 5.2 Post Open / Group Requirement (Contractors & Customers)
- **Endpoint**: `POST /hiring-requests`
- **Access**: Customer/Contractor
- **Request Body**:
  ```json
  {
    "title": "Need 5 Masons and 5 Helpers for building plaster",
    "category_id": 1,
    "workers_needed": 10,
    "start_date": "2026-12-01",
    "duration_days": 15,
    "wage_offer_amount": 750,
    "wage_offer_type": "daily",
    "district_id": 25,
    "taluka_id": 140,
    "specific_address": "Kharadi, Pune"
  }
  ```

### 5.3 Respond to Booking (Accept / Reject)
- **Endpoint**: `POST /bookings/{id}/respond`
- **Access**: Worker Only
- **Request Body**: `{"action": "accept"}` or `{"action": "reject", "reason": "Already booked"}`

### 5.4 Update Booking Status (Start / Complete / Cancel)
- **Endpoint**: `POST /bookings/{id}/status`
- **Access**: Worker or Customer depending on transition

### 5.5 Submit Review
- **Endpoint**: `POST /bookings/{id}/review`
- **Access**: Customer
- **Request Body**: `{"rating": 5, "review_text": "खूप छान आणि वेळेवर काम केले."}`

---

## 6. Admin Panel Endpoints (`/admin/*`)
- **Access**: Admin only (`role: admin`)
- `GET /admin/dashboard`: Metrics (total workers, verified count, active jobs, disputes)
- `GET /admin/workers`: Worker verification queue
- `POST /admin/workers/{id}/verify`: Approve/reject verification document
- `POST /admin/users/{id}/toggle-status`: Suspend/activate user
- `CRUD /admin/categories`: Manage trade categories and skills
- `GET /admin/complaints`: Manage disputes


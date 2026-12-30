# MahaKamgar — Database Schema & Data Dictionary

All tables are implemented in **MySQL 8.0+** using the **InnoDB** storage engine with `utf8mb4` character set and `utf8mb4_unicode_ci` collation to support Devanagari script (मराठी/हिंदी).

---

## 1. Authentication & Security Tables

### 1.1 `users`
Primary identity table for all platform roles.
```sql
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    mobile VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(191) NULL UNIQUE,
    password VARCHAR(255) NULL,
    role ENUM('worker', 'customer', 'contractor', 'admin', 'superadmin') NOT NULL DEFAULT 'customer',
    customer_type ENUM('individual', 'contractor', 'business') NULL,
    business_name VARCHAR(200) NULL,
    preferred_language ENUM('mr', 'hi', 'en') NOT NULL DEFAULT 'mr',
    status ENUM('active', 'inactive', 'suspended', 'pending_verification') NOT NULL DEFAULT 'active',
    mobile_verified_at TIMESTAMP NULL,
    email_verified_at TIMESTAMP NULL,
    profile_photo_path VARCHAR(255) NULL,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    INDEX idx_users_role_status (role, status),
    INDEX idx_users_mobile (mobile)
);
```

### 1.2 `otp_verifications`
Manages mobile verification codes with rate limiting and expiration.
```sql
CREATE TABLE otp_verifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    mobile VARCHAR(15) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    purpose ENUM('registration', 'login', 'reset_password', 'profile_update') NOT NULL,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    INDEX idx_otp_mobile_purpose (mobile, purpose, is_used, expires_at)
);
```

### 1.3 `user_devices`
Stores push tokens and device metadata for future mobile app integration.
```sql
CREATE TABLE user_devices (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    fcm_token VARCHAR(255) NOT NULL,
    platform ENUM('android', 'ios', 'web') NOT NULL,
    device_model VARCHAR(100) NULL,
    app_version VARCHAR(20) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### 1.4 `user_consents`
Records consent under Indian Digital Personal Data Protection (DPDP) Act.
```sql
CREATE TABLE user_consents (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    consent_type VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(255) NULL,
    consented_at TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 2. Maharashtra Location Tables

### 2.1 `states`
```sql
CREATE TABLE states (
    id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(5) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);
```

### 2.2 `districts`
All 36 districts of Maharashtra.
```sql
CREATE TABLE districts (
    id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    state_id SMALLINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    marathi_name VARCHAR(150) NOT NULL,
    code VARCHAR(10) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE,
    UNIQUE KEY uk_district_state (state_id, name)
);
```

### 2.3 `talukas`
Sub-districts of Maharashtra (358+ official talukas).
```sql
CREATE TABLE talukas (
    id MEDIUMINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    district_id SMALLINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    marathi_name VARCHAR(150) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE,
    INDEX idx_taluka_district (district_id, name)
);
```

### 2.4 `pin_codes`
```sql
CREATE TABLE pin_codes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pin_code VARCHAR(10) NOT NULL,
    district_id SMALLINT UNSIGNED NOT NULL,
    taluka_id MEDIUMINT UNSIGNED NOT NULL,
    post_office VARCHAR(150) NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    FOREIGN KEY (district_id) REFERENCES districts(id),
    FOREIGN KEY (taluka_id) REFERENCES talukas(id),
    INDEX idx_pincode (pin_code)
);
```

---

## 3. Categories, Subcategories & Skills

### 3.1 `categories`
```sql
CREATE TABLE categories (
    id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    marathi_name VARCHAR(150) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    icon VARCHAR(80) NOT NULL DEFAULT 'Wrench',
    display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);
```

### 3.2 `subcategories`
```sql
CREATE TABLE subcategories (
    id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id SMALLINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    marathi_name VARCHAR(150) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    UNIQUE KEY uk_subcat_category (category_id, slug)
);
```

### 3.3 `skills`
Specific trade tasks (e.g., Tile Fitting, Concealed Wiring, Pipe Threading).
```sql
CREATE TABLE skills (
    id MEDIUMINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id SMALLINT UNSIGNED NOT NULL,
    subcategory_id SMALLINT UNSIGNED NULL,
    name VARCHAR(120) NOT NULL,
    marathi_name VARCHAR(150) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE SET NULL,
    INDEX idx_skill_name (name)
);
```

---

## 4. Worker Profile Tables

### 4.1 `worker_profiles`
Core worker business and bio details.
```sql
CREATE TABLE worker_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL UNIQUE,
    category_id SMALLINT UNSIGNED NOT NULL,
    subcategory_id SMALLINT UNSIGNED NULL,
    experience_years TINYINT UNSIGNED NOT NULL DEFAULT 0,
    about_me TEXT NULL,
    gender ENUM('male', 'female', 'other') NULL,
    dob DATE NULL,
    daily_wage DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    hourly_wage DECIMAL(10, 2) NULL,
    monthly_wage DECIMAL(10, 2) NULL,
    contract_wage DECIMAL(10, 2) NULL,
    min_wage DECIMAL(10, 2) NULL,
    max_wage DECIMAL(10, 2) NULL,
    is_wage_negotiable BOOLEAN NOT NULL DEFAULT TRUE,
    working_radius_km SMALLINT UNSIGNED NOT NULL DEFAULT 25,
    state_id SMALLINT UNSIGNED NOT NULL,
    district_id SMALLINT UNSIGNED NOT NULL,
    taluka_id MEDIUMINT UNSIGNED NOT NULL,
    village_city VARCHAR(150) NOT NULL,
    pin_code VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    availability_status ENUM('available_now', 'available_from_date', 'currently_working', 'temporarily_unavailable') NOT NULL DEFAULT 'available_now',
    available_from DATE NULL,
    verification_status ENUM('unverified', 'pending', 'verified', 'rejected') NOT NULL DEFAULT 'unverified',
    rejection_reason TEXT NULL,
    verified_at TIMESTAMP NULL,
    verified_by BIGINT UNSIGNED NULL,
    average_rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
    total_reviews INT UNSIGNED NOT NULL DEFAULT 0,
    profile_completion_percentage TINYINT UNSIGNED NOT NULL DEFAULT 40,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (subcategory_id) REFERENCES subcategories(id),
    FOREIGN KEY (district_id) REFERENCES districts(id),
    FOREIGN KEY (taluka_id) REFERENCES talukas(id),
    INDEX idx_worker_search (district_id, taluka_id, category_id, availability_status, verification_status),
    INDEX idx_worker_wages (daily_wage)
);
```

### 4.2 `worker_skills`
Pivot linking workers to multiple trade competencies.
```sql
CREATE TABLE worker_skills (
    worker_profile_id BIGINT UNSIGNED NOT NULL,
    skill_id MEDIUMINT UNSIGNED NOT NULL,
    PRIMARY KEY (worker_profile_id, skill_id),
    FOREIGN KEY (worker_profile_id) REFERENCES worker_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);
```

### 4.3 `worker_portfolio`
Public work photos showcasing completed projects.
```sql
CREATE TABLE worker_portfolio (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    worker_profile_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(150) NULL,
    image_path VARCHAR(255) NOT NULL,
    display_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (worker_profile_id) REFERENCES worker_profiles(id) ON DELETE CASCADE
);
```

### 4.4 `worker_documents`
Private government ID and trade certificates for administrator verification.
```sql
CREATE TABLE worker_documents (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    worker_profile_id BIGINT UNSIGNED NOT NULL,
    document_type ENUM('aadhaar', 'voter_id', 'driving_license', 'pan', 'trade_certificate') NOT NULL,
    document_number VARCHAR(100) NULL,
    file_path VARCHAR(255) NOT NULL,
    verification_status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
    rejection_notes TEXT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (worker_profile_id) REFERENCES worker_profiles(id) ON DELETE CASCADE
);
```

---

## 5. Hiring, Bookings & Group Requirements

### 5.1 `hiring_requests`
Job posts or direct hiring tickets generated by customers or contractors.
```sql
CREATE TABLE hiring_requests (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_type ENUM('individual', 'group') NOT NULL DEFAULT 'individual',
    customer_id BIGINT UNSIGNED NOT NULL,
    target_worker_id BIGINT UNSIGNED NULL, -- Populated if individual direct hire
    category_id SMALLINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    district_id SMALLINT UNSIGNED NOT NULL,
    taluka_id MEDIUMINT UNSIGNED NOT NULL,
    work_address TEXT NOT NULL,
    pin_code VARCHAR(10) NULL,
    start_date DATE NOT NULL,
    duration_days SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    offered_wage DECIMAL(10, 2) NOT NULL,
    wage_type ENUM('daily', 'hourly', 'fixed_contract') NOT NULL DEFAULT 'daily',
    workers_needed SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    workers_confirmed SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    status ENUM('open', 'filled', 'cancelled', 'expired') NOT NULL DEFAULT 'open',
    application_deadline DATE NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (target_worker_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (district_id) REFERENCES districts(id),
    FOREIGN KEY (taluka_id) REFERENCES talukas(id),
    INDEX idx_hiring_search (district_id, category_id, status)
);
```

### 5.2 `booking_applications`
Worker applications for open group / contractor hiring requirements.
```sql
CREATE TABLE booking_applications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hiring_request_id BIGINT UNSIGNED NOT NULL,
    worker_id BIGINT UNSIGNED NOT NULL,
    proposed_wage DECIMAL(10, 2) NULL,
    notes TEXT NULL,
    status ENUM('applied', 'shortlisted', 'accepted', 'rejected', 'withdrawn') NOT NULL DEFAULT 'applied',
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (hiring_request_id) REFERENCES hiring_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (worker_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_application (hiring_request_id, worker_id)
);
```

### 5.3 `bookings`
Individual finalized contracts between customer and worker.
```sql
CREATE TABLE bookings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    booking_number VARCHAR(30) NOT NULL UNIQUE,
    hiring_request_id BIGINT UNSIGNED NULL,
    customer_id BIGINT UNSIGNED NOT NULL,
    worker_id BIGINT UNSIGNED NOT NULL,
    work_title VARCHAR(200) NOT NULL,
    start_date DATE NOT NULL,
    duration_days SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    daily_wage DECIMAL(10, 2) NOT NULL,
    total_estimated_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled', 'disputed') NOT NULL DEFAULT 'pending',
    cancel_reason TEXT NULL,
    cancelled_by BIGINT UNSIGNED NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (hiring_request_id) REFERENCES hiring_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (worker_id) REFERENCES users(id),
    INDEX idx_bookings_user (customer_id, worker_id, status)
);
```

### 5.4 `booking_status_history`
Audit ledger tracking every booking transition.
```sql
CREATE TABLE booking_status_history (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT UNSIGNED NOT NULL,
    from_status VARCHAR(50) NULL,
    to_status VARCHAR(50) NOT NULL,
    changed_by BIGINT UNSIGNED NOT NULL,
    comment TEXT NULL,
    created_at TIMESTAMP NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES users(id)
);
```

---

## 6. Reputation & Feedback Tables

### 6.1 `reviews`
```sql
CREATE TABLE reviews (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT UNSIGNED NOT NULL UNIQUE,
    customer_id BIGINT UNSIGNED NOT NULL,
    worker_id BIGINT UNSIGNED NOT NULL,
    rating TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT NULL,
    status ENUM('approved', 'flagged', 'hidden') NOT NULL DEFAULT 'approved',
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (worker_id) REFERENCES users(id)
);
```

### 6.2 `complaints`
```sql
CREATE TABLE complaints (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ticket_number VARCHAR(30) NOT NULL UNIQUE,
    booking_id BIGINT UNSIGNED NULL,
    raised_by BIGINT UNSIGNED NOT NULL,
    accused_user_id BIGINT UNSIGNED NULL,
    complaint_category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('open', 'under_review', 'waiting_info', 'resolved', 'closed') NOT NULL DEFAULT 'open',
    resolution_notes TEXT NULL,
    resolved_by BIGINT UNSIGNED NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (raised_by) REFERENCES users(id),
    FOREIGN KEY (accused_user_id) REFERENCES users(id)
);
```

---

## 7. Administrative & Audit Tables

### 7.1 `admin_audit_logs`
Records every sensitive administrative action.
```sql
CREATE TABLE admin_audit_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT UNSIGNED NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(100) NOT NULL,
    target_id BIGINT UNSIGNED NOT NULL,
    old_values JSON NULL,
    new_values JSON NULL,
    ip_address VARCHAR(45) NULL,
    created_at TIMESTAMP NOT NULL,
    FOREIGN KEY (admin_id) REFERENCES users(id)
);
```

### 7.2 `settings`
System-wide key-value preferences.
```sql
CREATE TABLE settings (
    `key` VARCHAR(100) PRIMARY KEY,
    `value` TEXT NOT NULL,
    `type` VARCHAR(30) NOT NULL DEFAULT 'string',
    description VARCHAR(255) NULL
);
```


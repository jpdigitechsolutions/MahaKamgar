# KamgarHub — System Architecture Blueprint

## 1. Executive Summary & Design Constraints

**KamgarHub** (operated by JP DigiTech Solutions) is engineered to meet two foundational objectives:
1. Deliver a scalable, modern, high-performance web and mobile marketplace for unorganized & skilled labour across Maharashtra.
2. Deploy reliably on **Hostinger Premium Shared Web Hosting** without requiring persistent Node.js background daemons, PM2, persistent Redis server processes, Docker, or root-level server access, while remaining 100% portable to a future Linux VPS or Kubernetes cluster.

---

## 2. High-Level Architectural Diagram

```mermaid
flowchart TD
    subgraph Clients["Presentation Layer (Client Tier)"]
        WEB["React 19 + TypeScript + Vite SPA\n(Hosted on Static Web Server / Subdomain)"]
        MOBILE["Android App (React Native)\n(Consumes Identical /api/v1/ Endpoints)"]
    end

    subgraph CDN["CDN & Reverse Proxy"]
        HTACCESS["LiteSpeed / Apache .htaccess\n(Gzip, SPA Rewrite, HTTPS, Rate Limiting)"]
    end

    subgraph Application["Application Layer (Hostinger PHP-FPM / Laravel)"]
        ROUTER["Laravel Router\n(/api/v1/ prefix)"]
        SANCTUM["Laravel Sanctum\nBearer Token Guard"]
        RBAC["Role & Permission Policies\n(Worker, Customer, Contractor, Admin)"]
        CTRL["API Resource Controllers"]
        SERVICES["Business Services\n(BookingStateMachine, OtpService, GeoRanking)"]
    end

    subgraph Data["Persistence & Storage Tier"]
        MYSQL[("MySQL 8.0 InnoDB\n(mahakamgar_db)")]
        STORAGE_PUB["Public Disk\n(/storage/app/public/portfolio)"]
        STORAGE_PRIV["Private Encrypted Disk\n(/storage/app/private/kyc_docs)"]
    end

    WEB --> HTACCESS
    MOBILE --> ROUTER
    HTACCESS --> ROUTER
    ROUTER --> SANCTUM
    SANCTUM --> RBAC
    RBAC --> CTRL
    CTRL --> SERVICES
    SERVICES --> MYSQL
    SERVICES --> STORAGE_PUB
    SERVICES --> STORAGE_PRIV
```

---

## 3. Technology Stack Justification & Compatibility

| Component | Selected Technology | Version | Justification & Shared-Hosting Fit |
| :--- | :--- | :--- | :--- |
| **Backend Framework** | Laravel REST API | 11.x LTS | Full Eloquent ORM, Sanctum token handling, migration/seeder ecosystem, runs on PHP 8.2/8.3. |
| **PHP Runtime** | PHP-FPM (CLI / Web) | 8.2 / 8.3 | Natively active on local XAMPP and Hostinger Mumbai cluster (`in-mum-web1948`). |
| **Relational Database** | MySQL InnoDB | 8.0 / MariaDB 10.11 | Full foreign-key constraints, transactions, spatial indexing, utf8mb4 encoding for Devanagari script. |
| **Authentication** | Laravel Sanctum | Latest | Stateless Bearer Tokens for both web and mobile; works without Redis or sessions. |
| **Frontend Framework** | React + TypeScript | 19.x + Vite 6.x | Type-safe state management, zero runtime overhead on server, compiles into static `dist/`. |
| **Styling System** | Tailwind CSS v3/v4 | Latest | Utility-first CSS, mobile-first responsiveness, compiled at build time. |
| **Icons & Media** | Lucide React | Latest | Lightweight SVG icons representing Indian trades and professions. |
| **Queues / Scheduled Jobs** | Database Driver + Cron | Built-in | Hostinger-compatible cron job executes `php artisan schedule:run` every minute. |

---

## 4. Subsystem Specifications

### 4.1 Authentication & OTP Pipeline
* **No Plain-Text Storage**: OTP codes are generated securely, salted, and hashed using `bcrypt` or `sha256` with expiration timestamps (default: 5 minutes) and max 3 attempts.
* **Dual-Mode OTP Adapter**:
  * `Local/Dev Mode`: Controlled test numbers (`+919876543210`) verify with deterministic OTP (`123456`) or logged to `storage/logs/laravel.log`.
  * `Production Mode`: Fast2SMS / Msg91 / Twilio SMS gateway provider interface.
* **Token Issuance**: Workers and customers receive Sanctum Personal Access Tokens on OTP verification with abilities matching their verified roles (`['role:worker']`, `['role:customer']`, `['role:admin']`).

### 4.2 Maharashtra Location Hierarchy
Geographic queries strictly prevent manual spelling corruptions through normalized tables:
```
State (Maharashtra)
  └── Districts (36 Districts: Pune, Mumbai, Nagpur, Jalgaon, Nashik, Chhatrapati Sambhaji Nagar, etc.)
       └── Talukas (358+ Talukas: Haveli, Baramati, Junnar, Jalgaon, Bhusawal, etc.)
            └── Villages / Towns / PIN Codes
```

### 4.3 Worker Search & Ranking Engine
Search evaluates workers across a composite score:
$$\text{Score} = (W_s \times \text{SkillMatch}) + (W_l \times \text{GeoProximity}) + (W_a \times \text{Availability}) + (W_v \times \text{Verified}) + (W_r \times \text{AvgRating})$$
* Direct category/subcategory matches.
* Exact taluka/district match or within configurable radius.
* Unverified workers are never marked as verified.
* Pagination strictly uses limit/offset (`per_page=15`) with database indexes on `(district_id, taluka_id, main_category_id, is_available)`.

### 4.4 Booking State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending: Customer Submits Request
    Pending --> Accepted: Worker Accepts
    Pending --> Rejected: Worker Rejects
    Pending --> Cancelled: Customer Cancels (before accept)
    Accepted --> InProgress: Work Date Reached / Started
    Accepted --> Cancelled: Mutual Cancellation
    InProgress --> Completed: Customer / Worker Marks Done
    InProgress --> Disputed: Complaint Raised
    Disputed --> Completed: Admin Resolves Dispute
    Completed --> [*]: Customer Leaves Review
    Rejected --> [*]
    Cancelled --> [*]
```

### 4.5 Group Hiring System for Contractors
* Handles bulk requirements: e.g., "15 labourers, 5 masons, 2 electricians for 7 days in Pune".
* Supports sub-requirements with target count and max wages.
* Workers apply individually; contractors review credentials and select up to the requested quota.
* Database transactions with optimistic locking prevent hiring more workers than the stated capacity.

### 4.6 File & KYC Storage Security
* **Public Work Portfolio**: Uploaded under `storage/app/public/portfolio/` and served via symlink (`/storage/portfolio/...`).
* **Private KYC & Documents (Aadhaar / Trade Certificates)**:
  * Stored strictly in non-public storage (`storage/app/private/worker_documents/`).
  * Accessible **only** through authenticated, role-authorized controller streams (`GET /api/v1/admin/workers/{id}/documents/{doc_id}`) with watermarking.
  * Web server block prevents direct HTTP URL access.

---

## 5. Mobile & Android API Readiness

The REST API at `/api/v1/` is decoupled from HTML rendering. It outputs standardized JSON responses:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "meta": { "timestamp": "2026-11-14T11:00:00Z", "version": "v1" }
}
```
A future React Native or Flutter mobile application communicates with these exact endpoints without changing any backend logic.


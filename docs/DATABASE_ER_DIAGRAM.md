# MahaKamgar (महाकामगार) - Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o| WORKER_PROFILES : "has"
    USERS ||--o{ HIRING_REQUESTS : "posts as customer/contractor"
    USERS ||--o{ BOOKINGS : "books as customer"
    USERS ||--o{ BOOKING_APPLICATIONS : "applies as worker"
    USERS ||--o{ REVIEWS : "writes/receives"
    USERS ||--o{ COMPLAINTS : "files/subject"
    USERS ||--o{ ADMIN_AUDIT_LOGS : "performs"
    USERS ||--o{ OTP_VERIFICATIONS : "authenticates via"

    DISTRICTS ||--o{ TALUKAS : "contains"
    TALUKAS ||--o{ PIN_CODES : "contains"
    DISTRICTS ||--o{ WORKER_PROFILES : "resides in"
    TALUKAS ||--o{ WORKER_PROFILES : "resides in"
    DISTRICTS ||--o{ HIRING_REQUESTS : "location of job"
    TALUKAS ||--o{ HIRING_REQUESTS : "location of job"

    CATEGORIES ||--o{ SUBCATEGORIES : "has"
    CATEGORIES ||--o{ SKILLS : "groups"
    CATEGORIES ||--o{ WORKER_PROFILES : "primary category"
    CATEGORIES ||--o{ HIRING_REQUESTS : "target category"

    WORKER_PROFILES ||--o{ WORKER_SKILLS : "possesses"
    SKILLS ||--o{ WORKER_SKILLS : "mapped to"
    WORKER_PROFILES ||--o{ WORKER_PORTFOLIO : "showcases"
    WORKER_PROFILES ||--o{ WORKER_DOCUMENTS : "submits verification"
    WORKER_PROFILES ||--o{ BOOKINGS : "assigned to"

    HIRING_REQUESTS ||--o{ BOOKING_APPLICATIONS : "receives"
    HIRING_REQUESTS ||--o{ BOOKINGS : "generates"
    BOOKINGS ||--o{ BOOKING_STATUS_HISTORY : "tracks transitions"
    BOOKINGS ||--o| REVIEWS : "rated by customer"
    BOOKINGS ||--o{ COMPLAINTS : "dispute on"

    USERS {
        bigint id PK
        string mobile UK
        string email UK
        string password
        string full_name
        string role "worker | customer | contractor | admin"
        string customer_type "individual | contractor | business"
        string company_name
        string status "active | suspended | pending_review"
        string preferred_language "mr | hi | en"
        timestamp mobile_verified_at
        timestamp created_at
    }

    DISTRICTS {
        bigint id PK
        string name_en
        string name_mr
        string division "Konkan | Pune | Nashik | Chhatrapati Sambhajinagar | Amravati | Nagpur"
        boolean is_active
    }

    TALUKAS {
        bigint id PK
        bigint district_id FK
        string name_en
        string name_mr
        boolean is_active
    }

    CATEGORIES {
        bigint id PK
        string name_en
        string name_mr
        string slug UK
        string icon
        integer display_order
        boolean is_active
    }

    WORKER_PROFILES {
        bigint id PK
        bigint user_id FK, UK
        bigint primary_category_id FK
        bigint district_id FK
        bigint taluka_id FK
        string village_or_area
        string pin_code
        decimal daily_rate
        decimal hourly_rate
        decimal monthly_rate
        string wage_type_preferred
        integer experience_years
        string availability_status "available | busy | inactive"
        string verification_status "unverified | pending | verified | rejected"
        decimal average_rating
        integer total_reviews
        integer completed_jobs
        text bio_en
        text bio_mr
    }

    HIRING_REQUESTS {
        bigint id PK
        bigint customer_id FK
        string request_type "direct_hire | open_requirement | group_hire"
        bigint category_id FK
        bigint district_id FK
        bigint taluka_id FK
        string specific_address
        string pin_code
        integer workers_needed
        date start_date
        date end_date
        string wage_offer_type
        decimal wage_offer_amount
        string status "open | assigned | in_progress | completed | cancelled"
    }

    BOOKINGS {
        bigint id PK
        string booking_number UK
        bigint hiring_request_id FK
        bigint customer_id FK
        bigint worker_id FK
        string status "pending | accepted | in_progress | completed | cancelled | disputed"
        date start_date
        date end_date
        decimal agreed_rate
        string agreed_rate_unit
        timestamp completed_at
    }

    REVIEWS {
        bigint id PK
        bigint booking_id FK
        bigint customer_id FK
        bigint worker_id FK
        tinyint rating "1 to 5"
        text review_text
        boolean is_moderated
    }

    COMPLAINTS {
        bigint id PK
        bigint booking_id FK
        bigint reporter_id FK
        bigint accused_id FK
        string reason
        text details
        string status "open | under_investigation | resolved | dismissed"
    }
```


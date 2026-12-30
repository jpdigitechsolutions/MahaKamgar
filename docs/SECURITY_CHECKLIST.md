# MahaKamgar - Security & Compliance Checklist

## 1. Authentication & OTP Verification
- [x] **Rate Limiting on OTP Requests**: Max 3 requests per 10 minutes per mobile number/IP.
- [x] **OTP Expiry**: OTPs expire automatically within 5 minutes.
- [x] **Bcrypt / Argon2 Hashing**: Verification codes stored hashed or cryptographically matched; never stored as plain text in long-term logs.
- [x] **One-Time Usage**: Once an OTP is verified, `is_verified` is set to 1 and the token cannot be reused.
- [x] **Sanctum Token Invalidation**: Tokens are revoked immediately upon user logout or password change.

## 2. Authorization & Role-Based Access Control (RBAC)
- [x] **Middleware Protected Routes**:
  - `auth:sanctum` enforced on all private worker, customer, contractor, and admin endpoints.
  - `role:admin` middleware protects all `/api/v1/admin/*` routes.
- [x] **Resource Ownership Validation**: Workers can only edit their own portfolio, skills, and availability; customers can only review their completed bookings.
- [x] **Zero Admin Exposure**: Admin endpoints and controls are completely isolated from worker and customer views.

## 3. KYC Document & Data Security
- [x] **Restricted Access to Identity Documents**: Aadhaar/PAN/Voter ID uploads are stored in a private storage disk (`storage/app/private/documents`), accessible ONLY by authenticated administrators with audit logging.
- [x] **MIME Type & File Validation**: Uploads restricted to `jpg, jpeg, png, pdf` with max file size 5MB. Executable extensions (`.php`, `.exe`, `.sh`) are strictly prohibited.
- [x] **Aadhaar Masking**: Instructions and UI emphasize masking the first 8 digits of Aadhaar numbers for privacy compliance.

## 4. Input Sanitization & SQL Injection Protection
- [x] **Eloquent ORM & Parameterized Queries**: All database queries use Eloquent ORM or parameterized PDO statements, preventing SQL injection.
- [x] **Strict Form Request Validation**: All user inputs validated against regex, integer limits, and enumeration values.
- [x] **XSS Sanitization**: React automatically escapes rendered strings; backend sanitizes HTML input.

## 5. Dispute Resolution & Anti-Fraud
- [x] **Anti-Spam Controls**: Direct hiring requests limited to active, verified accounts with cooldown between multiple parallel requests.
- [x] **Transparent Audit Logging**: All admin actions (approvals, suspensions, category edits) logged with timestamp, user ID, IP address, and changed payload.


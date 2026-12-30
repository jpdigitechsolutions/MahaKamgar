# KamgarHub (कामगारहब)
### Maharashtra Labour & Skilled Worker Hiring Platform (by JP DigiTech Solutions)

[![Platform](https://img.shields.io/badge/Platform-Maharashtra_Labour_Marketplace-blue.svg)](#)
[![Backend](https://img.shields.io/badge/Backend-Laravel_11_LTS_PHP_8.2+-red.svg)](#)
[![Frontend](https://img.shields.io/badge/Frontend-React_19_Vite_TypeScript_Tailwind-61dafb.svg)](#)
[![Database](https://img.shields.io/badge/Database-MySQL_8_InnoDB-orange.svg)](#)
[![Deployment](https://img.shields.io/badge/Deployment-Hostinger_Shared_VPS_Ready-purple.svg)](#)

---

## 📌 1. Project Vision

**KamgarHub** is a private, production-ready, local employment marketplace operated by **JP DigiTech Solutions**, connecting unorganized labourers, skilled artisans, and technical workforce across all **36 districts of Maharashtra** with customers, builders, agricultural owners, and businesses.

### Guiding Principles:
* **100% Free at Launch**: No registration charges, no subscription locks, no lead-unlock fee, and no commission.
* **Multilingual First**: Fully localized in **Marathi (मराठी)**, **Hindi (हिंदी)**, and **English**.
* **Zero Fake Placeholders**: Genuine database queries, authenticated booking state machine, OTP verification, and real geo-filtering.
* **Separated Deployment**: Backend runs as an independent REST API on Hostinger (or VPS), and Frontend runs as a decoupled Single Page Application.

---

## 🏗️ 2. Architectural Overview

```
                      ┌───────────────────────────────────────────────┐
                      │              KamgarHub Clients                │
                      │  - React 19 + TypeScript + Tailwind (Web/PWA) │
                      │  - Android React Native (Uses identical APIs) │
                      └───────────────────────┬───────────────────────┘
                                              │ HTTPS JSON API (/api/v1/...)
                                              ▼
                      ┌───────────────────────────────────────────────┐
                      │             Laravel 11 REST API               │
                      │  - Laravel Sanctum Mobile & Token Auth        │
                      │  - Role-Based Access Control (Policies/Gates) │
                      │  - Rate Limiting & OTP Hash Verification       │
                      │  - Booking State Machine & DB Transactions    │
                      └───────────────────────┬───────────────────────┘
                                              │
                        ┌─────────────────────┴─────────────────────┐
                        ▼                                           ▼
          ┌───────────────────────────┐               ┌───────────────────────────┐
          │   MySQL 8.0 InnoDB Engine │               │   Storage & Notification  │
          │   - 36 MH Districts       │               │   - Private Documents     │
          │   - 358+ MH Talukas       │               │   - Public Work Portfolio │
          │   - Spatial & Geo Indexes │               │   - SMS & In-App Alerts   │
          └───────────────────────────┘               └───────────────────────────┘
```

---

## 👥 3. User Roles & Capabilities

| Role | Description | Core Capabilities |
| :--- | :--- | :--- |
| **Worker (कामगार)** | Skilled & unskilled labourers | Multi-step OTP registration, skill picker, wage rates (daily/monthly/contract), MH district/taluka selection, portfolio upload, booking accept/reject. |
| **Customer (ग्राहक)** | Individual homeowners & clients | Fast search by district/taluka/skill/wage, view worker profiles, single hire request, booking progress tracking, rating & review. |
| **Contractor / Business (कंत्राटदार)** | Commercial builders, factories, farms | Bulk workforce requests, group hiring module, review applicants, selective hiring up to required capacity. |
| **Administrator (प्रशासक)** | Governance & verification staff | Verification approval/rejection with reason, audit logs, category CRUD, MH geography manager, dispute & complaint resolution. |

---

## 📁 4. Project Directory Layout

```
d:\Projects\MahaKamgar\
├── backend/                       # Laravel REST API application
│   ├── app/                       # Controllers, Models, Policies, Services
│   ├── bootstrap/                 # Application bootstrap & route configuration
│   ├── config/                    # Sanctum, database, cors, services config
│   ├── database/
│   │   ├── migrations/            # 22+ Normalized relational tables
│   │   └── seeders/               # Maharashtra 36 districts, talukas & skills
│   ├── routes/
│   │   ├── api.php                # /api/v1/... endpoints
│   │   └── console.php
│   └── tests/                     # Feature & Unit automated test suites
├── frontend/                      # React + Vite + TypeScript + Tailwind SPA
│   ├── public/                    # Manifest, icons, .htaccess SPA rules
│   └── src/
│       ├── api/                   # Axios client & typed endpoints
│       ├── components/            # UI components (cards, badges, modals, tables)
│       ├── context/               # AuthContext, LanguageContext
│       ├── locales/               # mr.json, hi.json, en.json translations
│       ├── pages/                 # Home, Search, WorkerProfile, Hire, Admin, Dashboards
│       └── types/                 # Zod schemas & TypeScript definitions
└── docs/                          # Architecture, schema, ER diagram, deployment guides
```

---

## 🚀 5. Quick Development Setup

### Backend (Laravel)
```powershell
cd d:\Projects\MahaKamgar\backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
```

### Frontend (React + Vite)
```powershell
cd d:\Projects\MahaKamgar\frontend
npm install
npm run dev
```

---

## 📜 6. Project Documentation Index

* 📘 [Architecture Blueprint](docs/PROJECT_ARCHITECTURE.md)
* 🗄️ [Database Schema & Data Dictionary](docs/DATABASE_SCHEMA.md)
* 🗺️ [Entity Relationship (ER) Diagram](docs/DATABASE_ER_DIAGRAM.md)
* 🔌 [API v1 Documentation](docs/API_DOCUMENTATION.md)
* 🌐 [Hostinger Production Deployment Guide](docs/HOSTINGER_DEPLOYMENT.md)
* ⚙️ [Environment Setup Guide](docs/ENVIRONMENT_SETUP.md)
* 🛡️ [Security & Compliance Checklist](docs/SECURITY_CHECKLIST.md)
* 🧪 [Testing & QA Report](docs/TESTING_REPORT.md)
* 🛣️ [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)

---
Developed for **KamgarHub (JP DigiTech Solutions)** — Connecting Maharashtra's Local Workforce.


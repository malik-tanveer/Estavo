# ESTAVO — Complete Real Estate & Property Management Ecosystem

**Tagline:** Manage Properties. Simplify Living.  
**Product Company:** SOFOTONIC  
**Category:** Real Estate Marketplace + Property Management SaaS  

ESTAVO is an all-in-one real estate platform where users can discover, buy, sell, rent, manage, and maintain properties under one centralized environment.

---

## 🚀 Key Modules Built

### 1. Real Estate Marketplace (Public)
- **Homepage (`/`)**: Hero section, real estate search bar (Buy / Rent / Commercial tabs), featured Pakistani properties, property categories, 4-role switcher showcase, interactive landlord rent yield calculator, customer testimonials, and CTA.
- **Buy Page (`/buy`)**: Residential and commercial properties for sale in Pakistan (houses, flats, penthouses, plots) with dynamic filters and sorting.
- **Rent Page (`/rent`)**: Rental flats, apartments, and houses with verified lease agreements.
- **Commercial (`/commercial`)**: Retail shops, corporate offices, commercial plazas, and industrial warehouses.
- **Sell Property (`/sell`)**: Self-service property listing creation wizard with pricing, amenities, and specs.
- **Verified Agents (`/agents`)**: Accredited agent directory with direct call, email, and listings portfolio.
- **Property Details (`/property/:id`)**: High-res image gallery, full specifications, amenities list, agent contact card, and inquiry/viewing scheduler.

### 2. Property Management SaaS (`/app/*`)
- **Role Switcher Dropdown**: Toggle on the fly between **Owner / Landlord**, **Property Manager**, **Real Estate Agent**, **Tenant**, **Maintenance Staff**, and **Super Admin**.
- **Portfolio & Buildings (`/app/properties`)**: Organize apartment towers, residential buildings, and commercial plazas.
- **Units Management (`/app/properties/:id`)**: Floor-by-floor breakdown of units (e.g. A-101, A-102, A-103, A-104), type, monthly rent, occupied/vacant status, and assigned tenant.
- **Tenant Directory (`/app/tenants`)**: Register tenants with CNIC, emergency contact, move-in date, security deposit, and unit assignment. Includes 1-click move out / vacate logic.
- **Rent Accounting & Invoicing (`/app/finance`)**:
  - Auto-generate monthly rent invoices for all occupied units for any billing period (e.g. "November 2026").
  - Record full or partial payments (Cash confirmation, Bank transfer, Cheque).
  - **1-Click Official Printable / PDF Rent Receipts** with ESTAVO and SOFOTONIC branding.
  - Property expense tracking (K-Electric, Water Tanker, Janitorial, Security, Lift AMC).
- **Maintenance Work Orders (`/app/maintenance`)**:
  - Full lifecycle: `New` → `Under Review` → `Assigned to Staff` → `In Progress` → `Completed`.
  - Assign field staff, log material expenses, and track priority.
- **Reports & Analytics (`/app/reports`)**:
  - Recharts visual charts: Monthly Collections vs Expenses.
  - Property-wise net operating income (NOI) and occupancy distribution.
- **Super Admin (`/app/admin`)**:
  - Platform metrics, user moderation (activate/suspend accounts), and listing approval.

---

## 🔑 Demo Accounts (Pre-Seeded)

All demo accounts use password: `password123` (Admin: `admin123`).  
You can also use the **1-Click Quick Demo Login buttons** on the `/login` page!

| Role | Email | Password | Scope |
|---|---|---|---|
| **Owner / Landlord** | `owner@estavo.com` | `password123` | Full portfolio, rent collection, net profit |
| **Property Manager** | `manager@estavo.com` | `password123` | Assigned buildings, collections, inspections |
| **Real Estate Agent** | `agent@estavo.com` | `password123` | Marketplace listings, buyer leads |
| **Tenant / Resident** | `tenant@estavo.com` | `password123` | Unit A-101, rent due, PDF receipt, maintenance |
| **Maintenance Staff** | `staff@estavo.com` | `password123` | Field work orders, repair statuses |
| **Super Admin** | `admin@estavo.com` | `admin123` | Platform users & listing moderation |

---

## 🛠️ How to Run Locally

### 1. Start the Backend Server (Port 5000)
```bash
npm run server
```
*Note: If local MongoDB is not running, the system automatically uses the persistent local document store (`server/data/store.json`) with zero configuration!*

### 2. Start the Frontend (Vite on Port 5173)
```bash
npm run dev
```

### 3. Re-seed Demo Data
```bash
npm run seed
```

---

## 📂 Architecture

```text
Estavo/
├── server/
│   ├── data/store.json          # Persistent document store
│   ├── middleware/auth.js       # JWT & role authorization middleware
│   ├── routes/
│   │   ├── auth.js              # Register, login, profile, role switching
│   │   ├── marketplace.js       # Listings, search, inquiries, favorites
│   │   ├── properties.js        # Buildings, units CRUD & occupancy
│   │   ├── tenants.js           # Tenant registration, move-ins, vacating
│   │   ├── finance.js           # Invoicing, cash/bank payments, receipts, expenses
│   │   ├── operations.js        # Maintenance tickets & audit logs
│   │   ├── reports.js           # Analytics & KPI aggregations
│   │   └── admin.js             # Super admin moderation
│   ├── db.js                    # Database connection with Mongoose + local fallback
│   ├── seed.js                  # Realistic Karachi & Pakistani real estate seed
│   └── index.js                 # Express app entry
├── src/
│   ├── api/client.js            # Unified API Client
│   ├── context/AuthContext.jsx  # Auth & Role Provider
│   ├── components/
│   │   ├── layout/              # PublicNavbar, PublicFooter
│   │   ├── marketplace/         # PropertySearchBar, PropertyCard
│   │   ├── calculator/          # RentYieldCalculator
│   │   ├── home/                # RoleSwitcherShowcase
│   │   └── dashboard/           # DashboardLayout & Sidebar
│   └── pages/
│       ├── public/              # HomePage, BuyPage, RentPage, CommercialPage, Sell, Details, About, Contact
│       ├── auth/                # LoginPage (with 1-click logins), SignupPage
│       └── dashboard/           # Overview, Properties, PropertyDetail, Tenants, Finance, Maintenance, Reports, Admin
└── package.json
```

© SOFOTONIC. All rights reserved.

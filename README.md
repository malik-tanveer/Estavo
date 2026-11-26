<<<<<<< HEAD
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
=======
# Estavo — Real Estate & Property Management Platform

Estavo is a modern real estate marketplace and property management SaaS platform developed by **SOFOTONIC**. It brings property discovery, listings, tenant management, rent collection, agreements, maintenance tracking, financial records, and reporting into one centralized platform.

**Tagline:** _Manage Properties. Simplify Living._

## Overview

Estavo helps users browse and list residential and commercial properties, while giving owners and property managers powerful tools to operate and monitor their portfolios.

The platform is designed for:

- Property owners and landlords
- Property managers
- Real estate agents
- Tenants and residents
- Maintenance staff
- Platform administrators

## Core Features

### Real Estate Marketplace

- Browse properties for sale or rent
- Residential property listings
- Commercial property listings
- Search and filter properties
- View detailed property information
- Browse verified real estate agents
- Submit property inquiries
- Schedule property viewings
- Submit properties for sale or rent

### Property and Unit Management

- Manage buildings and property portfolios
- Create and organize residential or commercial properties
- View properties floor by floor
- Track occupied and vacant units
- Assign tenants to units
- Monitor monthly rent
- Manage property details and documentation

### Tenant Management

- Maintain a tenant directory
- Store tenant contact and emergency information
- Record move-in dates and security deposits
- Assign tenants to property units
- Manage move-out and vacancy processes
- Track tenant information securely

### Rental and Financial Management

- Generate monthly rent invoices
- Record full or partial rent payments
- Support multiple payment methods
- Print professional rent receipts
- Track property expenses
- Manage utility and maintenance costs
- Monitor rent collection
- Calculate property-wise net operating income

### Maintenance Operations

- Create maintenance work orders
- Track ticket status
- Assign work to maintenance staff
- Record materials and expenses
- Monitor work priorities
- Review completed and pending maintenance tasks

### Reports and Analytics

- Review monthly rent collections
- Compare income and expenses
- Analyze property-wise net operating income
- View occupancy distribution
- Monitor platform and operational performance

### Administration

- Manage platform users
- Activate or suspend accounts
- Moderate property listings
- Approve or review submitted properties
- Monitor platform metrics

## User Roles

Estavo provides role-based dashboards and permissions:

| Role | Main Access |
|---|---|
| Owner / Landlord | Manage portfolios, properties, rentals, finances, and reports |
| Property Manager | Manage assigned buildings, tenants, collections, and inspections |
| Real Estate Agent | Add and promote marketplace listings and handle buyer or tenant inquiries |
| Tenant / Resident | View assigned unit, rent details, receipts, and maintenance requests |
| Maintenance Staff | View and update assigned work orders |
| Super Admin | Moderate users, listings, and platform activity |

## Demo Accounts

All seeded demo accounts use the password `password123`.

| Role | Email |
|---|---|
| Owner / Landlord | `owner@estavo.com` |
| Property Manager | `manager@estavo.com` |
| Real Estate Agent | `agent@estavo.com` |
| Tenant / Resident | `tenant@estavo.com` |
| Maintenance Staff | `staff@estavo.com` |
| Super Admin | `admin@estavo.com` |

The login page also provides one-click quick demo login buttons.

## Tech Stack

### Frontend

- React
- Vite
- JavaScript
- HTML
- CSS

### Backend

- Node.js
- Express.js
- JavaScript
- MongoDB
- JSON-based local fallback storage

## Project Structure

```text
Estavo/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── app/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── data/
    │   └── store.json
    ├── middleware/
    ├── routes/
    │   ├── admin.js
    │   ├── auth.js
    │   ├── finance.js
    │   ├── marketplace.js
    │   ├── operations.js
    │   ├── properties.js
    │   ├── reports.js
    │   └── tenants.js
    ├── db.js
    ├── index.js
    ├── seed.js
    ├── .env.example
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB, optionally

MongoDB is not mandatory for local demos. When MongoDB is unavailable, Estavo can use the persistent JSON store located at `server/data/store.json`.

### 1. Clone the Repository

```bash
git clone https://github.com/malik-tanveer/Estavo.git
cd Estavo
```

### 2. Start the Backend

```bash
cd server
npm install
cp .env.example .env
npm start
```

The backend runs on port `5000` by default.

### 3. Start the Frontend

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The frontend is available through the Vite development server, normally at:

```text
http://localhost:5173
```

## Seed Demo Data

From the `server` directory:

>>>>>>> edb0cb5667c3d63b50273902af7896869a2f71f4
```bash
npm run seed
```

<<<<<<< HEAD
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
=======
This creates realistic Pakistani real estate demo data and demo accounts.

## Environment Configuration

### Frontend

Create `client/.env` using `client/.env.example` as a template.

### Backend

Create `server/.env` using `server/.env.example` as a template.

Typical backend configuration includes:

- MongoDB connection string
- Server port
- JWT authentication secret
- Other private application settings

Never commit real credentials or secrets to GitHub.

## Security

- Keep environment files private
- Never commit database passwords or API keys
- Use strong JWT secrets in production
- Validate all input on the server
- Restrict dashboard actions according to user roles
- Protect financial and tenant data

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the frontend and backend.
5. Commit and push your changes.
6. Open a pull request.

## License

No license has currently been specified for this repository.

## Author

Created by [SOFOTONIC](https://github.com/malik-tanveer).
>>>>>>> edb0cb5667c3d63b50273902af7896869a2f71f4

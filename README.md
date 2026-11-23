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

```bash
npm run seed
```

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

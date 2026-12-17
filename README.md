# ESTAVO by SOFOTONIC

> **Real Estate Marketplace & Property Management SaaS**  
> **Tagline:** Manage Properties. Simplify Living.  
> **Live URL:** [https://estavo-25741.web.app/](https://estavo-25741.web.app/)  
> **Architected by:** Tanveer (`mtanveerdev@gmail.com`) · [Portfolio](https://tanveer-49ddc.web.app/)

---

## Overview

ESTAVO connects **public property discovery** with **role-based property & building operations** on Firebase:

- **Public Marketplace (`/properties`, `/properties/[id]`)**: Visitors can search and filter **admin-approved** residential and commercial listings for sale or rent.
- **Public Agent & Broker Directory (`/agents`, `/agent/[id]`)**: Visitors can browse **admin-approved** real estate agents and brokers, view their approved listings, and submit inquiries after signing in and completing their profile.
- **User Workspace (`/app`)**:
  - **Buyers**: Save favorite properties and track sent inquiries.
  - **Sellers**: Create property listings with Firebase Storage photos (`pending` until admin approval) and manage rejections/resubmissions.
  - **Agents & Brokers**: Apply with verification documents, receive approval, publish listings, and manage leads.
  - **Property Owners & Landlords**: Register buildings, add units (apartments, flats, shops, offices), register tenants, log rent payments & expenses, and assign Property Managers.
  - **Property Managers**: Access only buildings assigned to them by the owner or admin.
- **Private Admin Console (`/dashboard`)**: Strictly restricted to authorized admins (`admins/{uid}` allowlist or Firebase `admin: true` custom claim) to moderate users, properties, agent/broker applications, buildings, support messages, and `adminLogs`.

---

## Routes

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Real estate homepage, location search, featured/recent approved listings, verified agents |
| `/properties` | Public | Marketplace with location, price, category, and type filters |
| `/properties/[id]` | Public | Property details, gallery, amenities, favorites, and inquiry form |
| `/agents` | Public | Approved agent & broker directory |
| `/agent/[id]` | Public | Individual agent profile & approved listings |
| `/about` | Public | About ESTAVO, mission, vision, offerings, and creator info |
| `/contact` | Public | Contact & Support form saved to Firestore `contactMessages` |
| `/help` | Public | ESTAVO Help Center |
| `/login`, `/signup` | Standalone | Clean auth pages (no navbar/footer) with Email/Password, Google Sign-In, Password Reset |
| `/app/profile` | Protected | Required profile completion (photo, phone, account type, city, country) |
| `/app` | Protected | Role-based user workspace (requires completed profile) |
| `/dashboard` | Admin Only | Private moderation & administration console |

---

## Firebase Setup & Admin Authorization

1. **Deploy Firestore & Storage Rules**:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
   The project includes [`firestore.rules`](file:///d:/Estavo/firestore.rules), [`firestore.indexes.json`](file:///d:/Estavo/firestore.indexes.json), and [`storage.rules`](file:///d:/Estavo/storage.rules).

2. **Grant Admin Access (Required for `/dashboard`)**:
   - Users **cannot** promote themselves to admin from the client app.
   - To authorize your admin account, either:
     1. In **Firebase Console → Firestore**, create a document in collection `admins` with **Document ID = your Firebase Auth UID** (e.g. `{ role: "admin" }`), **OR**
     2. Set a Firebase Auth custom claim `{ admin: true }` via Firebase Admin SDK.

3. **Local Development & Build**:
   ```bash
   npm install
   npm run dev
   npm run build
   ```

# Estavo

Estavo is a React + Firebase property management SaaS. The interface uses the supplied brand logo and palette (`#B8E3E9`, `#93B1B5`, `#4F7C82`, `#0B2E33`).

## Run locally

1. Create a Firebase project and register a web app.
2. In Firebase Authentication, enable Email/Password.
3. Create a Cloud Firestore database.
4. Copy `.env.example` to `.env.local` and fill in the Firebase web app values.
5. Deploy `firestore.rules` to the project's Firestore database.
6. Run `npm install`, then `npm run dev`.

The configuration screen lists these steps if Firebase credentials are missing. Firebase web config is public client configuration; Firestore security rules are what protect the data. Do not put Firebase Admin credentials in this frontend.

The config values can be supplied in `.env.local` or by replacing the `REPLACE_WITH_...` placeholders in `src/firebase.js`.

## Implemented foundation

- Email/password account creation and sign in
- Browser routes for `/login`, `/signup`, `/reset-password`, `/verify-email`, `/setup`, and `/app/*`
- Password reset email flow
- Verification email flow before workspace creation
- First organization/workspace creation
- Organization scoped property records in Firestore
- Property list, search, add, and delete
- Live workspace property updates
- Firestore rules requiring organization membership for workspace reads/writes
- Responsive dashboard using the Estavo brand assets

## Project structure

```text
Estavo/
├── public/
│   └── brand-logo.jpg
├── src/
│   ├── app/
│   │   ├── App.jsx                 # Auth state and application routing
│   │   ├── navigation.js           # Sidebar items and page descriptions
│   │   └── routes.js               # Auth and dashboard route definitions
│   ├── components/
│   │   └── Brand.jsx               # Shared Estavo logo and wordmark
│   ├── features/
│   │   ├── auth/
│   │   │   ├── AuthScreens.jsx     # Sign in, signup, verification, reset, setup
│   │   │   └── authService.js      # Firebase Authentication actions
│   │   ├── dashboard/
│   │   │   └── Dashboard.jsx        # Dashboard shell and routed dashboard views
│   │   ├── properties/
│   │   │   ├── AddPropertyModal.jsx
│   │   │   └── propertyService.js   # Organization scoped property reads/writes
│   │   └── workspace/
│   │       └── workspaceService.js  # Workspace creation and live updates
│   ├── utils/
│   │   └── authError.js
│   ├── firebase.js                 # Firebase config placeholders/client setup
│   ├── main.jsx                    # React entry point and BrowserRouter
│   └── styles.css                  # Responsive brand theme
├── firestore.indexes.json
├── firestore.rules
├── firebase.json
├── .env.example
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

The other dashboard areas are product placeholders. Rent totals, tenant information, and activity are intentionally not fabricated; they will be derived from real leases, invoices, payments, and other records as those modules are built.

## Data layout

```text
users/{uid}
organizations/{organizationId}
organizations/{organizationId}/members/{uid}
organizations/{organizationId}/properties/{propertyId}
```

Organization membership is checked by Firestore rules. Every property also stores its `organizationId` so records retain an explicit tenant scope. Deploy the included rules before using real data. A production release should add automated security-rule checks, role based permissions, invitation flows, audited administrative access, and private file storage before handling sensitive tenant documents.

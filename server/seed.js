import bcrypt from 'bcryptjs';
import { getModel } from './db.js';

export async function runSeedIfEmpty() {
  const Users = getModel('users');
  const count = await Users.countDocuments();
  if (count > 0) {
    return;
  }
  console.log(' Seeding initial ESTAVO ecosystem demo data...');
  await seedDatabase();
}

export async function seedDatabase() {
  const Users = getModel('users');
  const Organizations = getModel('organizations');
  const Properties = getModel('properties');
  const Units = getModel('units');
  const Tenants = getModel('tenants');
  const Leases = getModel('leases');
  const RentInvoices = getModel('rentInvoices');
  const Payments = getModel('payments');
  const Expenses = getModel('expenses');
  const Maintenance = getModel('maintenanceRequests');
  const Listings = getModel('listings');
  const ActivityLogs = getModel('activityLogs');
  const Notifications = getModel('notifications');

  // Clear existing
  await Users.deleteMany();
  await Organizations.deleteMany();
  await Properties.deleteMany();
  await Units.deleteMany();
  await Tenants.deleteMany();
  await Leases.deleteMany();
  await RentInvoices.deleteMany();
  await Payments.deleteMany();
  await Expenses.deleteMany();
  await Maintenance.deleteMany();
  await Listings.deleteMany();
  await ActivityLogs.deleteMany();
  await Notifications.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);
  const adminPasswordHash = await bcrypt.hash('admin123', 10);

  // 1. Create Organization
  const org = await Organizations.create({
    name: 'Al-Razi Property Holdings',
    type: 'Property Management Company',
    contactEmail: 'owner@estavo.com',
    phone: '+92 300 1234567',
    address: 'Suite 402, Business Bay, Shahrah-e-Faisal',
    city: 'Karachi',
    country: 'Pakistan',
    createdAt: new Date().toISOString(),
  });

  // 2. Create Users
  const owner = await Users.create({
    name: 'Ahmed Khan',
    email: 'owner@estavo.com',
    phone: '+92 300 1234567',
    password: passwordHash,
    purposes: ['Property Owner / Landlord', 'Property Seller'],
    roles: ['owner', 'seller'],
    currentRole: 'owner',
    organizationId: org._id,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    status: 'active',
  });

  const manager = await Users.create({
    name: 'Tariq Mehmood',
    email: 'manager@estavo.com',
    phone: '+92 321 9876543',
    password: passwordHash,
    purposes: ['Property Manager'],
    roles: ['manager'],
    currentRole: 'manager',
    organizationId: org._id,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    status: 'active',
  });

  const agent = await Users.create({
    name: 'Sara Siddiqui',
    email: 'agent@estavo.com',
    phone: '+92 333 4567890',
    password: passwordHash,
    purposes: ['Real Estate Agent'],
    roles: ['agent'],
    currentRole: 'agent',
    organizationId: org._id,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    status: 'active',
  });

  const tenantUser = await Users.create({
    name: 'Bilal Hussain',
    email: 'tenant@estavo.com',
    phone: '+92 312 3456789',
    password: passwordHash,
    purposes: ['Tenant / Resident'],
    roles: ['tenant'],
    currentRole: 'tenant',
    organizationId: org._id,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    status: 'active',
  });

  const staffUser = await Users.create({
    name: 'Rashid Maintenance',
    email: 'staff@estavo.com',
    phone: '+92 345 6789012',
    password: passwordHash,
    purposes: ['Vendor / Maintenance Staff'],
    roles: ['staff'],
    currentRole: 'staff',
    organizationId: org._id,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    status: 'active',
  });

  const superAdmin = await Users.create({
    name: 'Sofotonic Super Admin',
    email: 'admin@estavo.com',
    phone: '+92 300 0000000',
    password: adminPasswordHash,
    purposes: ['Property Owner / Landlord', 'Property Manager'],
    roles: ['superadmin', 'owner', 'manager'],
    currentRole: 'superadmin',
    organizationId: org._id,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    status: 'active',
  });

  // 3. Create Properties
  const prop1 = await Properties.create({
    name: 'Al-Razi Heights',
    referenceId: 'PROP-101',
    category: 'Apartment Building',
    propertyType: 'Apartment Building',
    address: 'Block 13-D, Main Rashid Minhas Road',
    city: 'Karachi',
    area: 'Gulshan-e-Iqbal',
    floors: 6,
    totalUnits: 12,
    description: 'Modern residential apartment tower with dedicated parking, backup generator, and 24/7 security surveillance.',
    images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'],
    assignedManagerId: manager._id,
    ownership: 'Sole Ownership',
    status: 'Active',
    organizationId: org._id,
    createdBy: owner._id,
  });

  const prop2 = await Properties.create({
    name: 'Clifton Executive Residency',
    referenceId: 'PROP-102',
    category: 'Apartment Building',
    propertyType: 'Apartment Building',
    address: 'Plot 42, Block 4, Clifton',
    city: 'Karachi',
    area: 'Clifton',
    floors: 4,
    totalUnits: 8,
    description: 'High-end apartments overlooking the sea coast with modern fixtures, elevators, and RO water filtration.',
    images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'],
    assignedManagerId: manager._id,
    ownership: 'Joint Ownership',
    status: 'Active',
    organizationId: org._id,
    createdBy: owner._id,
  });

  const prop3 = await Properties.create({
    name: 'Tariq Road Commercial Plaza',
    referenceId: 'PROP-103',
    category: 'Commercial',
    propertyType: 'Commercial Building',
    address: 'Main Tariq Road near Liberty Chowk',
    city: 'Karachi',
    area: 'P.E.C.H.S',
    floors: 3,
    totalUnits: 6,
    description: 'Prime commercial plaza with road-facing retail shops on the ground floor and corporate executive offices on upper floors.',
    images: ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80'],
    assignedManagerId: manager._id,
    ownership: 'Sole Ownership',
    status: 'Active',
    organizationId: org._id,
    createdBy: owner._id,
  });

  // 4. Create Units for Al-Razi Heights
  const unitA101 = await Units.create({
    propertyId: prop1._id,
    organizationId: org._id,
    unitNumber: 'A-101',
    type: '2 Bedroom',
    floor: 1,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1150,
    monthlyRent: 35000,
    securityDeposit: 70000,
    status: 'Occupied',
    currentTenantId: tenantUser._id,
  });

  const unitA102 = await Units.create({
    propertyId: prop1._id,
    organizationId: org._id,
    unitNumber: 'A-102',
    type: '3 Bedroom',
    floor: 1,
    bedrooms: 3,
    bathrooms: 3,
    areaSqFt: 1550,
    monthlyRent: 50000,
    securityDeposit: 100000,
    status: 'Occupied',
  });

  const unitA103 = await Units.create({
    propertyId: prop1._id,
    organizationId: org._id,
    unitNumber: 'A-103',
    type: '2 Bedroom',
    floor: 1,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1100,
    monthlyRent: 32000,
    securityDeposit: 64000,
    status: 'Vacant',
  });

  const unitA104 = await Units.create({
    propertyId: prop1._id,
    organizationId: org._id,
    unitNumber: 'A-104',
    type: 'Shop',
    floor: 0,
    bedrooms: 0,
    bathrooms: 1,
    areaSqFt: 450,
    monthlyRent: 45000,
    securityDeposit: 150000,
    status: 'Occupied',
  });

  // Units for Clifton Residency
  await Units.create({
    propertyId: prop2._id,
    organizationId: org._id,
    unitNumber: 'C-201',
    type: '3 Bedroom Luxury',
    floor: 2,
    bedrooms: 3,
    bathrooms: 4,
    areaSqFt: 2200,
    monthlyRent: 95000,
    securityDeposit: 190000,
    status: 'Occupied',
  });

  await Units.create({
    propertyId: prop2._id,
    organizationId: org._id,
    unitNumber: 'C-202',
    type: '2 Bedroom Luxury',
    floor: 2,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1400,
    monthlyRent: 65000,
    securityDeposit: 130000,
    status: 'Vacant',
  });

  // 5. Create Tenants
  const tenant1 = await Tenants.create({
    name: 'Bilal Hussain',
    email: 'tenant@estavo.com',
    phone: '+92 312 3456789',
    cnic: '42101-1234567-1',
    emergencyContactName: 'Muhammad Hussain (Father)',
    emergencyContactPhone: '+92 300 9988776',
    assignedPropertyId: prop1._id,
    assignedUnitId: unitA101._id,
    moveInDate: '2026-01-15',
    securityDeposit: 70000,
    leaseStartDate: '2026-01-15',
    leaseEndDate: '2027-01-14',
    status: 'Active',
    organizationId: org._id,
  });

  const tenant2 = await Tenants.create({
    name: 'Dr. Kamran Farooq',
    email: 'kamran.doc@gmail.com',
    phone: '+92 333 7788990',
    cnic: '42201-9876543-3',
    emergencyContactName: 'Ayesha Kamran (Wife)',
    emergencyContactPhone: '+92 334 1122334',
    assignedPropertyId: prop1._id,
    assignedUnitId: unitA102._id,
    moveInDate: '2026-03-01',
    securityDeposit: 100000,
    leaseStartDate: '2026-03-01',
    leaseEndDate: '2027-02-28',
    status: 'Active',
    organizationId: org._id,
  });

  const tenant3 = await Tenants.create({
    name: 'M/s Apex Technologies (CEO Zafar)',
    email: 'accounts@apextech.pk',
    phone: '+92 301 5566778',
    cnic: '42101-5544332-1',
    emergencyContactName: 'Zafar Iqbal',
    emergencyContactPhone: '+92 301 5566778',
    assignedPropertyId: prop1._id,
    assignedUnitId: unitA104._id,
    moveInDate: '2025-11-01',
    securityDeposit: 150000,
    leaseStartDate: '2025-11-01',
    leaseEndDate: '2026-10-31',
    status: 'Active',
    organizationId: org._id,
  });

  // 6. Invoices & Payments for November 2026
  const inv1 = await RentInvoices.create({
    invoiceNumber: 'INV-202611-A101',
    organizationId: org._id,
    propertyId: prop1._id,
    unitId: unitA101._id,
    tenantId: tenant1._id,
    billingPeriod: 'November 2026',
    rentAmount: 35000,
    additionalCharges: 1500, // Water/maintenance
    lateFees: 0,
    totalAmount: 36500,
    amountPaid: 36500,
    outstandingBalance: 0,
    dueDate: '2026-11-10',
    paymentStatus: 'Paid',
    createdAt: '2026-11-01T08:00:00Z',
  });

  await Payments.create({
    paymentReference: 'TXN-BANK-98214',
    invoiceId: inv1._id,
    organizationId: org._id,
    propertyId: prop1._id,
    unitId: unitA101._id,
    tenantId: tenant1._id,
    amount: 36500,
    paymentDate: '2026-11-06',
    paymentMethod: 'Bank Transfer',
    recordedBy: 'Ahmed Khan',
    receiptNumber: 'REC-001091',
    notes: 'Meezan Bank online transfer confirmed.',
  });

  const inv2 = await RentInvoices.create({
    invoiceNumber: 'INV-202611-A102',
    organizationId: org._id,
    propertyId: prop1._id,
    unitId: unitA102._id,
    tenantId: tenant2._id,
    billingPeriod: 'November 2026',
    rentAmount: 50000,
    additionalCharges: 2000,
    lateFees: 0,
    totalAmount: 52000,
    amountPaid: 25000,
    outstandingBalance: 27000,
    dueDate: '2026-11-10',
    paymentStatus: 'Partially Paid',
    createdAt: '2026-11-01T08:00:00Z',
  });

  await Payments.create({
    paymentReference: 'TXN-CASH-44102',
    invoiceId: inv2._id,
    organizationId: org._id,
    propertyId: prop1._id,
    unitId: unitA102._id,
    tenantId: tenant2._id,
    amount: 25000,
    paymentDate: '2026-11-09',
    paymentMethod: 'Cash',
    recordedBy: 'Tariq Mehmood',
    receiptNumber: 'REC-001092',
    notes: 'Partial payment received in cash. Balance Rs. 27,000 promised by 25th Nov.',
  });

  const inv3 = await RentInvoices.create({
    invoiceNumber: 'INV-202611-A104',
    organizationId: org._id,
    propertyId: prop1._id,
    unitId: unitA104._id,
    tenantId: tenant3._id,
    billingPeriod: 'November 2026',
    rentAmount: 45000,
    additionalCharges: 0,
    lateFees: 1500,
    totalAmount: 46500,
    amountPaid: 0,
    outstandingBalance: 46500,
    dueDate: '2026-11-05',
    paymentStatus: 'Overdue',
    createdAt: '2026-11-01T08:00:00Z',
  });

  // 7. Expenses
  await Expenses.create({
    organizationId: org._id,
    propertyId: prop1._id,
    category: 'Electricity',
    amount: 18500,
    date: '2026-11-08',
    paymentMethod: 'Online Bank',
    vendor: 'K-Electric Consumer # 0400012345',
    description: 'Common area stairs lighting & water pump electricity bill.',
    recordedBy: 'Tariq Mehmood',
  });

  await Expenses.create({
    organizationId: org._id,
    propertyId: prop1._id,
    category: 'Security',
    amount: 25000,
    date: '2026-11-05',
    paymentMethod: 'Cash',
    vendor: 'Guard Liaquat Ali',
    description: 'Monthly security guard salary for main gate.',
    recordedBy: 'Ahmed Khan',
  });

  await Expenses.create({
    organizationId: org._id,
    propertyId: prop1._id,
    category: 'Water',
    amount: 8000,
    date: '2026-11-12',
    paymentMethod: 'Cash',
    vendor: 'Karachi Water Tanker Service',
    description: '2 Bowsers of sweet water for underground tank.',
    recordedBy: 'Tariq Mehmood',
  });

  // 8. Maintenance Tickets
  await Maintenance.create({
    organizationId: org._id,
    propertyId: prop1._id,
    unitId: unitA101._id,
    tenantId: tenant1._id,
    category: 'Plumbing',
    title: 'Water leakage in master washroom flush valve',
    description: 'Water continuously dripping from pipe joint behind the commode. Need urgent seal repair.',
    priority: 'High',
    status: 'In Progress',
    assignedStaffId: staffUser._id,
    estimatedCost: 2500,
    actualCost: 0,
    requesterName: 'Bilal Hussain',
    submittedDate: '2026-11-16',
    images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80'],
  });

  await Maintenance.create({
    organizationId: org._id,
    propertyId: prop1._id,
    unitId: unitA102._id,
    tenantId: tenant2._id,
    category: 'Electricity',
    title: 'AC circuit breaker keeps tripping in lounge',
    description: 'Whenever 1.5 ton inverter is turned on, the 20A breaker trips after 10 minutes.',
    priority: 'Medium',
    status: 'Under Review',
    assignedStaffId: null,
    estimatedCost: 3500,
    actualCost: 0,
    requesterName: 'Dr. Kamran Farooq',
    submittedDate: '2026-11-18',
  });

  // 9. Marketplace Listings
  await Listings.create({
    title: '3 Bedroom Luxury Sea-Facing Penthouse in Clifton Block 4',
    category: 'Residential',
    propertyType: 'Penthouse',
    purpose: 'For Sale',
    price: 48500000,
    currency: 'PKR',
    size: 3200,
    sizeUnit: 'Sq. Ft',
    bedrooms: 3,
    bathrooms: 4,
    floors: 1,
    furnishing: 'Furnished',
    amenities: ['Elevator', 'Sea View', 'Covered Parking', '24/7 Security', 'Gym', 'Balcony'],
    address: 'Block 4, Marine Promenade, Clifton',
    city: 'Karachi',
    area: 'Clifton',
    description: 'Breathtaking penthouse offering panoramic Arabian Sea vistas, designer Italian kitchen, and spacious terrace.',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    ],
    status: 'Published',
    featured: true,
    ownerOrAgentId: agent._id,
    organizationId: org._id,
  });

  await Listings.create({
    title: 'Brand New 2 Bed Apartment in Al-Razi Heights, Gulshan',
    category: 'Residential',
    propertyType: 'Apartment',
    purpose: 'For Rent',
    price: 35000,
    currency: 'PKR',
    size: 1150,
    sizeUnit: 'Sq. Ft',
    bedrooms: 2,
    bathrooms: 2,
    floors: 1,
    furnishing: 'Unfurnished',
    amenities: ['Backup Generator', 'Elevator', 'CCTV Security', 'Dedicated Parking'],
    address: 'Block 13-D, Main Rashid Minhas Road',
    city: 'Karachi',
    area: 'Gulshan-e-Iqbal',
    description: 'Corner west-open apartment with abundant natural daylight, ventilated bedrooms, and reserved car parking space.',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    ],
    status: 'Published',
    featured: true,
    ownerOrAgentId: owner._id,
    organizationId: org._id,
  });

  await Listings.create({
    title: 'Prime Road-Facing Retail Commercial Shop on Tariq Road',
    category: 'Commercial',
    propertyType: 'Shop',
    purpose: 'For Rent',
    price: 65000,
    currency: 'PKR',
    size: 450,
    sizeUnit: 'Sq. Ft',
    bedrooms: 0,
    bathrooms: 1,
    floors: 1,
    furnishing: 'Unfurnished',
    amenities: ['Commercial Electricity', 'Tile Flooring', 'Glass Frontage', 'Main Road Access'],
    address: 'Main Tariq Road near Liberty Chowk',
    city: 'Karachi',
    area: 'P.E.C.H.S',
    description: 'High footfall retail shop ideal for clothing boutique, electronics, cosmetics, or pharmacy franchise.',
    images: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    ],
    status: 'Published',
    featured: true,
    ownerOrAgentId: owner._id,
    organizationId: org._id,
  });

  await Listings.create({
    title: '500 Sq. Yards Prime Residential Plot in DHA Phase 8',
    category: 'Land',
    propertyType: 'Plot',
    purpose: 'For Sale',
    price: 82000000,
    currency: 'PKR',
    size: 500,
    sizeUnit: 'Sq. Yards',
    bedrooms: 0,
    bathrooms: 0,
    floors: 0,
    furnishing: 'Unfurnished',
    amenities: ['Underground Utilities', 'Wide Carpeted Road', 'Gated Community'],
    address: 'Sector E, DHA Phase 8',
    city: 'Karachi',
    area: 'DHA Phase 8',
    description: 'Direct owner plot with all dues cleared. Ready for immediate construction of your dream mansion.',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    ],
    status: 'Published',
    featured: false,
    ownerOrAgentId: agent._id,
    organizationId: org._id,
  });

  // 10. Audit Activity Logs
  await ActivityLogs.create({
    organizationId: org._id,
    userId: owner._id,
    userName: 'Ahmed Khan',
    action: 'Workspace Initialized',
    targetType: 'Organization',
    targetId: org._id,
    description: 'Al-Razi Property Holdings setup with 3 buildings and 26 units.',
    timestamp: new Date().toISOString(),
  });

  console.log(' ESTAVO Demo Ecosystem successfully seeded with Pakistani real estate data!');
}

// Allow CLI execution: `node server/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  import('dotenv').then((dotenv) => {
    dotenv.config();
    import('./db.js').then(async ({ initDatabase }) => {
      await initDatabase();
      await seedDatabase();
      process.exit(0);
    });
  });
}

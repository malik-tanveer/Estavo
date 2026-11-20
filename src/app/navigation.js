import {
  ArrowDownToLine,
  Building2,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
  Wrench,
} from 'lucide-react';

export const sections = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'properties', label: 'Properties', icon: Building2 },
  { id: 'tenants', label: 'Tenants', icon: Users },
  { id: 'payments', label: 'Rent & payments', icon: ArrowDownToLine },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const pageDescriptions = {
  overview: ['Your portfolio at a glance', 'Here is what is happening across your workspace.'],
  properties: ['Your properties', 'Manage buildings, homes, and the units within them.'],
  tenants: ['Your tenants', 'Tenant profiles and rental history will live here.'],
  payments: ['Rent & payments', 'Invoices, payment allocations, and outstanding balances.'],
  maintenance: ['Maintenance', 'Keep repair requests moving from report to resolution.'],
  documents: ['Documents', 'Agreements and property files, stored with access controls.'],
  settings: ['Workspace settings', 'Manage your organization profile and workspace preferences.'],
};

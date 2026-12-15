// Sample data for the demo. In a real app this would come from an API
// (e.g. Satellite, Insights, or a CMDB).
//
// Pending errata per host are NOT stored here: they're calculated from
// advisories.ts so the Hosts and Patching pages always agree.

export type HostStatus = 'Healthy' | 'Warning' | 'Critical';

export interface Host {
  hostname: string;
  ip: string;
  os: string;
  kernel: string;
  role: string;
  customer: string; // who the host is run for; filterable in the table
  status: HostStatus;
  statusReason?: string; // why it's not Healthy
  cpu: number; // percent
  cpuCores: number;
  memoryGb: number;
  memoryUsed: number; // percent
  diskUsed: number; // percent of /
  uptimeDays: number;
  lastPatched: string; // ISO date
  location: string;
  owner: string;
  subscriptionId: string; // see subscriptions.ts
}

export const hosts: Host[] = [
  {
    hostname: 'web01.lab.example.com', ip: '10.0.10.11', os: 'RHEL 10.1', kernel: '6.12.0-124.el10.x86_64',
    role: 'Web', status: 'Healthy', cpu: 23, cpuCores: 4, memoryGb: 8, memoryUsed: 41, diskUsed: 34,
    uptimeDays: 41, lastPatched: '2026-11-04',
    location: 'RDU DC1 / Rack A3', owner: 'Web Platform Team', customer: 'Orbital Retail Group', subscriptionId: 'sub-orb-rhel',
  },
  {
    hostname: 'web02.lab.example.com', ip: '10.0.10.12', os: 'RHEL 10.1', kernel: '6.12.0-124.el10.x86_64',
    role: 'Web', status: 'Healthy', cpu: 31, cpuCores: 4, memoryGb: 8, memoryUsed: 44, diskUsed: 36,
    uptimeDays: 41, lastPatched: '2026-11-04',
    location: 'RDU DC1 / Rack A3', owner: 'Web Platform Team', customer: 'Orbital Retail Group', subscriptionId: 'sub-orb-rhel',
  },
  {
    hostname: 'web03.lab.example.com', ip: '10.0.10.13', os: 'RHEL 9.6', kernel: '5.14.0-570.el9.x86_64',
    role: 'Web', status: 'Warning', statusReason: 'Sustained CPU above 75% for 2 hours',
    cpu: 78, cpuCores: 4, memoryGb: 8, memoryUsed: 72, diskUsed: 58,
    uptimeDays: 112, lastPatched: '2026-08-25',
    location: 'RDU DC1 / Rack A4', owner: 'Web Platform Team', customer: 'Orbital Retail Group', subscriptionId: 'sub-orb-rhel',
  },
  {
    hostname: 'db01.lab.example.com', ip: '10.0.20.21', os: 'RHEL 9.6', kernel: '5.14.0-570.el9.x86_64',
    role: 'Database', status: 'Healthy', cpu: 45, cpuCores: 16, memoryGb: 64, memoryUsed: 81, diskUsed: 62,
    uptimeDays: 203, lastPatched: '2026-05-26',
    location: 'RDU DC1 / Rack C1', owner: 'DBA Team', customer: 'Bluepeak Financial', subscriptionId: 'sub-bp-rhel',
  },
  {
    hostname: 'db02.lab.example.com', ip: '10.0.20.22', os: 'RHEL 9.6', kernel: '5.14.0-570.el9.x86_64',
    role: 'Database', status: 'Critical', statusReason: 'CPU at 97% and /var at 94% full',
    cpu: 97, cpuCores: 16, memoryGb: 64, memoryUsed: 93, diskUsed: 94,
    uptimeDays: 203, lastPatched: '2026-05-26',
    location: 'RDU DC1 / Rack C1', owner: 'DBA Team', customer: 'Bluepeak Financial', subscriptionId: 'sub-bp-rhel',
  },
  {
    hostname: 'idm01.lab.example.com', ip: '10.0.30.5', os: 'RHEL 9.6', kernel: '5.14.0-570.el9.x86_64',
    role: 'Identity', status: 'Healthy', cpu: 12, cpuCores: 4, memoryGb: 16, memoryUsed: 38, diskUsed: 27,
    uptimeDays: 88, lastPatched: '2026-09-18',
    location: 'RDU DC1 / Rack B2', owner: 'Identity & Access Team', customer: 'Internal IT', subscriptionId: 'sub-it-rhel',
  },
  {
    hostname: 'sat01.lab.example.com', ip: '10.0.30.10', os: 'RHEL 9.6', kernel: '5.14.0-570.el9.x86_64',
    role: 'Satellite', status: 'Warning', statusReason: 'Content sync running longer than expected',
    cpu: 66, cpuCores: 8, memoryGb: 32, memoryUsed: 77, diskUsed: 71,
    uptimeDays: 15, lastPatched: '2026-11-30',
    location: 'RDU DC1 / Rack B2', owner: 'Infrastructure Team', customer: 'Internal IT', subscriptionId: 'sub-it-sat',
  },
  {
    hostname: 'legacy01.lab.example.com', ip: '10.0.40.7', os: 'RHEL 8.10', kernel: '4.18.0-553.el8_10.x86_64',
    role: 'App', status: 'Critical', statusReason: '5 security advisories pending (1 critical); not patched in 2 years',
    cpu: 4, cpuCores: 2, memoryGb: 4, memoryUsed: 29, diskUsed: 48,
    uptimeDays: 731, lastPatched: '2024-12-12',
    location: 'RDU DC1 / Rack D7', owner: 'Legacy Apps Team', customer: 'Cedar Health Systems', subscriptionId: 'sub-cedar-rhel',
  },
  {
    hostname: 'app01.lab.example.com', ip: '10.0.40.11', os: 'RHEL 10.1', kernel: '6.12.0-124.el10.x86_64',
    role: 'App', status: 'Healthy', cpu: 38, cpuCores: 8, memoryGb: 16, memoryUsed: 55, diskUsed: 40,
    uptimeDays: 9, lastPatched: '2026-12-06',
    location: 'RDU DC1 / Rack D2', owner: 'App Platform Team', customer: 'Cedar Health Systems', subscriptionId: 'sub-cedar-rhel',
  },
  {
    hostname: 'app02.lab.example.com', ip: '10.0.40.12', os: 'RHEL 10.1', kernel: '6.12.0-124.el10.x86_64',
    role: 'App', status: 'Healthy', cpu: 29, cpuCores: 8, memoryGb: 16, memoryUsed: 51, diskUsed: 39,
    uptimeDays: 9, lastPatched: '2026-12-06',
    location: 'RDU DC1 / Rack D2', owner: 'App Platform Team', customer: 'Cedar Health Systems', subscriptionId: 'sub-cedar-rhel',
  },
];

// Distinct customer names, for the customer filter on every page.
export const allCustomers = [...new Set(hosts.map((h) => h.customer))].sort();

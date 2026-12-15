// Sample subscriptions. Contract numbers are fictional. In a real app this
// would come from the Red Hat Subscriptions service or Satellite.
//
// "Consumed" is NOT stored here: it's the number of hosts in hosts.ts whose
// subscriptionId points at the subscription, so the pages always agree.

import { daysUntil } from '../format';
import { hosts, type Host } from './hosts';

export interface Subscription {
  id: string;
  product: string;
  sku: string;
  customer: string;
  contract: string;
  supportLevel: 'Premium' | 'Standard' | 'Self-support';
  quantity: number; // entitlements purchased
  startDate: string; // ISO date
  endDate: string; // ISO date
}

export const subscriptions: Subscription[] = [
  {
    id: 'sub-bp-rhel', product: 'Red Hat Enterprise Linux Server, Premium', sku: 'RH00003',
    customer: 'Bluepeak Financial', contract: '16120044', supportLevel: 'Premium',
    quantity: 4, startDate: '2026-07-01', endDate: '2027-06-30',
  },
  {
    id: 'sub-cedar-rhel', product: 'Red Hat Enterprise Linux Server, Standard', sku: 'RH00004',
    customer: 'Cedar Health Systems', contract: '16120187', supportLevel: 'Standard',
    quantity: 2, startDate: '2026-03-01', endDate: '2027-02-28',
  },
  {
    id: 'sub-cedar-eus', product: 'Extended Update Support Add-On', sku: 'RH00030',
    customer: 'Cedar Health Systems', contract: '15988210', supportLevel: 'Standard',
    quantity: 2, startDate: '2025-11-01', endDate: '2026-10-31',
  },
  {
    id: 'sub-orb-rhel', product: 'Red Hat Enterprise Linux Server, Standard', sku: 'RH00004',
    customer: 'Orbital Retail Group', contract: '16004312', supportLevel: 'Standard',
    quantity: 5, startDate: '2026-02-01', endDate: '2027-01-31',
  },
  {
    id: 'sub-it-rhel', product: 'Red Hat Enterprise Linux Server, Standard', sku: 'RH00004',
    customer: 'Internal IT', contract: '16110950', supportLevel: 'Standard',
    quantity: 2, startDate: '2026-06-01', endDate: '2027-05-31',
  },
  {
    id: 'sub-it-sat', product: 'Red Hat Satellite Infrastructure Subscription', sku: 'MCT3718',
    customer: 'Internal IT', contract: '16110951', supportLevel: 'Premium',
    quantity: 1, startDate: '2026-06-01', endDate: '2027-05-31',
  },
];

export function hostsUsing(subscriptionId: string): Host[] {
  return hosts.filter((h) => h.subscriptionId === subscriptionId);
}

export type SubscriptionStatus = 'Active' | 'Expiring soon' | 'Expired' | 'Over capacity';

export const EXPIRY_WARNING_DAYS = 90;

// A subscription can have more than one problem (e.g. over capacity AND expiring).
export function subscriptionStatuses(sub: Subscription): SubscriptionStatus[] {
  const statuses: SubscriptionStatus[] = [];
  const days = daysUntil(sub.endDate);
  if (days < 0) statuses.push('Expired');
  else if (days <= EXPIRY_WARNING_DAYS) statuses.push('Expiring soon');
  if (hostsUsing(sub.id).length > sub.quantity) statuses.push('Over capacity');
  return statuses.length ? statuses : ['Active'];
}

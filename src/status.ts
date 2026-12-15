// Shared mappings from our data values to PatternFly label/progress styles,
// so every page colors the same thing the same way.
import { ProgressVariant, type LabelProps } from '@patternfly/react-core';
import type { HostStatus } from './data/hosts';
import type { AdvisoryType, Severity } from './data/advisories';
import type { SubscriptionStatus } from './data/subscriptions';

type LabelStatus = NonNullable<LabelProps['status']>;
type LabelColor = NonNullable<LabelProps['color']>;

export const statusStyle: Record<HostStatus, LabelStatus> = {
  Healthy: 'success',
  Warning: 'warning',
  Critical: 'danger',
};

// Progress bar color: default (blue) below 70%, orange from 70%, red from 90%.
export function usageVariant(pct: number) {
  return pct >= 90 ? ProgressVariant.danger : pct >= 70 ? ProgressVariant.warning : undefined;
}

export const advisoryTypeColor: Record<AdvisoryType, LabelColor> = {
  Security: 'red',
  'Bug fix': 'blue',
  Enhancement: 'grey',
};

export const severityColor: Record<Severity, LabelColor> = {
  Critical: 'red',
  Important: 'orangered',
  Moderate: 'yellow',
  Low: 'grey',
};

export const subscriptionStatusStyle: Record<SubscriptionStatus, LabelStatus> = {
  Active: 'success',
  'Expiring soon': 'warning',
  Expired: 'danger',
  'Over capacity': 'danger',
};

// Days since last patch: orange after 90 days, red after a year.
export const PATCH_OVERDUE_DAYS = 90;
export function patchAgeStatus(days: number): LabelStatus | undefined {
  return days > 365 ? 'danger' : days > PATCH_OVERDUE_DAYS ? 'warning' : undefined;
}

// Sample errata advisories. IDs follow Red Hat's RHSA/RHBA/RHEA format but are
// fictional. In a real app this would come from Satellite or Insights.
//
// This list is the single source of truth for pending errata: per-host counts
// (Hosts page, details panel, Patching page) are all calculated from it.

export type AdvisoryType = 'Security' | 'Bug fix' | 'Enhancement';
export type Severity = 'Critical' | 'Important' | 'Moderate' | 'Low';

export interface Advisory {
  id: string;
  synopsis: string;
  type: AdvisoryType;
  severity?: Severity; // security advisories only
  published: string; // ISO date
  affectedHosts: string[]; // full hostnames
}

// Short names keep the list below readable.
const h = (...names: string[]) => names.map((n) => `${n}.lab.example.com`);

export const advisories: Advisory[] = [
  // RHEL 8
  { id: 'RHSA-2026:0412', synopsis: 'kernel security update', type: 'Security', severity: 'Important', published: '2026-01-20', affectedHosts: h('legacy01') },
  { id: 'RHSA-2026:1187', synopsis: 'openssl security update', type: 'Security', severity: 'Critical', published: '2026-03-03', affectedHosts: h('legacy01') },
  { id: 'RHSA-2026:2290', synopsis: 'glibc security update', type: 'Security', severity: 'Important', published: '2026-04-14', affectedHosts: h('legacy01') },
  { id: 'RHSA-2026:3375', synopsis: 'sudo security update', type: 'Security', severity: 'Moderate', published: '2026-05-27', affectedHosts: h('legacy01') },
  { id: 'RHSA-2026:5021', synopsis: 'openssh security update', type: 'Security', severity: 'Important', published: '2026-08-11', affectedHosts: h('legacy01') },
  { id: 'RHBA-2026:2210', synopsis: 'systemd bug fix update', type: 'Bug fix', published: '2026-04-09', affectedHosts: h('legacy01') },
  { id: 'RHBA-2026:4410', synopsis: 'NetworkManager bug fix update', type: 'Bug fix', published: '2026-07-15', affectedHosts: h('legacy01') },
  { id: 'RHEA-2026:3001', synopsis: 'tzdata enhancement update', type: 'Enhancement', published: '2026-05-05', affectedHosts: h('legacy01') },

  // RHEL 9
  { id: 'RHSA-2026:8812', synopsis: 'kernel security update', type: 'Security', severity: 'Important', published: '2026-10-21', affectedHosts: h('web03', 'db01', 'db02') },
  { id: 'RHSA-2026:9034', synopsis: 'curl security update', type: 'Security', severity: 'Moderate', published: '2026-11-04', affectedHosts: h('web03', 'db01', 'db02', 'idm01') },
  { id: 'RHSA-2026:9120', synopsis: 'httpd security update', type: 'Security', severity: 'Important', published: '2026-11-10', affectedHosts: h('web03') },
  { id: 'RHSA-2026:9388', synopsis: 'libxml2 security update', type: 'Security', severity: 'Low', published: '2026-11-24', affectedHosts: h('web03') },
  { id: 'RHBA-2026:8890', synopsis: 'sssd bug fix update', type: 'Bug fix', published: '2026-10-28', affectedHosts: h('web03', 'db01', 'db02', 'idm01') },
  { id: 'RHBA-2026:9301', synopsis: 'Satellite bug fix update', type: 'Bug fix', published: '2026-12-01', affectedHosts: h('sat01') },
  { id: 'RHEA-2026:9150', synopsis: 'tuned enhancement update', type: 'Enhancement', published: '2026-11-12', affectedHosts: h('web03', 'db01', 'db02') },

  // RHEL 10
  { id: 'RHBA-2026:10211', synopsis: 'dnf bug fix update', type: 'Bug fix', published: '2026-11-18', affectedHosts: h('web01', 'web02') },
  { id: 'RHEA-2026:10305', synopsis: 'cockpit enhancement update', type: 'Enhancement', published: '2026-11-25', affectedHosts: h('web01', 'web02') },
];

export interface ErrataCounts {
  security: number;
  bugfix: number;
  enhancement: number;
}

// Pending errata counts for one host, calculated from the advisory list.
export function errataFor(hostname: string): ErrataCounts {
  const mine = advisories.filter((a) => a.affectedHosts.includes(hostname));
  return {
    security: mine.filter((a) => a.type === 'Security').length,
    bugfix: mine.filter((a) => a.type === 'Bug fix').length,
    enhancement: mine.filter((a) => a.type === 'Enhancement').length,
  };
}

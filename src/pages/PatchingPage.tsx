import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  Content,
  Flex,
  Gallery,
  Label,
  PageSection,
  SearchInput,
  Tab,
  TabTitleText,
  Tabs,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import { ExpandableRowContent, Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import { advisories, errataFor, type AdvisoryType, type Severity } from '../data/advisories';
import { allCustomers, hosts } from '../data/hosts';
import { CustomerFilter } from '../components/CustomerFilter';
import { SummaryCard } from '../components/SummaryCard';
import { daysSince, formatDate } from '../format';
import { PATCH_OVERDUE_DAYS, advisoryTypeColor, patchAgeStatus, severityColor } from '../status';
import { useSort } from '../useSort';

const hostByName = new Map(hosts.map((h) => [h.hostname, h]));
const severityRank: Record<Severity, number> = { Critical: 4, Important: 3, Moderate: 2, Low: 1 };

export function PatchingPage() {
  const [activeTab, setActiveTab] = useState<string | number>('advisories');
  // Customer filter is shared by both tabs.
  const [customerFilter, setCustomerFilter] = useState<string[]>([]); // empty = all customers

  // --- Summary numbers (whole fleet) ---
  const security = advisories.filter((a) => a.type === 'Security');
  const countSeverity = (s: Severity) => security.filter((a) => a.severity === s).length;
  const fullyPatched = hosts.filter((h) => {
    const e = errataFor(h.hostname);
    return e.security + e.bugfix + e.enhancement === 0;
  }).length;
  const overdue = hosts.filter((h) => daysSince(h.lastPatched) > PATCH_OVERDUE_DAYS).length;

  return (
    <>
      <PageSection>
        <Content>
          <h1>Patching</h1>
          <p>Pending errata advisories and patch compliance across the fleet.</p>
        </Content>
      </PageSection>

      <PageSection>
        <Gallery hasGutter minWidths={{ default: '200px' }}>
          <SummaryCard
            title="Security advisories"
            value={security.length}
            footer={`${countSeverity('Critical')} critical, ${countSeverity('Important')} important`}
          />
          <SummaryCard title="Bug fix advisories" value={advisories.filter((a) => a.type === 'Bug fix').length} />
          <SummaryCard
            title="Enhancement advisories"
            value={advisories.filter((a) => a.type === 'Enhancement').length}
          />
          <SummaryCard title="Hosts fully patched" value={fullyPatched} footer={`of ${hosts.length} hosts`} />
          <SummaryCard
            title="Patching overdue"
            value={overdue}
            label={overdue > 0 ? <Label status="warning" isCompact>{`> ${PATCH_OVERDUE_DAYS} days`}</Label> : undefined}
            footer="hosts not patched recently"
          />
        </Gallery>
      </PageSection>

      <PageSection>
        <Card>
          <CardBody>
            <Tabs activeKey={activeTab} onSelect={(_e, key) => setActiveTab(key)} aria-label="Patching views">
              <Tab eventKey="advisories" title={<TabTitleText>Advisories</TabTitleText>}>
                <AdvisoriesTab customerFilter={customerFilter} setCustomerFilter={setCustomerFilter} />
              </Tab>
              <Tab eventKey="hosts" title={<TabTitleText>Host compliance</TabTitleText>}>
                <HostComplianceTab customerFilter={customerFilter} setCustomerFilter={setCustomerFilter} />
              </Tab>
            </Tabs>
          </CardBody>
        </Card>
      </PageSection>
    </>
  );
}

interface TabProps {
  customerFilter: string[];
  setCustomerFilter: (c: string[]) => void;
}

// ---------------------------------------------------------------------------
// Advisories tab: one row per advisory; expand a row to see affected hosts.
// ---------------------------------------------------------------------------

type TypeFilter = 'All' | AdvisoryType;
type AdvisorySortKey = 'id' | 'severity' | 'affected' | 'published';
// Column 0 is the expand toggle.
const ADVISORY_COLUMNS: Record<AdvisorySortKey, number> = { id: 1, severity: 4, affected: 5, published: 6 };
const ADVISORY_TOTAL_COLUMNS = 7;

function AdvisoriesTab({ customerFilter, setCustomerFilter }: TabProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('All');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const { sortKey, sortParams, compare } = useSort(ADVISORY_COLUMNS, 'published', 'desc');

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const term = search.toLowerCase();
  const rows = advisories
    // Only count affected hosts belonging to the selected customers.
    .map((a) => ({
      ...a,
      affected: a.affectedHosts
        .map((name) => hostByName.get(name)!)
        .filter((h) => customerFilter.length === 0 || customerFilter.includes(h.customer)),
    }))
    .filter((a) => a.affected.length > 0)
    .filter((a) => typeFilter === 'All' || a.type === typeFilter)
    .filter((a) => [a.id, a.synopsis].some((v) => v.toLowerCase().includes(term)))
    .sort((a, b) => {
      const value = (r: typeof a) =>
        sortKey === 'severity' ? (r.severity ? severityRank[r.severity] : 0)
        : sortKey === 'affected' ? r.affected.length
        : sortKey === 'published' ? r.published
        : r.id;
      return compare(value(a), value(b));
    });

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('All');
    setCustomerFilter([]);
  };

  return (
    <>
      <Toolbar>
        <ToolbarContent>
          <ToolbarItem>
            <SearchInput
              placeholder="Search advisories"
              aria-label="Search by advisory ID or synopsis"
              value={search}
              onChange={(_e, v) => setSearch(v)}
              onClear={() => setSearch('')}
            />
          </ToolbarItem>
          <ToolbarItem>
            <CustomerFilter customers={allCustomers} selected={customerFilter} onChange={setCustomerFilter} />
          </ToolbarItem>
          <ToolbarItem>
            <ToggleGroup aria-label="Filter by advisory type">
              {(['All', 'Security', 'Bug fix', 'Enhancement'] as TypeFilter[]).map((t) => (
                <ToggleGroupItem key={t} text={t} isSelected={typeFilter === t} onChange={() => setTypeFilter(t)} />
              ))}
            </ToggleGroup>
          </ToolbarItem>
          <ToolbarItem align={{ default: 'alignEnd' }}>{rows.length} advisories</ToolbarItem>
        </ToolbarContent>
      </Toolbar>

      <Table aria-label="Advisories" variant="compact">
        <Thead>
          <Tr>
            <Th screenReaderText="Expand row" />
            <Th sort={sortParams('id')}>Advisory</Th>
            <Th>Synopsis</Th>
            <Th>Type</Th>
            <Th sort={sortParams('severity')}>Severity</Th>
            <Th sort={sortParams('affected')} modifier="nowrap">Affected hosts</Th>
            <Th sort={sortParams('published')}>Published</Th>
          </Tr>
        </Thead>
        {rows.map((a, rowIndex) => {
          const isExpanded = expanded.has(a.id);
          return (
            <Tbody key={a.id} isExpanded={isExpanded}>
              <Tr>
                <Td expand={{ rowIndex, isExpanded, onToggle: () => toggleExpanded(a.id) }} />
                <Td dataLabel="Advisory" modifier="nowrap">
                  <code>{a.id}</code>
                </Td>
                <Td dataLabel="Synopsis">{a.synopsis}</Td>
                <Td dataLabel="Type">
                  <Label color={advisoryTypeColor[a.type]} isCompact>
                    {a.type}
                  </Label>
                </Td>
                <Td dataLabel="Severity">
                  {a.severity ? (
                    <Label color={severityColor[a.severity]} isCompact>
                      {a.severity}
                    </Label>
                  ) : (
                    '—'
                  )}
                </Td>
                <Td dataLabel="Affected hosts">{a.affected.length}</Td>
                <Td dataLabel="Published" modifier="nowrap">
                  {formatDate(a.published)}
                </Td>
              </Tr>
              <Tr isExpanded={isExpanded}>
                <Td colSpan={ADVISORY_TOTAL_COLUMNS}>
                  <ExpandableRowContent>
                    <strong>Affected hosts</strong>
                    <Flex spaceItems={{ default: 'spaceItemsSm' }} style={{ marginTop: '0.5rem' }}>
                      {a.affected.map((h) => (
                        <Label key={h.hostname} variant="outline">
                          {h.hostname} · {h.customer}
                        </Label>
                      ))}
                    </Flex>
                  </ExpandableRowContent>
                </Td>
              </Tr>
            </Tbody>
          );
        })}
        {rows.length === 0 && (
          <Tbody>
            <Tr>
              <Td colSpan={ADVISORY_TOTAL_COLUMNS} style={{ textAlign: 'center' }}>
                No advisories match the current filters.{' '}
                <Button variant="link" isInline onClick={clearFilters}>
                  Clear all filters
                </Button>
              </Td>
            </Tr>
          </Tbody>
        )}
      </Table>
    </>
  );
}

// ---------------------------------------------------------------------------
// Host compliance tab: one row per host with pending errata and patch age.
// ---------------------------------------------------------------------------

type ComplianceFilter = 'All' | 'Needs patching' | 'Up to date';
type HostSortKey = 'hostname' | 'customer' | 'lastPatched' | 'security';
const HOST_COLUMNS: Record<HostSortKey, number> = { hostname: 0, customer: 1, lastPatched: 3, security: 4 };
const HOST_TOTAL_COLUMNS = 8;

function HostComplianceTab({ customerFilter, setCustomerFilter }: TabProps) {
  const [search, setSearch] = useState('');
  const [complianceFilter, setComplianceFilter] = useState<ComplianceFilter>('All');
  const { sortKey, sortParams, compare } = useSort(HOST_COLUMNS, 'security', 'desc');

  const term = search.toLowerCase();
  const rows = hosts
    .map((h) => {
      const errata = errataFor(h.hostname);
      return { ...h, errata, total: errata.security + errata.bugfix + errata.enhancement, age: daysSince(h.lastPatched) };
    })
    .filter((h) => customerFilter.length === 0 || customerFilter.includes(h.customer))
    .filter(
      (h) =>
        complianceFilter === 'All' ||
        (complianceFilter === 'Up to date' ? h.total === 0 : h.total > 0),
    )
    .filter((h) => [h.hostname, h.customer, h.os].some((v) => v.toLowerCase().includes(term)))
    .sort((a, b) => {
      const value = (r: typeof a) =>
        sortKey === 'lastPatched' ? r.age
        : sortKey === 'security' ? r.errata.security
        : r[sortKey];
      return compare(value(a), value(b));
    });

  const clearFilters = () => {
    setSearch('');
    setComplianceFilter('All');
    setCustomerFilter([]);
  };

  return (
    <>
      <Toolbar>
        <ToolbarContent>
          <ToolbarItem>
            <SearchInput
              placeholder="Search hosts"
              aria-label="Search by hostname, customer, or OS"
              value={search}
              onChange={(_e, v) => setSearch(v)}
              onClear={() => setSearch('')}
            />
          </ToolbarItem>
          <ToolbarItem>
            <CustomerFilter customers={allCustomers} selected={customerFilter} onChange={setCustomerFilter} />
          </ToolbarItem>
          <ToolbarItem>
            <ToggleGroup aria-label="Filter by compliance">
              {(['All', 'Needs patching', 'Up to date'] as ComplianceFilter[]).map((c) => (
                <ToggleGroupItem
                  key={c}
                  text={c}
                  isSelected={complianceFilter === c}
                  onChange={() => setComplianceFilter(c)}
                />
              ))}
            </ToggleGroup>
          </ToolbarItem>
          <ToolbarItem align={{ default: 'alignEnd' }}>
            {rows.length} of {hosts.length} hosts
          </ToolbarItem>
        </ToolbarContent>
      </Toolbar>

      <Table aria-label="Host patch compliance" variant="compact">
        <Thead>
          <Tr>
            <Th sort={sortParams('hostname')}>Hostname</Th>
            <Th sort={sortParams('customer')}>Customer</Th>
            <Th>OS</Th>
            <Th sort={sortParams('lastPatched')} modifier="nowrap">Last patched</Th>
            <Th sort={sortParams('security')} modifier="nowrap">Security</Th>
            <Th>Bug fix</Th>
            <Th modifier="nowrap">Enhancement</Th>
            <Th>Compliance</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((h) => {
            const ageStatus = patchAgeStatus(h.age);
            return (
              <Tr key={h.hostname}>
                <Td dataLabel="Hostname">{h.hostname}</Td>
                <Td dataLabel="Customer">{h.customer}</Td>
                <Td dataLabel="OS">{h.os}</Td>
                <Td dataLabel="Last patched">
                  {formatDate(h.lastPatched)}{' '}
                  {ageStatus ? (
                    <Label status={ageStatus} isCompact>{`${h.age} days ago`}</Label>
                  ) : (
                    <small>({h.age} days ago)</small>
                  )}
                </Td>
                <Td dataLabel="Security">
                  {h.errata.security > 0 ? (
                    <Label color="red" isCompact>
                      {h.errata.security}
                    </Label>
                  ) : (
                    0
                  )}
                </Td>
                <Td dataLabel="Bug fix">{h.errata.bugfix}</Td>
                <Td dataLabel="Enhancement">{h.errata.enhancement}</Td>
                <Td dataLabel="Compliance">
                  {h.errata.security > 0 ? (
                    <Label status="danger">Security updates</Label>
                  ) : h.total > 0 ? (
                    <Label status="info">Updates available</Label>
                  ) : (
                    <Label status="success">Up to date</Label>
                  )}
                </Td>
              </Tr>
            );
          })}
          {rows.length === 0 && (
            <Tr>
              <Td colSpan={HOST_TOTAL_COLUMNS} style={{ textAlign: 'center' }}>
                No hosts match the current filters.{' '}
                <Button variant="link" isInline onClick={clearFilters}>
                  Clear all filters
                </Button>
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </>
  );
}

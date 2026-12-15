import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  Content,
  Drawer,
  DrawerContent,
  DrawerContentBody,
  DrawerPanelContent,
  Gallery,
  Label,
  PageSection,
  Progress,
  ProgressMeasureLocation,
  SearchInput,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import { allCustomers, hosts, type Host, type HostStatus } from '../data/hosts';
import { HostDetails } from '../components/HostDetails';
import { CustomerFilter } from '../components/CustomerFilter';
import { SummaryCard } from '../components/SummaryCard';
import { statusStyle, usageVariant } from '../status';
import { useSort } from '../useSort';

type StatusFilter = 'All' | HostStatus;
type SortKey = 'hostname' | 'customer' | 'cpu' | 'uptimeDays';

// Column positions of the sortable columns in the table header (update if columns move).
const COLUMN_INDEX: Record<SortKey, number> = { hostname: 0, customer: 1, cpu: 6, uptimeDays: 7 };
const TOTAL_COLUMNS = 8;

export function HostsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [customerFilter, setCustomerFilter] = useState<string[]>([]); // empty = all customers
  const { sortKey, sortParams, compare } = useSort(COLUMN_INDEX, 'hostname');
  const [selectedHostname, setSelectedHostname] = useState<string | null>(null);
  // Clicking the open host again closes the panel.
  const toggleHost = (hostname: string) =>
    setSelectedHostname((current) => (current === hostname ? null : hostname));

  // Filter + sort the host list whenever the inputs change.
  const visibleHosts = useMemo(() => {
    const term = search.toLowerCase();
    return hosts
      .filter((h) => statusFilter === 'All' || h.status === statusFilter)
      .filter((h) => customerFilter.length === 0 || customerFilter.includes(h.customer))
      .filter((h) =>
        [h.hostname, h.ip, h.os, h.role, h.customer].some((v) => v.toLowerCase().includes(term)),
      )
      .sort((a, b) => compare(a[sortKey], b[sortKey]));
  }, [search, statusFilter, customerFilter, sortKey, compare]);

  // Only show details for a host that's still visible, so filtering it out closes the panel.
  const selectedHost = visibleHosts.find((h) => h.hostname === selectedHostname);
  // While the details panel is open, hide columns it already shows so the table isn't cramped.
  const secondaryColumn = selectedHost ? ['hidden' as const] : undefined;

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCustomerFilter([]);
  };

  const countBy = (s: HostStatus) => hosts.filter((h) => h.status === s).length;
  const statusLabel = (s: HostStatus) => (
    <Label status={statusStyle[s]} isCompact>
      {s}
    </Label>
  );

  return (
    <>
      <PageSection>
        <Content>
          <h1>Hosts</h1>
          <p>Status of all managed RHEL systems in the lab.</p>
        </Content>
      </PageSection>

      {/* Summary cards */}
      <PageSection>
        <Gallery hasGutter minWidths={{ default: '200px' }}>
          <SummaryCard title="Total hosts" value={hosts.length} />
          <SummaryCard title="Healthy" value={countBy('Healthy')} label={statusLabel('Healthy')} />
          <SummaryCard title="Warning" value={countBy('Warning')} label={statusLabel('Warning')} />
          <SummaryCard title="Critical" value={countBy('Critical')} label={statusLabel('Critical')} />
        </Gallery>
      </PageSection>

      {/* Filterable, sortable host table, with a details drawer that opens on row click */}
      <PageSection>
        <Card>
          <Drawer isExpanded={!!selectedHost} isInline>
            <DrawerContent
              panelContent={
                <DrawerPanelContent isResizable defaultSize="440px" minSize="340px">
                  {selectedHost && (
                    <HostDetails host={selectedHost} onClose={() => setSelectedHostname(null)} />
                  )}
                </DrawerPanelContent>
              }
            >
              <DrawerContentBody>
                <CardBody>
                  <Toolbar>
                    <ToolbarContent>
                      <ToolbarItem>
                        <SearchInput
                          placeholder="Search hosts"
                          aria-label="Search by name, IP, OS, role, or customer"
                          value={search}
                          onChange={(_e, v) => setSearch(v)}
                          onClear={() => setSearch('')}
                        />
                      </ToolbarItem>
                      <ToolbarItem>
                        <CustomerFilter
                          customers={allCustomers}
                          selected={customerFilter}
                          onChange={setCustomerFilter}
                        />
                      </ToolbarItem>
                      <ToolbarItem>
                        <ToggleGroup aria-label="Filter by status">
                          {(['All', 'Healthy', 'Warning', 'Critical'] as StatusFilter[]).map((s) => (
                            <ToggleGroupItem
                              key={s}
                              text={s}
                              isSelected={statusFilter === s}
                              onChange={() => setStatusFilter(s)}
                            />
                          ))}
                        </ToggleGroup>
                      </ToolbarItem>
                      <ToolbarItem align={{ default: 'alignEnd' }}>
                        {visibleHosts.length} of {hosts.length} hosts
                      </ToolbarItem>
                    </ToolbarContent>
                  </Toolbar>

                  <Table aria-label="Hosts" variant="compact">
                    <Thead>
                      <Tr>
                        <Th sort={sortParams('hostname')}>Hostname</Th>
                        <Th sort={sortParams('customer')} visibility={secondaryColumn}>
                          Customer
                        </Th>
                        <Th visibility={secondaryColumn}>IP address</Th>
                        <Th visibility={secondaryColumn}>OS</Th>
                        <Th visibility={secondaryColumn}>Role</Th>
                        <Th>Status</Th>
                        <Th sort={sortParams('cpu')} width={15}>CPU</Th>
                        <Th sort={sortParams('uptimeDays')} modifier="nowrap">Uptime</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {visibleHosts.map((h) => (
                        <HostRow
                          key={h.hostname}
                          host={h}
                          isSelected={h.hostname === selectedHostname}
                          onClick={() => toggleHost(h.hostname)}
                          secondaryColumn={secondaryColumn}
                        />
                      ))}
                      {visibleHosts.length === 0 && (
                        <Tr>
                          <Td colSpan={TOTAL_COLUMNS} style={{ textAlign: 'center' }}>
                            No hosts match the current filters.{' '}
                            <Button variant="link" isInline onClick={clearFilters}>
                              Clear all filters
                            </Button>
                          </Td>
                        </Tr>
                      )}
                    </Tbody>
                  </Table>
                </CardBody>
              </DrawerContentBody>
            </DrawerContent>
          </Drawer>
        </Card>
      </PageSection>
    </>
  );
}

interface HostRowProps {
  host: Host;
  isSelected: boolean;
  onClick: () => void;
  secondaryColumn?: 'hidden'[];
}

function HostRow({ host, isSelected, onClick, secondaryColumn }: HostRowProps) {
  return (
    // isClickable makes the row focusable; Enter/Space trigger onRowClick too.
    <Tr isClickable isRowSelected={isSelected} onRowClick={onClick}>
      <Td dataLabel="Hostname">{host.hostname}</Td>
      <Td dataLabel="Customer" visibility={secondaryColumn}>{host.customer}</Td>
      <Td dataLabel="IP address" visibility={secondaryColumn}>{host.ip}</Td>
      <Td dataLabel="OS" visibility={secondaryColumn}>{host.os}</Td>
      <Td dataLabel="Role" visibility={secondaryColumn}>{host.role}</Td>
      <Td dataLabel="Status">
        <Label status={statusStyle[host.status]}>{host.status}</Label>
      </Td>
      <Td dataLabel="CPU">
        <Progress
          value={host.cpu}
          size="sm"
          variant={usageVariant(host.cpu)}
          measureLocation={ProgressMeasureLocation.outside}
          aria-label={`CPU usage for ${host.hostname}`}
        />
      </Td>
      <Td dataLabel="Uptime" modifier="nowrap">{host.uptimeDays} days</Td>
    </Tr>
  );
}

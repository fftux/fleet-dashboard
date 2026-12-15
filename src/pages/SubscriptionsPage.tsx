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
  Progress,
  ProgressMeasureLocation,
  ProgressVariant,
  SearchInput,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import { ExpandableRowContent, Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import { allCustomers } from '../data/hosts';
import {
  EXPIRY_WARNING_DAYS,
  hostsUsing,
  subscriptionStatuses,
  subscriptions,
} from '../data/subscriptions';
import { CustomerFilter } from '../components/CustomerFilter';
import { SummaryCard } from '../components/SummaryCard';
import { daysUntil, formatDate } from '../format';
import { subscriptionStatusStyle } from '../status';
import { useSort } from '../useSort';

type AttentionFilter = 'All' | 'Needs attention';
type SortKey = 'product' | 'customer' | 'usage' | 'endDate';
// Column 0 is the expand toggle.
const COLUMN_INDEX: Record<SortKey, number> = { product: 1, customer: 2, usage: 5, endDate: 6 };
const TOTAL_COLUMNS = 8;

// Add calculated fields once: who uses each subscription, and its status(es).
const enriched = subscriptions.map((s) => {
  const usedBy = hostsUsing(s.id);
  const statuses = subscriptionStatuses(s);
  return { ...s, usedBy, consumed: usedBy.length, statuses, days: daysUntil(s.endDate) };
});

export function SubscriptionsPage() {
  const [search, setSearch] = useState('');
  const [customerFilter, setCustomerFilter] = useState<string[]>([]); // empty = all customers
  const [attentionFilter, setAttentionFilter] = useState<AttentionFilter>('All');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const { sortKey, sortParams, compare } = useSort(COLUMN_INDEX, 'customer');

  // --- Summary numbers (whole fleet; expired subscriptions don't count as capacity) ---
  const current = enriched.filter((s) => !s.statuses.includes('Expired'));
  const totalQty = current.reduce((n, s) => n + s.quantity, 0);
  const totalUsed = current.reduce((n, s) => n + s.consumed, 0);
  const overCapacity = enriched.filter((s) => s.statuses.includes('Over capacity')).length;
  const expiringSoon = enriched.filter((s) => s.statuses.includes('Expiring soon')).length;
  const expired = enriched.filter((s) => s.statuses.includes('Expired')).length;

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const term = search.toLowerCase();
  const rows = enriched
    .filter((s) => customerFilter.length === 0 || customerFilter.includes(s.customer))
    .filter((s) => attentionFilter === 'All' || !s.statuses.includes('Active'))
    .filter((s) => [s.product, s.sku, s.contract, s.customer].some((v) => v.toLowerCase().includes(term)))
    .sort((a, b) => {
      const value = (r: typeof a) =>
        sortKey === 'usage' ? r.consumed / r.quantity
        : sortKey === 'endDate' ? r.endDate
        : r[sortKey];
      return compare(value(a), value(b));
    });

  const clearFilters = () => {
    setSearch('');
    setCustomerFilter([]);
    setAttentionFilter('All');
  };

  return (
    <>
      <PageSection>
        <Content>
          <h1>Subscriptions</h1>
          <p>Red Hat subscriptions by customer, entitlement usage, and renewal dates.</p>
        </Content>
      </PageSection>

      <PageSection>
        <Gallery hasGutter minWidths={{ default: '200px' }}>
          <SummaryCard title="Subscriptions" value={subscriptions.length} footer={`${allCustomers.length} customers`} />
          <SummaryCard
            title="Entitlements in use"
            value={`${totalUsed} / ${totalQty}`}
            footer="across current subscriptions"
          />
          <SummaryCard
            title="Over capacity"
            value={overCapacity}
            label={overCapacity > 0 ? <Label status="danger" isCompact>Action needed</Label> : undefined}
            footer="more hosts than entitlements"
          />
          <SummaryCard
            title="Renewals"
            value={expiringSoon}
            label={expiringSoon > 0 ? <Label status="warning" isCompact>Expiring soon</Label> : undefined}
            footer={`within ${EXPIRY_WARNING_DAYS} days · ${expired} expired`}
          />
        </Gallery>
      </PageSection>

      <PageSection>
        <Card>
          <CardBody>
            <Toolbar>
              <ToolbarContent>
                <ToolbarItem>
                  <SearchInput
                    placeholder="Search subscriptions"
                    aria-label="Search by product, SKU, contract, or customer"
                    value={search}
                    onChange={(_e, v) => setSearch(v)}
                    onClear={() => setSearch('')}
                  />
                </ToolbarItem>
                <ToolbarItem>
                  <CustomerFilter customers={allCustomers} selected={customerFilter} onChange={setCustomerFilter} />
                </ToolbarItem>
                <ToolbarItem>
                  <ToggleGroup aria-label="Filter by attention needed">
                    {(['All', 'Needs attention'] as AttentionFilter[]).map((f) => (
                      <ToggleGroupItem
                        key={f}
                        text={f}
                        isSelected={attentionFilter === f}
                        onChange={() => setAttentionFilter(f)}
                      />
                    ))}
                  </ToggleGroup>
                </ToolbarItem>
                <ToolbarItem align={{ default: 'alignEnd' }}>
                  {rows.length} of {subscriptions.length} subscriptions
                </ToolbarItem>
              </ToolbarContent>
            </Toolbar>

            <Table aria-label="Subscriptions" variant="compact">
              <Thead>
                <Tr>
                  <Th screenReaderText="Expand row" />
                  <Th sort={sortParams('product')}>Subscription</Th>
                  <Th sort={sortParams('customer')}>Customer</Th>
                  <Th>Contract</Th>
                  <Th>Support</Th>
                  <Th sort={sortParams('usage')} width={15}>Usage</Th>
                  <Th sort={sortParams('endDate')}>Ends</Th>
                  <Th>Status</Th>
                </Tr>
              </Thead>
              {rows.map((s, rowIndex) => {
                const isExpanded = expanded.has(s.id);
                const over = s.consumed > s.quantity;
                return (
                  <Tbody key={s.id} isExpanded={isExpanded}>
                    <Tr>
                      <Td expand={{ rowIndex, isExpanded, onToggle: () => toggleExpanded(s.id) }} />
                      <Td dataLabel="Subscription">
                        {s.product}
                        <br />
                        <small style={{ color: 'var(--pf-t--global--text--color--subtle)' }}>SKU {s.sku}</small>
                      </Td>
                      <Td dataLabel="Customer">{s.customer}</Td>
                      <Td dataLabel="Contract">
                        <code>{s.contract}</code>
                      </Td>
                      <Td dataLabel="Support">{s.supportLevel}</Td>
                      <Td dataLabel="Usage">
                        <Progress
                          value={Math.min(100, (s.consumed / s.quantity) * 100)}
                          label={`${s.consumed} of ${s.quantity}`}
                          valueText={`${s.consumed} of ${s.quantity} entitlements used`}
                          size="sm"
                          variant={
                            over ? ProgressVariant.danger
                            : s.consumed === s.quantity ? ProgressVariant.warning
                            : undefined
                          }
                          measureLocation={ProgressMeasureLocation.outside}
                          aria-label={`Entitlement usage for ${s.product}, ${s.customer}`}
                        />
                      </Td>
                      <Td dataLabel="Ends" modifier="nowrap">
                        {formatDate(s.endDate)}
                        <br />
                        <small style={{ color: 'var(--pf-t--global--text--color--subtle)' }}>
                          {s.days < 0 ? `expired ${-s.days} days ago` : `in ${s.days} days`}
                        </small>
                      </Td>
                      <Td dataLabel="Status">
                        <Flex direction={{ default: 'column' }} spaceItems={{ default: 'spaceItemsXs' }}>
                          {s.statuses.map((st) => (
                            <Label key={st} status={subscriptionStatusStyle[st]} isCompact>
                              {st}
                            </Label>
                          ))}
                        </Flex>
                      </Td>
                    </Tr>
                    <Tr isExpanded={isExpanded}>
                      <Td colSpan={TOTAL_COLUMNS}>
                        <ExpandableRowContent>
                          <strong>Hosts using this subscription</strong>
                          {s.usedBy.length === 0 ? (
                            <p>No hosts are using this subscription.</p>
                          ) : (
                            <Flex spaceItems={{ default: 'spaceItemsSm' }} style={{ marginTop: '0.5rem' }}>
                              {s.usedBy.map((h) => (
                                <Label key={h.hostname} variant="outline">
                                  {h.hostname} · {h.os}
                                </Label>
                              ))}
                            </Flex>
                          )}
                          {over && (
                            <p style={{ marginTop: '0.5rem' }}>
                              {s.consumed - s.quantity} more host(s) than entitlements purchased.
                            </p>
                          )}
                        </ExpandableRowContent>
                      </Td>
                    </Tr>
                  </Tbody>
                );
              })}
              {rows.length === 0 && (
                <Tbody>
                  <Tr>
                    <Td colSpan={TOTAL_COLUMNS} style={{ textAlign: 'center' }}>
                      No subscriptions match the current filters.{' '}
                      <Button variant="link" isInline onClick={clearFilters}>
                        Clear all filters
                      </Button>
                    </Td>
                  </Tr>
                </Tbody>
              )}
            </Table>
          </CardBody>
        </Card>
      </PageSection>
    </>
  );
}

import {
  Alert,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  DrawerActions,
  DrawerCloseButton,
  DrawerHead,
  DrawerPanelBody,
  Flex,
  Label,
  Progress,
  ProgressMeasureLocation,
  Title,
} from '@patternfly/react-core';
import type { Host } from '../data/hosts';
import { errataFor } from '../data/advisories';
import { subscriptions } from '../data/subscriptions';
import { daysSince, formatDate } from '../format';
import { statusStyle, usageVariant } from '../status';

export function HostDetails({ host, onClose }: { host: Host; onClose: () => void }) {
  const errata = errataFor(host.hostname);
  const totalErrata = errata.security + errata.bugfix + errata.enhancement;
  const subscription = subscriptions.find((s) => s.id === host.subscriptionId);

  const details: [string, React.ReactNode][] = [
    ['Customer', host.customer],
    ['IP address', host.ip],
    ['Operating system', host.os],
    ['Kernel', <code key="k">{host.kernel}</code>],
    ['Role', host.role],
    ['CPU cores', host.cpuCores],
    ['Memory', `${host.memoryGb} GiB`],
    ['Uptime', `${host.uptimeDays} days`],
    ['Last patched', `${formatDate(host.lastPatched)} (${daysSince(host.lastPatched)} days ago)`],
    ['Location', host.location],
    ['Owner', host.owner],
    ['Subscription', subscription?.product ?? 'None'],
  ];

  const usage: [string, number][] = [
    ['CPU', host.cpu],
    ['Memory', host.memoryUsed],
    ['Disk (/)', host.diskUsed],
  ];

  return (
    <>
      <DrawerHead>
        <Title headingLevel="h2" size="xl">
          {host.hostname}
        </Title>
        <Label status={statusStyle[host.status]} style={{ marginTop: '0.5rem', width: 'fit-content' }}>
          {host.status}
        </Label>
        <DrawerActions>
          <DrawerCloseButton onClick={onClose} aria-label="Close host details" />
        </DrawerActions>
      </DrawerHead>

      {host.statusReason && (
        <DrawerPanelBody>
          <Alert
            isInline
            variant={host.status === 'Critical' ? 'danger' : 'warning'}
            title={host.statusReason}
          />
        </DrawerPanelBody>
      )}

      <DrawerPanelBody>
        <Title headingLevel="h3" size="md" style={{ marginBottom: '0.75rem' }}>
          System
        </Title>
        <DescriptionList isHorizontal isCompact>
          {details.map(([term, value]) => (
            <DescriptionListGroup key={term}>
              <DescriptionListTerm>{term}</DescriptionListTerm>
              <DescriptionListDescription>{value}</DescriptionListDescription>
            </DescriptionListGroup>
          ))}
        </DescriptionList>
      </DrawerPanelBody>

      <DrawerPanelBody>
        <Title headingLevel="h3" size="md" style={{ marginBottom: '0.75rem' }}>
          Resource usage
        </Title>
        {usage.map(([name, pct]) => (
          <Progress
            key={name}
            title={name}
            value={pct}
            size="sm"
            variant={usageVariant(pct)}
            measureLocation={ProgressMeasureLocation.outside}
            style={{ marginBottom: '0.75rem' }}
          />
        ))}
      </DrawerPanelBody>

      <DrawerPanelBody>
        <Title headingLevel="h3" size="md" style={{ marginBottom: '0.75rem' }}>
          Pending errata ({totalErrata})
        </Title>
        {totalErrata === 0 ? (
          <Label status="success">Fully patched</Label>
        ) : (
          <Flex spaceItems={{ default: 'spaceItemsSm' }}>
            <Label status={errata.security > 0 ? 'danger' : undefined}>
              {errata.security} security
            </Label>
            <Label color="blue">{errata.bugfix} bug fix</Label>
            <Label color="grey">{errata.enhancement} enhancement</Label>
          </Flex>
        )}
      </DrawerPanelBody>
    </>
  );
}

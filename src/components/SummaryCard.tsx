import type { ReactNode } from 'react';
import { Card, CardBody, CardTitle, Content, Title } from '@patternfly/react-core';

interface SummaryCardProps {
  title: string;
  value: ReactNode; // the big number
  label?: ReactNode; // optional status label beside the number
  footer?: ReactNode; // optional small text under the number
}

// Small KPI card used in the summary row at the top of each page.
export function SummaryCard({ title, value, label, footer }: SummaryCardProps) {
  return (
    <Card isCompact>
      <CardTitle>{title}</CardTitle>
      <CardBody>
        <Title headingLevel="h2" size="3xl">
          {value} {label}
        </Title>
        {footer && (
          <Content component="small" style={{ color: 'var(--pf-t--global--text--color--subtle)' }}>
            {footer}
          </Content>
        )}
      </CardBody>
    </Card>
  );
}

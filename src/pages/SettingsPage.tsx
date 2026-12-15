import { EmptyState, EmptyStateBody, PageSection } from '@patternfly/react-core';
import { CogIcon } from '@patternfly/react-icons';

// Placeholder so the Settings link doesn't lead nowhere.
export function SettingsPage() {
  return (
    <PageSection>
      <EmptyState titleText="Settings" headingLevel="h1" icon={CogIcon}>
        <EmptyStateBody>This page hasn't been built yet.</EmptyStateBody>
      </EmptyState>
    </PageSection>
  );
}

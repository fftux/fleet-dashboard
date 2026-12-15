import { Fragment, useState, type ComponentProps } from 'react';
import {
  Masthead,
  MastheadBrand,
  MastheadContent,
  MastheadLogo,
  MastheadMain,
  MastheadToggle,
  Nav,
  NavItem,
  NavList,
  Page,
  PageSidebar,
  PageSidebarBody,
  PageToggleButton,
  Title,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
} from '@patternfly/react-core';
import { BarsIcon, DesktopIcon, MoonIcon, ServerIcon, SunIcon } from '@patternfly/react-icons';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { useTheme, type ThemeMode } from './useTheme';
import { HostsPage } from './pages/HostsPage';
import { PatchingPage } from './pages/PatchingPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { SettingsPage } from './pages/SettingsPage';

const themeOptions: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { mode: 'system', label: 'Use system theme', icon: <DesktopIcon /> },
  { mode: 'light', label: 'Light theme', icon: <SunIcon /> },
  { mode: 'dark', label: 'Dark theme', icon: <MoonIcon /> },
];

// Sidebar pages. Each gets a router Link component (created once, here) that
// PatternFly's NavItem renders in place of a plain <a>.
const navPages = [
  { path: '/hosts', label: 'Hosts' },
  { path: '/patching', label: 'Patching' },
  { path: '/subscriptions', label: 'Subscriptions' },
  { path: '/settings', label: 'Settings' },
].map((p) => ({
  ...p,
  LinkComponent: (props: Omit<ComponentProps<typeof Link>, 'to'>) => <Link {...props} to={p.path} />,
}));

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [themeMode, setThemeMode] = useTheme();
  const { pathname } = useLocation();

  const masthead = (
    <Masthead>
      <MastheadMain>
        <MastheadToggle>
          <PageToggleButton
            variant="plain"
            aria-label="Toggle navigation"
            isSidebarOpen={isSidebarOpen}
            onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <BarsIcon />
          </PageToggleButton>
        </MastheadToggle>
        <MastheadBrand>
          <MastheadLogo>
            <Title headingLevel="h1" size="xl">
              <ServerIcon /> Fleet Dashboard
            </Title>
          </MastheadLogo>
        </MastheadBrand>
      </MastheadMain>
      <MastheadContent>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>lab.example.com</span>
          <ToggleGroup aria-label="Color theme" isCompact>
            {themeOptions.map((t) => (
              <Fragment key={t.mode}>
                <ToggleGroupItem
                  buttonId={`theme-${t.mode}`}
                  icon={t.icon}
                  aria-label={t.label}
                  isSelected={themeMode === t.mode}
                  onChange={() => setThemeMode(t.mode)}
                />
                {/* Attach the tooltip to the button by id */}
                <Tooltip
                  content={t.label}
                  position="bottom-end"
                  triggerRef={() => document.getElementById(`theme-${t.mode}`)!}
                />
              </Fragment>
            ))}
          </ToggleGroup>
        </div>
      </MastheadContent>
    </Masthead>
  );

  const sidebar = (
    <PageSidebar isSidebarOpen={isSidebarOpen}>
      <PageSidebarBody>
        <Nav aria-label="Main navigation">
          <NavList>
            {navPages.map((p) => (
              <NavItem
                key={p.path}
                to={p.path} // required: without `to`, PatternFly cancels the click
                component={p.LinkComponent}
                isActive={pathname.startsWith(p.path)}
              >
                {p.label}
              </NavItem>
            ))}
          </NavList>
        </Nav>
      </PageSidebarBody>
    </PageSidebar>
  );

  return (
    <Page masthead={masthead} sidebar={sidebar}>
      <Routes>
        <Route path="/hosts" element={<HostsPage />} />
        <Route path="/patching" element={<PatchingPage />} />
        <Route path="/subscriptions" element={<SubscriptionsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        {/* Anything else (including "/") goes to Hosts */}
        <Route path="*" element={<Navigate to="/hosts" replace />} />
      </Routes>
    </Page>
  );
}

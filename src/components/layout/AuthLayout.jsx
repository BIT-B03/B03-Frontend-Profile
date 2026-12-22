import React, { useState } from 'react';
import { Outlet, matchPath, useLocation } from 'react-router-dom';
import Sidebar from '../common/Sidebar';
import Header from '../common/Header';
import GuestMemberBackground from './GuestMemberBackground';
import useSidebarCollapsed from '../../hooks/useSidebarCollapsed';
import useBodyScrollLock from '../../hooks/useBodyScrollLock';

// Sinkron dengan routes.jsx: 9 route privat di dalam AuthLayout.
const PAGE_CONFIG = [
  { pattern: '/dashboard', title: 'Dashboard', background: false, fixedShell: false, mainRelative: false, contentClassName: 'p-6 sm:p-8' },
  { pattern: '/settings', title: 'Settings', background: true, fixedShell: false, mainRelative: true, contentClassName: 'p-6 sm:p-8 pb-16' },
  { pattern: '/profile', title: 'Profile', background: false, fixedShell: false, mainRelative: false, contentClassName: 'p-6 sm:p-8' },
  { pattern: '/create-project', title: 'Dashboard Create Project', background: false, fixedShell: false, mainRelative: false, contentClassName: 'p-6 sm:p-8' },
  { pattern: '/create-project/:projectHashedId', title: 'Detail Project', background: false, fixedShell: false, mainRelative: false, contentClassName: 'p-6 sm:p-8' },
  { pattern: '/member-management/kick-request', title: 'Kick Requests', background: true, fixedShell: true, mainRelative: true, contentClassName: 'p-6 sm:p-8 pb-20' },
  { pattern: '/member-management/kick-request/create', title: 'Create Kick Request', background: true, fixedShell: false, mainRelative: true, contentClassName: 'p-6 sm:p-8 pb-28' },
  { pattern: '/member-management/confirm-pelamar', title: 'Confirm Applicants', background: true, fixedShell: false, mainRelative: true, contentClassName: 'p-6 sm:p-8 pb-28' },
  { pattern: '/member-management/member-settings', title: 'Position & Role', background: true, fixedShell: false, mainRelative: true, contentClassName: 'p-6 sm:p-8 pb-16' },
];

const FALLBACK_CONFIG = {
  title: '',
  background: false,
  fixedShell: false,
  mainRelative: false,
  contentClassName: 'p-6 sm:p-8',
};

export default function AuthLayout() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  useBodyScrollLock(mobileSidebarOpen);

  const config = PAGE_CONFIG.find(({ pattern }) => matchPath(pattern, pathname)) || FALLBACK_CONFIG;

  const shellClassName = config.fixedShell
    ? 'flex h-screen bg-brand-vignette overflow-hidden'
    : 'flex min-h-screen bg-brand-vignette overflow-x-hidden';

  const mainClassName = [
    config.mainRelative ? 'relative' : '',
    'flex-1 min-w-0',
    config.fixedShell ? 'h-full' : '',
    'transition-all duration-300',
    config.fixedShell ? 'overflow-y-auto scrollbar-hidden' : '',
    collapsed ? 'lg:ml-20' : 'lg:ml-72',
  ].filter(Boolean).join(' ');

  const shell = (
    <div className={shellClassName}>
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      <main className={mainClassName}>
        <div className={config.contentClassName}>
          <Header
            title={config.title}
            onMobileMenuClick={() => setMobileSidebarOpen(true)}
            onDesktopMenuClick={() => setCollapsed((v) => !v)}
          />
          <Outlet />
        </div>
      </main>
    </div>
  );

  if (config.background) {
    return <GuestMemberBackground>{shell}</GuestMemberBackground>;
  }

  return shell;
}

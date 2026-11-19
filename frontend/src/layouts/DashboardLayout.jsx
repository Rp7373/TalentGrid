import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Avatar from '../components/common/Avatar';
import Dropdown from '../components/common/Dropdown';
import Badge from '../components/common/Badge';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';

export default function DashboardLayout({
  children,
  role = 'student', // fallback if user role not loaded
  userName = 'TalentGrid User',
  userSubtitle = 'University Marketplace Member',
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const activeName = user?.name || userName;
  const activeRole = user?.role || role;
  const activeEmail = user?.email || userSubtitle;

  const handleNotificationClick = () => {
    showToast({
      type: 'info',
      message: 'Notification center will be activated with real-time alerts in Phase 6.',
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      showToast({ type: 'info', message: 'You have been signed out.' });
      navigate('/', { replace: true });
    } catch {
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-row font-sans">
      {/* Sidebar Component */}
      <Sidebar
        role={activeRole}
        isOpen={sidebarOpen}
        isMobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Desktop Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden md:flex p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Mobile Sidebar Hamburger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Open navigation drawer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Search Input */}
            <div className="hidden sm:flex items-center relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search projects, skills, or records..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-md border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 w-56 lg:w-72"
              />
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            <Badge variant="primary" size="sm" className="hidden lg:inline-flex capitalize">
              Role: {activeRole}
            </Badge>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={handleNotificationClick}
              className="relative p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="View notifications"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600" />
            </button>

            {/* User Dropdown */}
            <Dropdown
              trigger={
                <div className="flex items-center gap-2 p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer">
                  <Avatar name={activeName} size="sm" status="online" />
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[130px]">
                      {activeName}
                    </span>
                    <span className="text-[10px] text-slate-500 capitalize truncate max-w-[130px]">
                      {activeRole}
                    </span>
                  </div>
                  <svg className="w-3.5 h-3.5 text-slate-400 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              }
            >
              <div className="px-3 py-2 border-b border-slate-200">
                <p className="text-xs font-bold text-slate-800">{activeName}</p>
                <p className="text-[10px] text-slate-500 truncate">{activeEmail}</p>
              </div>

              <div className="py-1">
                <Link to="/">
                  <Dropdown.Item icon="🏠">Return to Landing Page</Dropdown.Item>
                </Link>
                <Link to="/about">
                  <Dropdown.Item icon="ℹ️">About Platform</Dropdown.Item>
                </Link>
              </div>

              <Dropdown.Divider />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left"
              >
                <Dropdown.Item icon="🚪" danger>Sign Out</Dropdown.Item>
              </button>
            </Dropdown>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../components/layout/DashboardSidebar';
import Avatar from '../components/common/Avatar';
import Dropdown from '../components/common/Dropdown';
import Badge from '../components/common/Badge';
import useToast from '../hooks/useToast';

export default function DashboardLayout({
  children,
  role = 'student', // 'student' | 'business' | 'university' | 'admin'
  userName = 'Ananya Patel',
  userSubtitle = 'MCA Student • Lovely Professional University',
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { showToast } = useToast();

  const handleNotificationClick = () => {
    showToast({
      type: 'info',
      message: 'Notification center and real-time feeds will be activated in Phase 6.',
    });
  };

  return (
    <div className="min-h-screen bg-surface-subtle flex flex-row font-sans">
      {/* Sidebar Component */}
      <DashboardSidebar
        role={role}
        isOpen={sidebarOpen}
        isMobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Header */}
        <header className="h-16 bg-surface border-b border-line px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-soft">
          <div className="flex items-center gap-3">
            {/* Desktop Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden md:flex p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-subtle transition-colors"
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
              className="md:hidden p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-subtle"
              aria-label="Open navigation drawer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Search Input Placeholder */}
            <div className="hidden sm:flex items-center relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search projects, skills, or teams..."
                className="pl-9 pr-3.5 py-1.5 text-xs rounded-lg border border-line bg-surface-subtle text-secondary focus:outline-none focus:ring-1 focus:ring-accent w-56 lg:w-72"
              />
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Phase 1 Prototype Badge */}
            <Badge variant="accent" size="sm" className="hidden lg:inline-flex">
              UI Prototype
            </Badge>

            {/* Notifications Button */}
            <button
              type="button"
              onClick={handleNotificationClick}
              className="relative p-2 rounded-lg text-secondary hover:text-primary hover:bg-surface-subtle transition-colors"
              aria-label="View notifications"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
            </button>

            {/* Profile Dropdown */}
            <Dropdown
              trigger={
                <div className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-surface-subtle transition-colors">
                  <Avatar name={userName} size="md" status="online" />
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-primary truncate max-w-[130px]">
                      {userName}
                    </span>
                    <span className="text-[10px] text-slate-400 capitalize truncate max-w-[130px]">
                      {role}
                    </span>
                  </div>
                  <svg className="w-3.5 h-3.5 text-slate-400 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              }
            >
              <div className="px-3.5 py-2.5 border-b border-line">
                <p className="text-xs font-bold text-primary">{userName}</p>
                <p className="text-[10px] text-slate-500 truncate">{userSubtitle}</p>
              </div>

              <div className="py-1">
                <span className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Switch Dashboard:
                </span>
                <Link to="/student/dashboard">
                  <Dropdown.Item icon="👨‍🎓">Student Dashboard</Dropdown.Item>
                </Link>
                <Link to="/business/dashboard">
                  <Dropdown.Item icon="🏢">Business Dashboard</Dropdown.Item>
                </Link>
                <Link to="/university/dashboard">
                  <Dropdown.Item icon="🏛️">University Dashboard</Dropdown.Item>
                </Link>
                <Link to="/admin/dashboard">
                  <Dropdown.Item icon="🛡️">Admin Dashboard</Dropdown.Item>
                </Link>
              </div>

              <Dropdown.Divider />
              <Link to="/">
                <Dropdown.Item icon="🏠">Return to Landing Page</Dropdown.Item>
              </Link>
              <Link to="/login">
                <Dropdown.Item icon="🚪" danger>Sign Out</Dropdown.Item>
              </Link>
            </Dropdown>
          </div>
        </header>

        {/* Demo Mode Notice Banner */}
        <div className="bg-amber-50/80 border-b border-amber-200/60 px-4 sm:px-6 py-2 text-xs text-amber-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
            <span>
              <strong>Phase 1 UI/UX Architecture:</strong> Figures below reflect sample presentation data for frontend workflow modeling.
            </span>
          </div>
          <Link
            to="/about"
            className="text-[11px] font-semibold text-amber-900 hover:underline flex-shrink-0 ml-3"
          >
            Roadmap Details →
          </Link>
        </div>

        {/* Main Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

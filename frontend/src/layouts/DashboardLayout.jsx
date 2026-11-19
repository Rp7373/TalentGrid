import { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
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
      message: 'Notification center will be activated with real-time alerts in Phase 6.',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-row font-sans">
      {/* Sidebar Component */}
      <Sidebar
        role={role}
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

            {/* Simple Search Input */}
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
            <Badge variant="primary" size="sm" className="hidden lg:inline-flex">
              Academic Demo Mode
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
                  <Avatar name={userName} size="sm" status="online" />
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[130px]">
                      {userName}
                    </span>
                    <span className="text-[10px] text-slate-500 capitalize truncate max-w-[130px]">
                      {role}
                    </span>
                  </div>
                  <svg className="w-3.5 h-3.5 text-slate-400 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              }
            >
              <div className="px-3 py-2 border-b border-slate-200">
                <p className="text-xs font-bold text-slate-800">{userName}</p>
                <p className="text-[10px] text-slate-500 truncate">{userSubtitle}</p>
              </div>

              <div className="py-1">
                <span className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Switch Role View:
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
                  <Dropdown.Item icon="🛡️">Admin Console</Dropdown.Item>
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

        {/* Demo Helper Ribbon */}
        <div className="bg-blue-50 border-b border-blue-100 px-4 sm:px-6 py-2 text-xs text-blue-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
            <span>
              <strong>University Project Demonstration:</strong> You are viewing the <strong>{role}</strong> role interface with clean mock workflows.
            </span>
          </div>
          <Link
            to="/about"
            className="text-[11px] font-semibold text-blue-700 hover:underline flex-shrink-0 ml-3"
          >
            Project Roadmap →
          </Link>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

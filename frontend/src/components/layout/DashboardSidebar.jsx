import { Link, useLocation } from 'react-router-dom';
import Badge from '../common/Badge';

export default function DashboardSidebar({
  role = 'student', // 'student' | 'business' | 'university' | 'admin'
  isOpen = true,
  isMobileOpen = false,
  onCloseMobile,
}) {
  const location = useLocation();

  const roleNavItems = {
    student: [
      { label: 'Overview', to: '/student/dashboard', icon: '📊' },
      { label: 'Explore Projects', to: '/student/dashboard#explore', icon: '🔍' },
      { label: 'My Applications', to: '/student/dashboard#applications', icon: '📑', badge: '3' },
      { label: 'My Projects', to: '/student/dashboard#projects', icon: '💼', badge: '2' },
      { label: 'My Profile', to: '/student/dashboard#profile', icon: '👤' },
      { label: 'Notifications', to: '/student/dashboard#notifications', icon: '🔔', badge: '5' },
      { label: 'Settings', to: '/student/dashboard#settings', icon: '⚙️' },
    ],
    business: [
      { label: 'Overview', to: '/business/dashboard', icon: '📊' },
      { label: 'My Projects', to: '/business/dashboard#projects', icon: '💼', badge: '8' },
      { label: 'Post a Project', to: '/business/dashboard#post', icon: '➕' },
      { label: 'Applications', to: '/business/dashboard#applications', icon: '📥', badge: '27' },
      { label: 'Talent Discovery', to: '/business/dashboard#talent', icon: '🎯' },
      { label: 'Active Projects', to: '/business/dashboard#active', icon: '⚡', badge: '3' },
      { label: 'Organization Profile', to: '/business/dashboard#profile', icon: '🏢' },
      { label: 'Notifications', to: '/business/dashboard#notifications', icon: '🔔' },
      { label: 'Settings', to: '/business/dashboard#settings', icon: '⚙️' },
    ],
    university: [
      { label: 'Overview', to: '/university/dashboard', icon: '📊' },
      { label: 'Student Verification', to: '/university/dashboard#verification', icon: '🛡️' },
      { label: 'Verified Students', to: '/university/dashboard#students', icon: '🎓', badge: '142' },
      { label: 'Pending Requests', to: '/university/dashboard#requests', icon: '⏳', badge: '9' },
      { label: 'University Profile', to: '/university/dashboard#profile', icon: '🏛️' },
      { label: 'Settings', to: '/university/dashboard#settings', icon: '⚙️' },
    ],
    admin: [
      { label: 'Overview', to: '/admin/dashboard', icon: '📊' },
      { label: 'Users', to: '/admin/dashboard#users', icon: '👥' },
      { label: 'Businesses', to: '/admin/dashboard#businesses', icon: '🏢' },
      { label: 'Universities', to: '/admin/dashboard#universities', icon: '🏛️' },
      { label: 'Projects', to: '/admin/dashboard#projects', icon: '💼' },
      { label: 'Verification', to: '/admin/dashboard#verification', icon: '🛡️' },
      { label: 'Reports', to: '/admin/dashboard#reports', icon: '📈' },
      { label: 'Settings', to: '/admin/dashboard#settings', icon: '⚙️' },
    ],
  };

  const navItems = roleNavItems[role] || roleNavItems.student;

  const roleLabels = {
    student: 'Student Workspace',
    business: 'Client Portal',
    university: 'Verifier Console',
    admin: 'Platform Admin',
  };

  const roleColors = {
    student: 'accent',
    business: 'primary',
    university: 'success',
    admin: 'danger',
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-surface border-r border-line select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-line">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm shadow-sm">
            TG
          </div>
          {isOpen && (
            <div className="flex flex-col">
              <span className="text-base font-bold text-primary tracking-tight">TalentGrid</span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                {role}
              </span>
            </div>
          )}
        </Link>
        {isOpen && (
          <Badge variant={roleColors[role] || 'secondary'} size="sm">
            Phase 1
          </Badge>
        )}
      </div>

      {/* Role Indicator Banner */}
      {isOpen && (
        <div className="px-4 py-3 bg-surface-subtle border-b border-line">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Active Workspace
          </span>
          <span className="text-xs font-bold text-primary">
            {roleLabels[role] || 'Dashboard'}
          </span>
        </div>
      )}

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to || (location.pathname + location.hash) === item.to;
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-accent text-white shadow-sm font-semibold'
                  : 'text-secondary hover:bg-surface-subtle hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <span className="text-sm flex-shrink-0">{item.icon}</span>
                {isOpen && <span className="truncate">{item.label}</span>}
              </div>
              {isOpen && item.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer Role Switcher Shortcuts */}
      {isOpen && (
        <div className="p-3 border-t border-line bg-surface-subtle text-[11px] space-y-1.5">
          <span className="font-semibold text-slate-400 uppercase tracking-wider block text-[10px]">
            Switch Role Preview:
          </span>
          <div className="grid grid-cols-2 gap-1 text-[11px]">
            <Link
              to="/student/dashboard"
              className={`px-2 py-1 rounded text-center border transition-colors ${
                role === 'student' ? 'bg-accent text-white border-accent' : 'bg-surface text-secondary border-line hover:bg-slate-100'
              }`}
            >
              Student
            </Link>
            <Link
              to="/business/dashboard"
              className={`px-2 py-1 rounded text-center border transition-colors ${
                role === 'business' ? 'bg-primary text-white border-primary' : 'bg-surface text-secondary border-line hover:bg-slate-100'
              }`}
            >
              Business
            </Link>
            <Link
              to="/university/dashboard"
              className={`px-2 py-1 rounded text-center border transition-colors ${
                role === 'university' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-surface text-secondary border-line hover:bg-slate-100'
              }`}
            >
              University
            </Link>
            <Link
              to="/admin/dashboard"
              className={`px-2 py-1 rounded text-center border transition-colors ${
                role === 'admin' ? 'bg-red-600 text-white border-red-600' : 'bg-surface text-secondary border-line hover:bg-slate-100'
              }`}
            >
              Admin
            </Link>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:block flex-shrink-0 transition-all duration-200 ${
          isOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="h-screen sticky top-0">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm"
          onClick={onCloseMobile}
        >
          <div
            className="w-72 h-full bg-surface shadow-modal animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

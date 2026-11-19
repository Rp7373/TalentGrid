import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../common/Button';
import NotificationBell from '../common/NotificationBell';
import useAuth from '../../hooks/useAuth';

export default function Navbar({ onOpenHealthModal }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Marketplace', to: '/projects' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'For Businesses', to: '/#businesses' },
    { label: 'For Universities', to: '/#universities' },
    { label: 'About', to: '/about' },
  ];

  const roleDashboard = user ? `/${user.role}/dashboard` : '/student/dashboard';

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors bg-white ${
        isScrolled ? 'border-b border-slate-200 shadow-sm' : 'border-b border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
              TG
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-slate-800 leading-none">
                TalentGrid
              </span>
              <span className="text-[11px] text-slate-500 font-medium tracking-wide">
                University Talent Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`px-3 py-1.5 rounded-md text-xs lg:text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-blue-600 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Auth CTAs & Status Pill */}
          <div className="hidden md:flex items-center gap-3">
            {onOpenHealthModal && (
              <button
                type="button"
                onClick={onOpenHealthModal}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
                title="System Connectivity Check"
              >
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>API Status</span>
              </button>
            )}

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <Link to={roleDashboard}>
                  <Button variant="outline" size="sm">
                    Dashboard ({user.name.split(' ')[0]})
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Log In
                  </Button>
                </Link>

                <Link to="/register/student">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            {onOpenHealthModal && (
              <button
                type="button"
                onClick={onOpenHealthModal}
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
                aria-label="API Status"
              >
                <span className="w-2 h-2 rounded-full bg-green-500 block" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-5 space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            {isAuthenticated && user ? (
              <div className="space-y-2">
                <Link
                  to={roleDashboard}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full"
                >
                  <Button variant="primary" size="md" className="w-full">
                    Go to {user.role} Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full"
                >
                  <Button variant="outline" size="md" className="w-full">
                    Log In
                  </Button>
                </Link>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <Link to="/register/student" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="secondary" size="sm" className="w-full text-xs px-1">
                      Student
                    </Button>
                  </Link>
                  <Link to="/register/business" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="secondary" size="sm" className="w-full text-xs px-1">
                      Business
                    </Button>
                  </Link>
                  <Link to="/register/university" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="secondary" size="sm" className="w-full text-xs px-1">
                      University
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

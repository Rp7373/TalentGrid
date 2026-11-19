import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-primary text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Column 1: Brand Info */}
          <div className="col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold text-base shadow-sm">
                TG
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                TalentGrid
              </span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Where Talent Meets Opportunity. A university–industry freelance and short-term project collaboration marketplace.
            </p>
            <div className="pt-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-400">Academic Project Context:</span>
              <p>Lovely Professional University • CAP646 MCA Capstone</p>
            </div>
          </div>

          {/* Column 2: Platform */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/#opportunities" className="hover:text-white transition-colors">
                  Explore Projects
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/#features" className="hover:text-white transition-colors">
                  Key Features
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Platform
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: For Stakeholders */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Stakeholders
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/register/student" className="hover:text-white transition-colors">
                  For Students & Freelancers
                </Link>
              </li>
              <li>
                <Link to="/register/business" className="hover:text-white transition-colors">
                  For Businesses & Clients
                </Link>
              </li>
              <li>
                <Link to="/register/university" className="hover:text-white transition-colors">
                  For University Verifiers
                </Link>
              </li>
              <li>
                <Link to="/student/dashboard" className="hover:text-white transition-colors">
                  Student Dashboard Demo
                </Link>
              </li>
              <li>
                <Link to="/business/dashboard" className="hover:text-white transition-colors">
                  Business Dashboard Demo
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Legal */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Contact & Trust
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="text-slate-400">
                <span className="block text-[11px] text-slate-500">Contact Inquiries:</span>
                contact@talentgrid.internal
              </li>
              <li className="text-slate-400">
                <span className="block text-[11px] text-slate-500">Support Desk:</span>
                support@talentgrid.internal
              </li>
              <li className="pt-2">
                <Link to="/about#privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/about#terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            TalentGrid © 2026. All rights reserved. Built with the MERN stack.
          </p>
          <div className="flex items-center gap-6">
            <span>Phase 1 Frontend Foundation</span>
            <span>Demonstration Environment</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

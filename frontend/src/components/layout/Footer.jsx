import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                TG
              </div>
              <span className="text-lg font-bold text-white">
                TalentGrid
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Where Talent Meets Opportunity. A project-based university marketplace connecting students, universities, and businesses.
            </p>
            <div className="pt-2 text-xs text-slate-400">
              <span className="font-semibold text-slate-300 block">Academic Context:</span>
              <span>Lovely Professional University • MCA Capstone</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/#opportunities" className="hover:text-white transition-colors">
                  Explore Opportunities
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/#features" className="hover:text-white transition-colors">
                  Core Features
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Platform
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Stakeholders */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              For Stakeholders
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/register/student" className="hover:text-white transition-colors">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/register/business" className="hover:text-white transition-colors">
                  Business Registration
                </Link>
              </li>
              <li>
                <Link to="/register/university" className="hover:text-white transition-colors">
                  University Registration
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

          {/* Column 4: Contact & Project Info */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Project Support
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <span className="text-slate-500 block text-[11px]">Contact Email:</span>
                contact@talentgrid.local
              </li>
              <li>
                <span className="text-slate-500 block text-[11px]">Technology Stack:</span>
                React, Node.js, Express, MongoDB
              </li>
              <li className="pt-1">
                <Link to="/about" className="text-blue-400 hover:underline">
                  View Development Log →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            TalentGrid © 2026. MERN Stack University Capstone Project.
          </p>
          <div className="flex items-center gap-4">
            <span>Clean Architecture</span>
            <span>University Demonstration</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

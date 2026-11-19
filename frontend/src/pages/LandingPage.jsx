import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Card from '../components/common/Card';
import Modal from '../components/common/Modal';
import { checkHealth } from '../services/api';

export default function LandingPage() {
  const [healthModalOpen, setHealthModalOpen] = useState(false);
  const [healthStatus, setHealthStatus] = useState('idle'); // 'idle' | 'checking' | 'success' | 'failed'
  const [healthData, setHealthData] = useState(null);
  const [healthError, setHealthError] = useState('');

  const runHealthCheck = async () => {
    setHealthStatus('checking');
    setHealthError('');
    try {
      const data = await checkHealth();
      setHealthData(data);
      setHealthStatus('success');
    } catch (err) {
      setHealthError(err.message || 'Failed to reach API server');
      setHealthStatus('failed');
    }
  };

  useEffect(() => {
    if (healthModalOpen && healthStatus === 'idle') {
      runHealthCheck();
    }
  }, [healthModalOpen, healthStatus]);

  return (
    <div className="min-h-screen bg-surface-subtle flex flex-col font-sans">
      {/* Section A: Sticky Navbar */}
      <Navbar onOpenHealthModal={() => setHealthModalOpen(true)} />

      {/* Section B: Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-surface-subtle to-slate-50 border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Hero Column */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-subtle border border-accent/20 text-accent text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span>Next-Generation Project & Freelance Marketplace</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-primary leading-[1.15]">
                Where Talent Meets{' '}
                <span className="text-accent underline decoration-accent/30 decoration-wavy">
                  Opportunity.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-secondary-light leading-relaxed max-w-2xl">
                Connect with businesses, discover real-world projects, and turn your skills into meaningful opportunities. TalentGrid brings students, professionals and organizations together through a trusted, university-verified collaboration ecosystem.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/#opportunities">
                  <Button variant="primary" size="lg" rightIcon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  }>
                    Explore Opportunities
                  </Button>
                </Link>

                <Link to="/register/business">
                  <Button variant="outline" size="lg">
                    Hire Talent
                  </Button>
                </Link>

                <button
                  type="button"
                  onClick={() => setHealthModalOpen(true)}
                  className="text-xs font-medium text-slate-500 hover:text-accent underline ml-2 transition-colors"
                >
                  Inspect API Health
                </button>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-6 border-t border-line/80 flex flex-wrap items-center gap-6 text-xs text-secondary-light">
                <div className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>University Verified Students</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Zero Commission Hidden Fees</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Milestone Collaboration</span>
                </div>
              </div>
            </div>

            {/* Right Hero Column: SaaS Mockup Cards */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none space-y-4">
                {/* Active Project Card */}
                <div className="bg-surface rounded-2xl border border-line p-5 shadow-dropdown transform hover:-translate-y-1 transition-transform">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant="accent" size="sm">Freelance Project</Badge>
                      <h4 className="mt-2 text-base font-bold text-primary">
                        Build University Event Web App
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">InnovateTech Pvt. Ltd. • Verified Business</p>
                    </div>
                    <span className="text-sm font-bold text-accent">₹25,000</span>
                  </div>

                  <p className="mt-3 text-xs text-slate-600 line-clamp-2">
                    Develop a full-stack event registration and attendance tracking application for campus symposiums.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge variant="secondary" size="sm">React</Badge>
                    <Badge variant="secondary" size="sm">Node.js</Badge>
                    <Badge variant="secondary" size="sm">MongoDB</Badge>
                  </div>

                  <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs text-slate-500">
                    <span>⏳ 4 Weeks Duration</span>
                    <span className="text-accent font-semibold">25 Applicants</span>
                  </div>
                </div>

                {/* Overlapping Talent Verification Card */}
                <div className="bg-surface rounded-2xl border border-line p-4 shadow-card ml-6 sm:ml-10 border-l-4 border-l-emerald-500">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                      AP
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-primary truncate">Ananya Patel</span>
                        <Badge variant="success" size="sm" dot>Verified Student</Badge>
                      </div>
                      <p className="text-xs text-slate-500">Lovely Professional University • MCA</p>
                    </div>
                  </div>
                  <div className="mt-3 text-[11px] text-slate-600 bg-surface-subtle p-2 rounded-lg flex items-center justify-between">
                    <span>Task Status: <strong>In Progress</strong></span>
                    <span className="text-emerald-600 font-semibold">Milestone 1 Approved</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section C: Platform Statistics */}
      <section className="py-12 bg-surface border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-8">
            Platform Overview • Verified Demonstration Metrics
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            <div className="p-4 rounded-xl bg-surface-subtle border border-line/60">
              <div className="text-3xl lg:text-4xl font-extrabold text-primary">5,200+</div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-secondary-light">Talented Individuals</div>
            </div>

            <div className="p-4 rounded-xl bg-surface-subtle border border-line/60">
              <div className="text-3xl lg:text-4xl font-extrabold text-accent">810+</div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-secondary-light">Businesses & Clients</div>
            </div>

            <div className="p-4 rounded-xl bg-surface-subtle border border-line/60">
              <div className="text-3xl lg:text-4xl font-extrabold text-emerald-600">120+</div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-secondary-light">Universities Enrolled</div>
            </div>

            <div className="p-4 rounded-xl bg-surface-subtle border border-line/60">
              <div className="text-3xl lg:text-4xl font-extrabold text-indigo-700">3,400+</div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-secondary-light">Projects Completed</div>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-slate-400 italic">
            *Figures reflect sample UI presentation values for academic demonstration purposes.
          </p>
        </div>
      </section>

      {/* Section D: How TalentGrid Works */}
      <section id="how-it-works" className="py-16 sm:py-24 bg-surface-subtle border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="accent" size="sm">Simple 3-Step Process</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-primary">
              How TalentGrid Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-secondary-light">
              From discovery to collaborative delivery, TalentGrid provides a structured, transparent pipeline for all participants.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card padding="lg" className="border-t-4 border-t-accent">
              <div className="w-12 h-12 rounded-xl bg-accent-subtle text-accent font-bold flex items-center justify-center text-lg mb-5">
                01
              </div>
              <h3 className="text-lg font-bold text-primary mb-2">
                1. Discover Opportunities
              </h3>
              <p className="text-sm text-secondary-light leading-relaxed">
                Browse curated project listings filtered by skill category, compensation budget, and project duration. Explore verified briefs matching your exact expertise.
              </p>
            </Card>

            <Card padding="lg" className="border-t-4 border-t-primary">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-primary font-bold flex items-center justify-center text-lg mb-5">
                02
              </div>
              <h3 className="text-lg font-bold text-primary mb-2">
                2. Connect with Businesses
              </h3>
              <p className="text-sm text-secondary-light leading-relaxed">
                Submit structured proposals with realistic timelines. Businesses review verified student profiles and credentials without recruiter clutter.
              </p>
            </Card>

            <Card padding="lg" className="border-t-4 border-t-emerald-500">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center text-lg mb-5">
                03
              </div>
              <h3 className="text-lg font-bold text-primary mb-2">
                3. Collaborate and Grow
              </h3>
              <p className="text-sm text-secondary-light leading-relaxed">
                Work inside a dedicated collaboration workspace with clear task boards, milestones, and deliverable reviews to build lasting industry credibility.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Section E: For Students and Professionals */}
      <section id="opportunities" className="py-16 sm:py-20 bg-surface border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <Badge variant="accent" size="sm">For Students & Freelancers</Badge>
              <h2 className="text-3xl font-bold tracking-tight text-primary">
                Turn Practical Skills into Verified Experience
              </h2>
              <p className="text-sm text-secondary-light leading-relaxed">
                Stop submitting applications into a void. TalentGrid gives students and early-career professionals direct access to defined, paid client projects with institutional trust.
              </p>

              <ul className="space-y-3 pt-2 text-sm text-secondary">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">✓</span>
                  <span><strong>Discover Project Opportunities:</strong> Filter by technology stack, budget, and work type.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">✓</span>
                  <span><strong>Showcase Skills & Portfolios:</strong> Display verified education badges and code repositories.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">✓</span>
                  <span><strong>Build Credibility:</strong> Retain permanent collaborative engagement records and verified reviews.</span>
                </li>
              </ul>

              <div className="pt-4">
                <Link to="/register/student">
                  <Button variant="primary" size="md">
                    Join as a Student or Professional
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Card className="bg-slate-900 text-white p-6 shadow-dropdown border-slate-800">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <span className="text-xs uppercase font-semibold text-slate-400">Sample Opportunity</span>
                  <Badge variant="success" size="sm">Verified Client</Badge>
                </div>
                <div className="py-4 space-y-3">
                  <h4 className="text-lg font-bold text-white">Full-Stack AI Screening Tool (MVP)</h4>
                  <p className="text-xs text-slate-300">
                    ByteLabs is seeking a junior/student developer to implement responsive search interfaces and REST API integrations with Python backend services.
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-800/60 p-3 rounded-lg">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Budget</span>
                      <span className="font-semibold text-emerald-400">₹30,000 INR</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Timeline</span>
                      <span className="font-semibold text-white">3 Weeks</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-slate-400">18 Applications Received</span>
                  <Link to="/student/dashboard">
                    <Button variant="outline" size="sm" className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700">
                      View Demo Flow
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Section F: For Businesses */}
      <section id="businesses" className="py-16 sm:py-20 bg-surface-subtle border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <Card className="p-6">
                <Card.Header>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-xs">
                      IT
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-primary">InnovateTech Pvt. Ltd.</h4>
                      <p className="text-[11px] text-slate-500">Active Organization Portal</p>
                    </div>
                  </div>
                  <Badge variant="accent" size="sm">Employer View</Badge>
                </Card.Header>
                <Card.Body className="space-y-3">
                  <div className="flex items-center justify-between text-xs py-1 border-b border-line">
                    <span className="text-slate-500">Published Projects:</span>
                    <span className="font-bold text-primary">8 Active Listings</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1 border-b border-line">
                    <span className="text-slate-500">Total Applicants:</span>
                    <span className="font-bold text-accent">27 Candidates</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1">
                    <span className="text-slate-500">In Collaboration:</span>
                    <span className="font-bold text-emerald-600">2 Ongoing Contracts</span>
                  </div>
                </Card.Body>
                <Card.Footer>
                  <Link to="/business/dashboard" className="w-full">
                    <Button variant="outline" size="sm" className="w-full">
                      Explore Business Dashboard Demo
                    </Button>
                  </Link>
                </Card.Footer>
              </Card>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
              <Badge variant="primary" size="sm">For Businesses & Clients</Badge>
              <h2 className="text-3xl font-bold tracking-tight text-primary">
                Hire Verified Talent Without Recruitment Friction
              </h2>
              <p className="text-sm text-secondary-light leading-relaxed">
                Connect directly with capable students and independent specialists. Define project deliverables, review structured proposals, and track work progress with milestone assurance.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-3 bg-surface rounded-xl border border-line">
                  <h4 className="text-xs font-bold text-primary mb-1">Publish Requirements</h4>
                  <p className="text-[11px] text-slate-500">Specify precise skills, timelines, and budgets in INR.</p>
                </div>
                <div className="p-3 bg-surface rounded-xl border border-line">
                  <h4 className="text-xs font-bold text-primary mb-1">Structured Applications</h4>
                  <p className="text-[11px] text-slate-500">Review proposals with enforced single-application integrity.</p>
                </div>
                <div className="p-3 bg-surface rounded-xl border border-line">
                  <h4 className="text-xs font-bold text-primary mb-1">Tenant Data Isolation</h4>
                  <p className="text-[11px] text-slate-500">Manage organizational members with role-based scoping.</p>
                </div>
                <div className="p-3 bg-surface rounded-xl border border-line">
                  <h4 className="text-xs font-bold text-primary mb-1">Collaboration Workspace</h4>
                  <p className="text-[11px] text-slate-500">Assign tasks and track milestones on a shared board.</p>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/register/business">
                  <Button variant="primary" size="md">
                    Register Your Business
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section G: For Universities */}
      <section id="universities" className="py-16 sm:py-20 bg-surface border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
          <Badge variant="secondary" size="sm">For Universities & Institutions</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-primary">
            Empower Students with Verified Industry Exposure
          </h2>
          <p className="mt-3 text-sm text-secondary-light max-w-2xl mx-auto">
            Universities participate as trusted verification authorities. Confirm student enrollment without becoming party to private contracts or managing external recruitment.
          </p>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <Card padding="md">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-accent flex items-center justify-center font-bold text-sm mb-3">
                🎓
              </div>
              <h4 className="text-sm font-bold text-primary mb-1">Verify Affiliations</h4>
              <p className="text-xs text-secondary-light">
                Review and approve enrollment proof from authenticated institutional dashboards.
              </p>
            </Card>

            <Card padding="md">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-accent flex items-center justify-center font-bold text-sm mb-3">
                🏛️
              </div>
              <h4 className="text-sm font-bold text-primary mb-1">Institutional Credibility</h4>
              <p className="text-xs text-secondary-light">
                Showcase student competencies and build strong industry ties with transparent records.
              </p>
            </Card>

            <Card padding="md">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-accent flex items-center justify-center font-bold text-sm mb-3">
                📈
              </div>
              <h4 className="text-sm font-bold text-primary mb-1">Practical Learning</h4>
              <p className="text-xs text-secondary-light">
                Support academic coursework with authentic project-based industry collaboration.
              </p>
            </Card>
          </div>

          <div className="mt-8 flex justify-center gap-4">
            <Link to="/register/university">
              <Button variant="secondary" size="md">
                Register as University Verifier
              </Button>
            </Link>
            <Link to="/university/dashboard">
              <Button variant="outline" size="md">
                View Verifier Dashboard Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Section H: Why TalentGrid? */}
      <section id="features" className="py-16 sm:py-24 bg-surface-subtle border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="accent" size="sm">Core Advantages</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-primary">
              Why Choose TalentGrid?
            </h2>
            <p className="mt-2 text-sm text-secondary-light">
              Engineered to replace fragmented emails and unverified freelance boards with trust and structure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card padding="md">
              <h4 className="text-sm font-bold text-primary mb-1 flex items-center gap-2">
                <span className="text-emerald-500">🛡️</span> Verified Talent
              </h4>
              <p className="text-xs text-secondary-light leading-relaxed">
                Institutional credentials verified by university representatives give businesses high confidence in applicant identities.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-primary mb-1 flex items-center gap-2">
                <span className="text-accent">📋</span> Project-Based Opportunities
              </h4>
              <p className="text-xs text-secondary-light leading-relaxed">
                Defined deliverables, clear milestone scopes, and set budgets tailored for short-term and freelance project requirements.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-primary mb-1 flex items-center gap-2">
                <span className="text-amber-500">⚖️</span> Transparent Applications
              </h4>
              <p className="text-xs text-secondary-light leading-relaxed">
                Enforced single-application constraints per project prevent proposal spamming and preserve review quality.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-primary mb-1 flex items-center gap-2">
                <span className="text-indigo-600">🤝</span> Industry Collaboration
              </h4>
              <p className="text-xs text-secondary-light leading-relaxed">
                Integrated collaborative workspaces link clients and developers with tasks, milestones, and status oversight.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-primary mb-1 flex items-center gap-2">
                <span className="text-primary">🔍</span> Skill-Based Discovery
              </h4>
              <p className="text-xs text-secondary-light leading-relaxed">
                Fast indexing by technology tags, project categories, and budget ranges enables quick discovery of compatible matches.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-primary mb-1 flex items-center gap-2">
                <span className="text-rose-500">🔒</span> Modern Security
              </h4>
              <p className="text-xs text-secondary-light leading-relaxed">
                Role-based authorization enforced on the backend, password hashing, and clean tenant-isolated data partitions.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Section I: Call to Action */}
      <section className="py-16 sm:py-20 bg-primary text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Ready to Connect Talent with Opportunity?
          </h2>
          <p className="text-base text-slate-300 max-w-2xl mx-auto">
            Join thousands of students, early-career specialists, and forward-thinking businesses collaborating on TalentGrid.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link to="/register/student">
              <Button variant="primary" size="lg">
                Join as Student / Freelancer
              </Button>
            </Link>
            <Link to="/register/business">
              <Button variant="outline" size="lg" className="bg-transparent text-white border-slate-600 hover:bg-slate-800">
                Register as Business
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Section J: Footer */}
      <Footer />

      {/* API Health Check Diagnostic Modal (Phase 0 Retained Feature) */}
      <Modal
        isOpen={healthModalOpen}
        onClose={() => setHealthModalOpen(false)}
        title="TalentGrid System Connectivity Status"
        description="Live backend API diagnostic tool running native Fetch requests against GET /api/health."
        footer={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={runHealthCheck}
              disabled={healthStatus === 'checking'}
            >
              Run Test Again
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setHealthModalOpen(false)}
            >
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {healthStatus === 'checking' && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-3">
              <svg className="animate-spin h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <div className="text-xs">
                <span className="font-semibold block">Contacting Express server...</span>
                <span>Pinging http://localhost:5000/api/health</span>
              </div>
            </div>
          )}

          {healthStatus === 'success' && healthData && (
            <div className="space-y-3">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2 text-xs">
                <span className="font-bold">✓ Connected:</span>
                <span>Express REST API responded with status 200 OK</span>
              </div>
              <div className="p-3 bg-slate-900 rounded-xl font-mono text-xs text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Server Status:</span>
                  <span className="text-emerald-400 font-bold">{healthData.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Environment:</span>
                  <span className="text-indigo-300">{healthData.environment}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Uptime:</span>
                  <span>{healthData.uptime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Database Driver:</span>
                  <span className="text-amber-400">{healthData.database}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Timestamp:</span>
                  <span className="text-slate-400">{healthData.timestamp}</span>
                </div>
              </div>
            </div>
          )}

          {healthStatus === 'failed' && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 space-y-2 text-xs">
              <p className="font-bold">❌ Connection Failed:</p>
              <p className="font-mono text-[11px] text-rose-700">{healthError}</p>
              <p className="text-slate-600 pt-1">
                To test live connectivity, ensure the Express backend is running on port 5000:
                <code className="block mt-1 p-1 bg-slate-100 rounded text-slate-800">
                  cd server && npm start
                </code>
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

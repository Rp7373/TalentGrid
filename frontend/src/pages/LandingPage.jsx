import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Card from '../components/common/Card';
import Modal from '../components/common/Modal';
import ProjectCard from '../components/projects/ProjectCard';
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
      setHealthError(err.message || 'Failed to reach API backend');
      setHealthStatus('failed');
    }
  };

  useEffect(() => {
    if (healthModalOpen && healthStatus === 'idle') {
      runHealthCheck();
    }
  }, [healthModalOpen, healthStatus]);

  const sampleFeaturedProjects = [
    {
      id: 'p1',
      title: 'University Event Registration Web Portal',
      client: 'InnovateTech Solutions Pvt. Ltd.',
      budget: '₹25,000',
      duration: '4 Weeks',
      skills: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'],
      applicants: 18,
      description: 'Build an event check-in, ticketing, and registration portal with responsive dashboards and QR attendance validation.',
    },
    {
      id: 'p2',
      title: 'Inventory & Billing Dashboard',
      client: 'RetailHub Systems',
      budget: '₹20,000',
      duration: '3 Weeks',
      skills: ['React', 'Express', 'REST API', 'Charts'],
      applicants: 12,
      description: 'Develop clean inventory tracking views with stock alerts, tabular filters, and summary invoice generation.',
    },
    {
      id: 'p3',
      title: 'AI Candidate Screening Tool (MVP)',
      client: 'ByteLabs AI',
      budget: '₹30,000',
      duration: '3 Weeks',
      skills: ['Python', 'React UI', 'Tailwind CSS'],
      applicants: 24,
      description: 'Design interactive candidate evaluation cards connecting to Python-based resume screening endpoints.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* 1. Navbar */}
      <Navbar onOpenHealthModal={() => setHealthModalOpen(true)} />

      {/* 2. Hero Section */}
      <section className="bg-white border-b border-slate-200 py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <span>University–Industry Project Collaboration Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Where Talent Meets{' '}
                <span className="text-blue-600 underline decoration-blue-200">
                  Opportunity.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Connect with businesses, discover real-world projects, and turn your skills into meaningful opportunities. TalentGrid brings students, professionals and organizations together.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="#opportunities">
                  <Button variant="primary" size="lg">
                    Explore Opportunities
                  </Button>
                </a>

                <Link to="/register/business">
                  <Button variant="outline" size="lg">
                    Hire Talent
                  </Button>
                </Link>

                <button
                  type="button"
                  onClick={() => setHealthModalOpen(true)}
                  className="text-xs font-medium text-slate-500 hover:text-blue-600 underline ml-2 transition-colors"
                >
                  Inspect API Health
                </button>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-6 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>University Verified Students</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>Direct Milestone Collaboration</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>Role-Based Access Control</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-50 rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                      TG
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Verified Marketplace</h4>
                      <p className="text-[11px] text-slate-500">Active Campus Demonstrator</p>
                    </div>
                  </div>
                  <Badge variant="success" size="sm" dot>Active Live</Badge>
                </div>

                <div className="space-y-3">
                  <div className="bg-white p-3 rounded-md border border-slate-200 shadow-sm flex items-start justify-between">
                    <div>
                      <span className="text-xs font-semibold text-blue-600">Featured Scope</span>
                      <h5 className="text-sm font-bold text-slate-800 mt-0.5">Event Management System</h5>
                      <p className="text-[11px] text-slate-500">InnovateTech • 4 Weeks</p>
                    </div>
                    <span className="text-sm font-bold text-blue-600 font-mono">₹25,000</span>
                  </div>

                  <div className="bg-white p-3 rounded-md border border-slate-200 shadow-sm flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                      AP
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 truncate">Ananya Patel</span>
                        <Badge variant="success" size="sm">Verified Student</Badge>
                      </div>
                      <p className="text-[11px] text-slate-500">Lovely Professional University • MCA</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-between text-xs text-slate-500 border-t border-slate-200">
                  <span>Open Projects: <strong className="text-slate-800">84 Active</strong></span>
                  <span>Students: <strong className="text-slate-800">5,200+ Enrolled</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. About TalentGrid */}
      <section id="about" className="py-14 bg-slate-100 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <Badge variant="primary" size="sm">About Platform</Badge>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              About TalentGrid
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              TalentGrid is a dedicated university–industry project marketplace designed to connect students and professionals with organizations seeking capable talent for real-world project engagements.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <Card padding="md" className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-blue-600">5,200+</div>
              <div className="text-xs font-medium text-slate-600 mt-1">Students & Freelancers</div>
            </Card>

            <Card padding="md" className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-blue-800">810+</div>
              <div className="text-xs font-medium text-slate-600 mt-1">Verified Businesses</div>
            </Card>

            <Card padding="md" className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-green-600">120+</div>
              <div className="text-xs font-medium text-slate-600 mt-1">Participating Universities</div>
            </Card>

            <Card padding="md" className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-800">3,400+</div>
              <div className="text-xs font-medium text-slate-600 mt-1">Projects Delivered</div>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. How TalentGrid Works */}
      <section id="how-it-works" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="primary" size="sm">Simple Process</Badge>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              How TalentGrid Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              A transparent, straightforward 3-step workflow from discovery to completion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card padding="lg" className="border-t-4 border-t-blue-600">
              <div className="w-10 h-10 rounded-md bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-base mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                1. Discover & Apply
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Students browse verified projects categorized by required skills, duration, and budget. Submit clean proposals with proposed timelines.
              </p>
            </Card>

            <Card padding="lg" className="border-t-4 border-t-blue-800">
              <div className="w-10 h-10 rounded-md bg-blue-50 text-blue-800 font-bold flex items-center justify-center text-base mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                2. Review & Connect
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Businesses inspect structured applicant profiles with university verification status. Select the best candidate without recruitment delays.
              </p>
            </Card>

            <Card padding="lg" className="border-t-4 border-t-green-600">
              <div className="w-10 h-10 rounded-md bg-green-50 text-green-700 font-bold flex items-center justify-center text-base mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                3. Deliver & Verify
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Collaborate inside milestone-driven workspaces. Deliver tasks, receive verified ratings, and build an auditable professional track record.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. Student Benefits Section & Featured Opportunities */}
      <section id="opportunities" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="primary" size="sm">For Students & Freelancers</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                Turn Classwork into Real Client Portfolios
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Build real-world experience before graduation. Work on well-defined projects with transparent payments and institutional validation.
              </p>

              <div className="space-y-2.5 pt-1 text-xs text-slate-700">
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">✓</span>
                  <span><strong>Verified Credibility:</strong> University-endorsed badge displayed on all proposals.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">✓</span>
                  <span><strong>Zero Hidden Fees:</strong> Complete transparency in project bids and deliverables.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">✓</span>
                  <span><strong>Skill Recognition:</strong> Receive permanent platform ratings upon milestone completion.</span>
                </div>
              </div>

              <div className="pt-3">
                <Link to="/register/student">
                  <Button variant="primary" size="md">
                    Register as a Student
                  </Button>
                </Link>
              </div>
            </div>

            {/* Featured Project Cards Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sampleFeaturedProjects.slice(0, 2).map((proj) => (
                <ProjectCard
                  key={proj.id}
                  project={proj}
                  onApply={() => {
                    setHealthModalOpen(true);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Business Benefits Section */}
      <section id="businesses" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <Card padding="lg" className="border-l-4 border-l-blue-800">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">InnovateTech Pvt. Ltd.</h4>
                    <p className="text-xs text-slate-500">Business Management Portal</p>
                  </div>
                  <Badge variant="secondary" size="sm">Employer View</Badge>
                </div>
                <div className="py-4 space-y-3 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Active Listings:</span>
                    <span className="font-bold text-slate-800">8 Projects</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Received Applications:</span>
                    <span className="font-bold text-blue-600">27 Candidates</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">In Collaboration:</span>
                    <span className="font-bold text-green-600">2 Ongoing Tasks</span>
                  </div>
                </div>
                <Link to="/business/dashboard" className="block pt-2">
                  <Button variant="outline" size="sm" className="w-full">
                    View Business Dashboard Demo →
                  </Button>
                </Link>
              </Card>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
              <Badge variant="secondary" size="sm">For Businesses & Startups</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                Hire Verified Capabilities, Not Keyword Resumes
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Connect directly with motivated university students ready to contribute to real-world codebases. Post scopes in minutes and evaluate verified student credentials.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-1">Clear Project Scopes</h4>
                  <p className="text-slate-500">Define requirements, timelines, and budgets in INR.</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-1">Single Application Rule</h4>
                  <p className="text-slate-500">Eliminates spam proposals for higher review quality.</p>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/register/business">
                  <Button variant="secondary" size="md">
                    Register Your Business
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. University Benefits Section */}
      <section id="universities" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <Badge variant="success" size="sm">For Universities & Colleges</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Empower Students with Institutional Verification
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            Universities act as trusted verification authorities. Review student enrollment proofs and grant verification badges without commercial liability.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 text-left">
            <Card padding="md">
              <div className="w-8 h-8 rounded-md bg-green-50 text-green-700 font-bold flex items-center justify-center text-sm mb-3">
                🎓
              </div>
              <h4 className="text-sm font-bold text-slate-800 mb-1">Verify Enrollment</h4>
              <p className="text-xs text-slate-600">
                Authorized faculty review student ID proofs and certify active student enrollment.
              </p>
            </Card>

            <Card padding="md">
              <div className="w-8 h-8 rounded-md bg-green-50 text-green-700 font-bold flex items-center justify-center text-sm mb-3">
                🏛️
              </div>
              <h4 className="text-sm font-bold text-slate-800 mb-1">Institutional Audit</h4>
              <p className="text-xs text-slate-600">
                Track verified students and maintain auditable verification records.
              </p>
            </Card>

            <Card padding="md">
              <div className="w-8 h-8 rounded-md bg-green-50 text-green-700 font-bold flex items-center justify-center text-sm mb-3">
                📈
              </div>
              <h4 className="text-sm font-bold text-slate-800 mb-1">Career Outcomes</h4>
              <p className="text-xs text-slate-600">
                Support academic coursework with verifiable project collaborations with external industry partners.
              </p>
            </Card>
          </div>

          <div className="pt-6 flex justify-center gap-3">
            <Link to="/register/university">
              <Button variant="primary" size="md">
                Register as University Verifier
              </Button>
            </Link>
            <Link to="/university/dashboard">
              <Button variant="outline" size="md">
                Open Verifier Console Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Features Section */}
      <section id="features" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="primary" size="sm">Architecture & Features</Badge>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Why Choose TalentGrid?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Engineered with clean separation of concerns, robust security, and reliable MERN stack technologies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card padding="md">
              <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                <span className="text-blue-600">🛡️</span> Verified Credentials
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                University verifiers certify student identities, ensuring high confidence for participating businesses.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                <span className="text-blue-600">📋</span> Structured Projects
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Defined deliverables, realistic timelines, and clear budgets tailored for project-based milestones.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                <span className="text-blue-600">⚖️</span> Anti-Spam Integrity
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Enforced single-application constraints per project prevent duplicate proposals and preserve review quality.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                <span className="text-blue-600">👥</span> 4 Role-Based Workspaces
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dedicated interfaces for Students, Businesses, Universities, and Platform Administrators.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                <span className="text-blue-600">🔍</span> Fast Skill Discovery
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Search projects by technology stack, compensation, and duration to quickly find suitable work.
              </p>
            </Card>

            <Card padding="md">
              <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                <span className="text-blue-600">🔒</span> Clean MERN Architecture
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                React single-page application communicating with an Express REST API and MongoDB Atlas database.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 9. Call-To-Action (CTA) Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl font-extrabold text-white">
            Ready to Connect Talent with Opportunity?
          </h2>
          <p className="text-base text-blue-100 max-w-2xl mx-auto">
            Get started today. Whether you are looking for real projects or hiring capable talent, TalentGrid provides the verified platform you need.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link to="/register/student">
              <Button variant="secondary" size="lg" className="bg-white text-blue-700 hover:bg-slate-100 focus:ring-white">
                Join as Student
              </Button>
            </Link>
            <Link to="/register/business">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-blue-700">
                Register as Business
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <Footer />

      {/* Diagnostic API Status Modal */}
      <Modal
        isOpen={healthModalOpen}
        onClose={() => setHealthModalOpen(false)}
        title="TalentGrid API System Status"
        description="Frontend connectivity probe querying GET /api/health with the native Fetch API."
        footer={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={runHealthCheck}
              disabled={healthStatus === 'checking'}
            >
              Test Again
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
            <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              <span>Contacting backend server at {import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/health...</span>
            </div>
          )}

          {healthStatus === 'success' && healthData && (
            <div className="space-y-2">
              <div className="p-3 bg-green-50 border border-green-200 rounded-md text-green-800 text-xs font-semibold">
                ✓ Connected: Express REST API responded with status 200 OK
              </div>
              <div className="p-3 bg-slate-900 rounded-md font-mono text-xs text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-green-400 font-bold">{healthData.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Message:</span>
                  <span>{healthData.message}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Environment:</span>
                  <span>{healthData.environment}</span>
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
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-800 space-y-1 text-xs">
              <p className="font-bold">Connection Failed:</p>
              <p className="font-mono text-[11px] text-red-700">{healthError}</p>
              <p className="text-slate-600 pt-1">
                To test live connectivity, ensure the Express backend is running on port 5000:
                <code className="block mt-1 p-1 bg-slate-100 rounded text-slate-800 font-mono">
                  npm --prefix backend run dev
                </code>
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

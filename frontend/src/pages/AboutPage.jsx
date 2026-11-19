import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <div className="space-y-3 mb-8">
          <Badge variant="primary" size="sm">Academic Capstone</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            About TalentGrid Platform
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            TalentGrid connects university students, educational institutions, and businesses through a structured project-based collaboration marketplace engineered using the MERN stack.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card padding="md">
            <h3 className="font-bold text-slate-900 text-sm mb-1">Academic Context</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Developed as part of the MCA Master of Computer Applications capstone project (CAP646) at Lovely Professional University.
            </p>
          </Card>
          <Card padding="md">
            <h3 className="font-bold text-slate-900 text-sm mb-1">Architecture</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Modular monolithic architecture with clean domain separation between Express REST API endpoints and a React frontend.
            </p>
          </Card>
          <Card padding="md">
            <h3 className="font-bold text-slate-900 text-sm mb-1">Institutional Verification</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Independent university faculty verifiers certify student enrollment to establish trust for participating business employers.
            </p>
          </Card>
        </div>

        {/* Master Roadmap Progression */}
        <Card padding="lg" className="mb-10">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Project Development Roadmap</h2>
          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-800">Phase 0: Project Foundation</span>
              <Badge variant="success" size="sm">Completed & Audited</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-blue-50 border border-blue-200">
              <span className="font-semibold text-blue-700">Phase 1: Clean University UI/UX Foundation</span>
              <Badge variant="primary" size="sm">Active Phase</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-600">Phase 2: Authentication and Authorization</span>
              <Badge variant="outline" size="sm">Next Up</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-600">Phase 3: Profiles and University Verification</span>
              <Badge variant="outline" size="sm">Planned</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-600">Phase 4: Project Management</span>
              <Badge variant="outline" size="sm">Planned</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-600">Phase 5: Application and Hiring Workflow</span>
              <Badge variant="outline" size="sm">Planned</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-600">Phase 6: Project Collaboration Workspace</span>
              <Badge variant="outline" size="sm">Planned</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-600">Phase 7: Administration, Analytics and Final Polish</span>
              <Badge variant="outline" size="sm">Planned</Badge>
            </div>
          </div>
        </Card>

        {/* Viva Defense Summary */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-slate-900">Project Viva Defense Highlights</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            The user interface has been designed intentionally as a clean, responsive, and maintainable university-level web application. Any evaluator or examiner can inspect standard React functional components, hooks (`useState`, `useEffect`, `useContext`), native Fetch API integrations, and intuitive Tailwind responsive utility classes.
          </p>
          <div className="pt-2">
            <Link to="/">
              <Button variant="primary" size="sm">
                Return to Landing Page
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

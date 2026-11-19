import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface-subtle flex flex-col font-sans">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <div className="space-y-3 mb-8">
          <Badge variant="accent" size="sm">About TalentGrid</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            Connecting Talent with Real-World Industry Projects
          </h1>
          <p className="text-base text-secondary-light leading-relaxed">
            TalentGrid is a full-stack university–industry freelance and short-term project collaboration marketplace engineered using the MERN stack.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card padding="md">
            <h3 className="font-bold text-primary text-sm mb-1">Academic Context</h3>
            <p className="text-xs text-secondary-light leading-relaxed">
              Developed as part of the MCA Master of Computer Applications project (CAP646) at Lovely Professional University.
            </p>
          </Card>
          <Card padding="md">
            <h3 className="font-bold text-primary text-sm mb-1">Architecture</h3>
            <p className="text-xs text-secondary-light leading-relaxed">
              Modular monolithic backend with domain-driven structure, token-based authentication, and a responsive React single-page interface.
            </p>
          </Card>
          <Card padding="md">
            <h3 className="font-bold text-primary text-sm mb-1">Verification Pillar</h3>
            <p className="text-xs text-secondary-light leading-relaxed">
              Independent university verification validates student enrollment to provide verified trust for employers.
            </p>
          </Card>
        </div>

        {/* System Details Card */}
        <Card padding="lg" className="mb-12">
          <h2 className="text-xl font-bold text-primary mb-4">Master Development Roadmap</h2>
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-primary">Phase 0: Project Foundation</span>
              <Badge variant="success" size="sm">Completed & Audited</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-accent-subtle/50 border border-accent/20">
              <span className="font-medium text-accent">Phase 1: Premium UI/UX Foundation</span>
              <Badge variant="accent" size="sm">Active Phase</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-secondary">Phase 2: Authentication and Authorization</span>
              <Badge variant="outline" size="sm">Upcoming</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-secondary">Phase 3: Profiles and University Verification</span>
              <Badge variant="outline" size="sm">Upcoming</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-secondary">Phase 4: Project Marketplace</span>
              <Badge variant="outline" size="sm">Upcoming</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-secondary">Phase 5: Application Management</span>
              <Badge variant="outline" size="sm">Upcoming</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-secondary">Phase 6: Collaboration and Notifications</span>
              <Badge variant="outline" size="sm">Upcoming</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-secondary">Phase 7: Administration</span>
              <Badge variant="outline" size="sm">Upcoming</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-line">
              <span className="font-medium text-secondary">Phase 8: Final Testing and Academic Audit</span>
              <Badge variant="outline" size="sm">Upcoming</Badge>
            </div>
          </div>
        </Card>

        <div className="flex justify-center gap-4">
          <Link to="/">
            <Button variant="primary" size="md">
              Return to Landing Page
            </Button>
          </Link>
          <Link to="/student/dashboard">
            <Button variant="outline" size="md">
              Explore Demo Dashboards
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

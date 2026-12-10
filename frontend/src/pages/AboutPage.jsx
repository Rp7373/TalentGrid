import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
      </main>

      <Footer />
    </div>
  );
}

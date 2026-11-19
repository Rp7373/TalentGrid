import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { getUniversityProfile } from '../../services/profile.service';

export default function UniversityProfilePage() {
  const [profile, setProfile] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const data = await getUniversityProfile();
        setProfile(data.user);
        setCompletion(data.completion);
        setPendingCount(data.pendingRequestsCount || 0);
      } catch (err) {
        setError(err.message || 'Failed to load institutional profile.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const up = profile?.universityProfile || {};

  return (
    <DashboardLayout role="university" title="University Profile">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow">
              {up.institutionName?.charAt(0) || profile?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900">{up.institutionName || 'University / Institution'}</h1>
                <Badge variant="success">{up.institutionType || 'Academic Institution'}</Badge>
              </div>
              <p className="text-sm text-slate-500">
                Department: {up.department || 'Not specified'} • Code: {up.institutionCode || 'N/A'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Verifier: {profile?.name} ({profile?.email})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/university/profile/edit">
              <Button variant="outline" size="sm">Edit Profile</Button>
            </Link>
            <Link to="/university/verifications">
              <Button variant="primary" size="sm">Verification Queue ({pendingCount})</Button>
            </Link>
          </div>
        </div>

        {error && <ErrorMessage message={error} />}

        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Institutional Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card title="Institutional Information">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Institution Name</span>
                    <span className="text-slate-800 font-semibold">{up.institutionName || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Institution Code</span>
                    <span className="text-slate-800 font-mono font-semibold">{up.institutionCode || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Institution Category / Type</span>
                    <span className="text-slate-800 font-semibold">{up.institutionType || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Academic Department / Division</span>
                    <span className="text-slate-800 font-semibold">{up.department || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Campus Location</span>
                    <span className="text-slate-800 font-semibold">{up.location || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Official Institutional Website</span>
                    {up.website ? (
                      <a
                        href={up.website.startsWith('http') ? up.website : `https://${up.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline break-all"
                      >
                        {up.website}
                      </a>
                    ) : (
                      <span className="text-slate-400 italic">Not provided</span>
                    )}
                  </div>
                </div>
              </Card>

              <Card title="Institution Overview">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {up.description || (
                    <span className="text-slate-400 italic">
                      No overview added yet. Click &quot;Edit Profile&quot; to provide information about your academic programs and verification policies.
                    </span>
                  )}
                </p>
              </Card>
            </div>

            {/* Right Col: Verification Queue Card & Completion */}
            <div className="space-y-6">
              {/* Verification Queue Summary */}
              <Card title="Student Verification Console">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Pending Review</span>
                    <Badge variant={pendingCount > 0 ? 'warning' : 'secondary'}>
                      {pendingCount} Pending
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    Review and verify student enrollment requests submitted for {up.institutionName || 'your university'}.
                  </p>
                  <Link to="/university/verifications" className="block">
                    <Button variant="primary" size="sm" className="w-full">
                      Open Verification Queue
                    </Button>
                  </Link>
                </div>
              </Card>

              {/* Profile Completion Indicator */}
              <Card title="Profile Completion">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-700">Completion Score</span>
                    <span className="font-bold text-blue-600">{completion?.percentage || 0}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${completion?.percentage || 0}%` }}
                    />
                  </div>
                  {completion?.missingFields?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <span className="text-xs font-semibold text-slate-500 block mb-1">To reach 100%:</span>
                      <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                        {completion.missingFields.slice(0, 4).map((field, idx) => (
                          <li key={idx}>{field}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>

              {/* Verification Officer Info */}
              <Card title="Authorized Verification Officer">
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Officer Name</span>
                    <span className="text-slate-800 font-semibold">{profile?.name}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Official Email</span>
                    <span className="text-slate-800">{profile?.email}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Verification Authority</span>
                    <Badge variant="success" size="sm">Authorized Verifier</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

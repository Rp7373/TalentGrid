import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { getBusinessProfile } from '../../services/profile.service';

export default function BusinessProfilePage() {
  const [profile, setProfile] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const data = await getBusinessProfile();
        setProfile(data.user);
        setCompletion(data.completion);
      } catch (err) {
        setError(err.message || 'Failed to load organization profile.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const bp = profile?.businessProfile || {};

  return (
    <DashboardLayout role="business" title="Organization Profile">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow">
              {bp.companyName?.charAt(0) || profile?.name?.charAt(0) || 'B'}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900">{bp.companyName || 'Company Name'}</h1>
                <Badge variant="primary">{bp.industry || 'Client Organization'}</Badge>
              </div>
              <p className="text-sm text-slate-500">Contact Person: {profile?.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {profile?.email} {bp.location ? `• ${bp.location}` : ''}
              </p>
            </div>
          </div>
          <div>
            <Link to="/business/profile/edit">
              <Button variant="primary" size="sm">Edit Organization Profile</Button>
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
            {/* Left 2 Cols: Organization Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card title="Organization Overview">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Company / Brand Name</span>
                    <span className="text-slate-800 font-semibold">{bp.companyName || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Industry Sector</span>
                    <span className="text-slate-800 font-semibold">{bp.industry || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Company Size</span>
                    <span className="text-slate-800 font-semibold">{bp.companySize ? `${bp.companySize} employees` : 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Headquarters / Location</span>
                    <span className="text-slate-800 font-semibold">{bp.location || 'Not specified'}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-xs text-slate-500 font-medium block">Official Website</span>
                    {bp.website ? (
                      <a
                        href={bp.website.startsWith('http') ? bp.website : `https://${bp.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline break-all"
                      >
                        {bp.website}
                      </a>
                    ) : (
                      <span className="text-slate-400 italic">Not provided</span>
                    )}
                  </div>
                </div>
              </Card>

              <Card title="About the Company">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {bp.description || (
                    <span className="text-slate-400 italic">
                      No description added yet. Click &quot;Edit Organization Profile&quot; to describe your business and the projects you offer to students and freelancers.
                    </span>
                  )}
                </p>
              </Card>
            </div>

            {/* Right Col: Completion Score & Contact */}
            <div className="space-y-6">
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

              {/* Authorized Representative */}
              <Card title="Primary Representative">
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Contact Person</span>
                    <span className="text-slate-800 font-semibold">{profile?.name}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Work Email</span>
                    <span className="text-slate-800">{profile?.email}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Account Role</span>
                    <Badge variant="secondary" size="sm">Business Employer</Badge>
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

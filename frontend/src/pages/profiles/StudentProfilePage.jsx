import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { getStudentProfile } from '../../services/profile.service';

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(false);
        const data = await getStudentProfile();
        setProfile(data.user);
        setCompletion(data.completion);
      } catch (err) {
        setError(err.message || 'Failed to load profile.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const getVerificationBadge = () => {
    const status = profile?.studentProfile?.verificationStatus || 'Not Submitted';
    if (status === 'Approved' || profile?.studentProfile?.isVerified) {
      return <Badge variant="success">Verified Student</Badge>;
    }
    if (status === 'Pending') {
      return <Badge variant="warning">Verification Pending</Badge>;
    }
    if (status === 'Rejected') {
      return <Badge variant="danger">Verification Rejected</Badge>;
    }
    return <Badge variant="secondary">Unverified</Badge>;
  };

  return (
    <DashboardLayout role="student" title="My Profile">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Header Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow">
              {profile?.name?.charAt(0) || 'S'}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900">{profile?.name || 'Student Name'}</h1>
                {getVerificationBadge()}
              </div>
              <p className="text-sm text-slate-500">{profile?.email}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {profile?.studentProfile?.university || 'University not specified'} • {profile?.studentProfile?.programme || 'Degree not specified'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/student/profile/edit">
              <Button variant="outline" size="sm">Edit Profile</Button>
            </Link>
            <Link to="/student/verification">
              <Button variant="primary" size="sm">Verification Status</Button>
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
            {/* Left 2 Cols: Academic & Skills Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Academic Overview */}
              <Card title="Academic Background">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">University / Institution</span>
                    <span className="text-slate-800 font-semibold">{profile?.studentProfile?.university || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Department / School</span>
                    <span className="text-slate-800 font-semibold">{profile?.studentProfile?.department || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Degree / Programme</span>
                    <span className="text-slate-800 font-semibold">{profile?.studentProfile?.programme || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Enrollment / Registration No.</span>
                    <span className="text-slate-800 font-mono font-semibold">{profile?.studentProfile?.registrationNumber || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Admission Year</span>
                    <span className="text-slate-800">{profile?.studentProfile?.admissionYear || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Graduation Year</span>
                    <span className="text-slate-800">{profile?.studentProfile?.graduationYear || '—'}</span>
                  </div>
                </div>
              </Card>

              {/* Biography */}
              <Card title="About Me">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {profile?.studentProfile?.bio || (
                    <span className="text-slate-400 italic">No biography added yet. Click &quot;Edit Profile&quot; to describe your background and aspirations.</span>
                  )}
                </p>
              </Card>

              {/* Technical Skills */}
              <Card title="Technical & Professional Skills">
                {profile?.studentProfile?.skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.studentProfile.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic">No skills listed yet. Add skills to increase profile visibility.</p>
                )}
              </Card>
            </div>

            {/* Right Col: Completion & Social Links */}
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

              {/* Verification Card */}
              <Card title="Credential Verification">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Status</span>
                    {getVerificationBadge()}
                  </div>
                  {profile?.studentProfile?.verificationStatus === 'Rejected' && profile?.studentProfile?.verificationRejectionReason && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
                      <strong>Rejection Reason:</strong> {profile.studentProfile.verificationRejectionReason}
                    </div>
                  )}
                  <p className="text-xs text-slate-500">
                    Verified students receive an academic credential badge on their profile and proposals.
                  </p>
                  <Link to="/student/verification" className="block">
                    <Button variant="outline" size="sm" className="w-full">
                      {profile?.studentProfile?.isVerified ? 'View Verification Details' : 'Manage Verification'}
                    </Button>
                  </Link>
                </div>
              </Card>

              {/* Portfolio & Social Links */}
              <Card title="External Profiles & Links">
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">GitHub</span>
                    {profile?.studentProfile?.githubUrl ? (
                      <a
                        href={profile.studentProfile.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline break-all text-xs"
                      >
                        {profile.studentProfile.githubUrl}
                      </a>
                    ) : (
                      <span className="text-slate-400 text-xs italic">Not provided</span>
                    )}
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">LinkedIn</span>
                    {profile?.studentProfile?.linkedinUrl ? (
                      <a
                        href={profile.studentProfile.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline break-all text-xs"
                      >
                        {profile.studentProfile.linkedinUrl}
                      </a>
                    ) : (
                      <span className="text-slate-400 text-xs italic">Not provided</span>
                    )}
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">Portfolio / Website</span>
                    {profile?.studentProfile?.portfolioUrl ? (
                      <a
                        href={profile.studentProfile.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline break-all text-xs"
                      >
                        {profile.studentProfile.portfolioUrl}
                      </a>
                    ) : (
                      <span className="text-slate-400 text-xs italic">Not provided</span>
                    )}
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

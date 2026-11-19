import Modal from '../common/Modal';
import Button from '../common/Button';
import Badge from '../common/Badge';

export default function UserDetailsModal({
  isOpen,
  onClose,
  data, // { user, relatedStats, auditLogs }
  onSuspendClick,
  onReactivateClick,
}) {
  if (!data || !data.user) return null;
  const { user, relatedStats = {}, auditLogs = [] } = data;

  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case 'student':
        return 'primary';
      case 'business':
        return 'secondary';
      case 'university':
        return 'success';
      case 'admin':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Account Details"
      description={`System overview for ${user.name} (${user.email}).`}
      maxWidth="max-w-2xl"
      footer={
        <div className="flex justify-between items-center w-full">
          <div>
            {user.status === 'active' ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  onClose();
                  onSuspendClick?.(user);
                }}
              >
                Suspend Account
              </Button>
            ) : (
              <Button
                variant="success"
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => {
                  onClose();
                  onReactivateClick?.(user);
                }}
              >
                Reactivate Account
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {/* Core Profile Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h4 className="text-base font-bold text-slate-800">{user.name}</h4>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={getRoleBadgeVariant(user.role)} size="sm">
                {user.role}
              </Badge>
              <Badge variant={user.status === 'active' ? 'success' : 'danger'} size="sm">
                {user.status}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 text-xs">
            <div>
              <span className="text-slate-400 block">Registered:</span>
              <span className="font-medium text-slate-700">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">User ID:</span>
              <span className="font-mono text-slate-600 text-[11px] truncate block">
                {user._id}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Role Type:</span>
              <span className="font-medium text-slate-700 capitalize">{user.role}</span>
            </div>
          </div>

          {user.status === 'suspended' && (
            <div className="mt-3 p-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-800">
              <span className="font-semibold block">Suspension Reason:</span>
              <span>{user.suspensionReason || 'No reason specified'}</span>
              {user.suspendedAt && (
                <span className="block text-[11px] text-red-600 mt-1">
                  Suspended on: {new Date(user.suspendedAt).toLocaleString()}
                  {user.suspendedBy?.name && ` by ${user.suspendedBy.name}`}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Role Specific Details */}
        {user.role === 'student' && user.studentProfile && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 text-xs space-y-2">
            <h5 className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">
              Student Academic Profile
            </h5>
            <div className="grid grid-cols-2 gap-2 text-slate-600">
              <div>
                <span className="text-slate-400 block">University:</span>
                <span className="font-medium text-slate-800">
                  {user.studentProfile.university || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Registration No:</span>
                <span className="font-medium text-slate-800">
                  {user.studentProfile.registrationNumber || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Verification Status:</span>
                <Badge
                  variant={
                    user.studentProfile.isVerified
                      ? 'success'
                      : user.studentProfile.verificationStatus === 'Pending'
                      ? 'warning'
                      : 'secondary'
                  }
                  size="sm"
                >
                  {user.studentProfile.isVerified
                    ? 'Verified'
                    : user.studentProfile.verificationStatus || 'Not Submitted'}
                </Badge>
              </div>
              <div>
                <span className="text-slate-400 block">Applications Submitted:</span>
                <span className="font-medium text-slate-800">
                  {relatedStats.applicationsCount || 0}
                </span>
              </div>
            </div>
            {user.studentProfile.skills?.length > 0 && (
              <div className="pt-2">
                <span className="text-slate-400 block mb-1">Declared Skills:</span>
                <div className="flex flex-wrap gap-1">
                  {user.studentProfile.skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {user.role === 'business' && user.businessProfile && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 text-xs space-y-2">
            <h5 className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">
              Organization Profile
            </h5>
            <div className="grid grid-cols-2 gap-2 text-slate-600">
              <div>
                <span className="text-slate-400 block">Company Name:</span>
                <span className="font-medium text-slate-800">
                  {user.businessProfile.companyName || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Industry:</span>
                <span className="font-medium text-slate-800">
                  {user.businessProfile.industry || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Projects Created:</span>
                <span className="font-medium text-slate-800">
                  {relatedStats.projectsCount || 0} ({relatedStats.openProjectsCount || 0} Open)
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Active Engagements:</span>
                <span className="font-medium text-slate-800">
                  {relatedStats.engagementsCount || 0}
                </span>
              </div>
            </div>
          </div>
        )}

        {user.role === 'university' && user.universityProfile && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 text-xs space-y-2">
            <h5 className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">
              Institutional Verifier Profile
            </h5>
            <div className="grid grid-cols-2 gap-2 text-slate-600">
              <div>
                <span className="text-slate-400 block">Institution Name:</span>
                <span className="font-medium text-slate-800">
                  {user.universityProfile.institutionName || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Department:</span>
                <span className="font-medium text-slate-800">
                  {user.universityProfile.department || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Verification Authority:</span>
                <Badge
                  variant={user.universityProfile.isAuthorized ? 'success' : 'danger'}
                  size="sm"
                >
                  {user.universityProfile.isAuthorized ? 'Authorized' : 'Unauthorized'}
                </Badge>
              </div>
              <div>
                <span className="text-slate-400 block">Verifications Handled:</span>
                <span className="font-medium text-slate-800">
                  {relatedStats.verificationsHandled || 0}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Audit Log Trail for this user */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 text-xs space-y-2">
          <h5 className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">
            Administrative Audit History ({auditLogs.length})
          </h5>
          {auditLogs.length === 0 ? (
            <p className="text-slate-400 italic">No administrative actions logged for this user.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {auditLogs.map((log) => (
                <div
                  key={log._id}
                  className="p-2 border border-slate-100 rounded bg-slate-50 text-[11px]"
                >
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="font-semibold text-slate-800">{log.action}</span>
                    <span className="text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">{log.description}</p>
                  {log.reason && (
                    <p className="text-slate-500 italic mt-0.5">Note: {log.reason}</p>
                  )}
                  {log.actor?.name && (
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Actor: {log.actor.name} ({log.actor.email})
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

import { useState } from 'react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { formatCurrency } from '../../utils';

export default function WorkspaceHeader({
  engagement,
  userRole,
  onStatusUpdate,
  updatingStatus = false,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(engagement?.status || 'Active');

  if (!engagement) return null;

  const isBusiness = userRole === 'business';

  const statusVariant = {
    Active: 'primary',
    'On Hold': 'warning',
    Completed: 'success',
    Cancelled: 'danger',
  }[engagement.status] || 'secondary';

  const progress = engagement.completionPercentage || 0;

  const handleStatusChangeSubmit = (e) => {
    e.preventDefault();
    if (onStatusUpdate) {
      onStatusUpdate(selectedStatus);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {engagement.title}
            </h1>
            <Badge variant={statusVariant} size="md">
              {engagement.status}
            </Badge>
          </div>
          <p className="text-sm text-slate-600 line-clamp-2 max-w-3xl">
            {engagement.description || 'Project collaboration workspace for tracking milestones, tasks, and deliverables.'}
          </p>
        </div>

        {/* Action Controls for Business */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isBusiness && engagement.status === 'Active' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedStatus('Completed');
                setIsModalOpen(true);
              }}
              disabled={updatingStatus}
            >
              Mark Completed
            </Button>
          )}

          {isBusiness && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedStatus(engagement.status);
                setIsModalOpen(true);
              }}
              disabled={updatingStatus}
            >
              Change Status
            </Button>
          )}
        </div>
      </div>

      {/* Grid of Key Participants & Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Client / Business
          </div>
          <div className="text-sm font-bold text-slate-800">
            {engagement.business?.businessProfile?.companyName || engagement.business?.name || 'Organization Client'}
          </div>
          <div className="text-xs text-slate-500 truncate">
            {engagement.business?.email || 'business@talentgrid.local'}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Student Contractor
          </div>
          <div className="text-sm font-bold text-slate-800">
            {engagement.student?.name || 'Assigned Student'}
          </div>
          <div className="text-xs text-slate-500 truncate">
            {engagement.student?.email || 'student@university.edu'}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Timeline & Dates
          </div>
          <div className="text-xs text-slate-700">
            <span className="font-medium text-slate-500">Started:</span>{' '}
            {engagement.startDate ? new Date(engagement.startDate).toLocaleDateString() : 'N/A'}
          </div>
          <div className="text-xs text-slate-700 mt-0.5">
            <span className="font-medium text-slate-500">Due:</span>{' '}
            {engagement.expectedCompletionDate ? new Date(engagement.expectedCompletionDate).toLocaleDateString() : 'Open'}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Agreed Compensation
          </div>
          <div className="text-sm font-bold text-slate-800">
            {formatCurrency(engagement.agreedBudget || 0)}
          </div>
          <div className="text-xs text-slate-500">
            Paid upon verified deliverable completion
          </div>
        </div>
      </div>

      {/* Overall Progress Section */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
          <span>Overall Workspace Progress</span>
          <span className="font-bold text-blue-600">{progress}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
          />
        </div>
      </div>

      {/* Status Update Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Update Engagement Status"
      >
        <form onSubmit={handleStatusChangeSubmit} className="space-y-4">
          <p className="text-sm text-slate-600">
            Adjust the lifecycle status of this engagement. Marking it as <strong>Completed</strong> requires that all deliverables have been approved.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Active">Active (Ongoing work)</option>
              <option value="On Hold">On Hold (Temporarily paused)</option>
              <option value="Completed">Completed (Final deliverables approved)</option>
              <option value="Cancelled">Cancelled (Terminated engagement)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={updatingStatus}
            >
              Confirm Update
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

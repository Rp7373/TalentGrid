import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import WorkspaceHeader from '../../components/collaboration/WorkspaceHeader';
import MilestoneCard from '../../components/collaboration/MilestoneCard';
import MilestoneModal from '../../components/collaboration/MilestoneModal';
import TaskBoard from '../../components/collaboration/TaskBoard';
import TaskModal from '../../components/collaboration/TaskModal';
import DeliverableCard from '../../components/collaboration/DeliverableCard';
import DeliverableModal from '../../components/collaboration/DeliverableModal';
import ReviewDeliverableModal from '../../components/collaboration/ReviewDeliverableModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { formatCurrency } from '../../utils';
import {
  getEngagementById,
  updateEngagementStatus,
} from '../../services/engagement.service';
import {
  createMilestone,
  updateMilestone,
  getMilestonesByEngagement,
} from '../../services/milestone.service';
import {
  createTask,
  updateTask,
  updateTaskStatus,
  getTasksByEngagement,
} from '../../services/task.service';
import {
  submitDeliverable,
  submitRevision,
  reviewDeliverable,
  getDeliverablesByEngagement,
} from '../../services/deliverable.service';

export default function WorkspacePage() {
  const { engagementId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('milestones'); // 'milestones' | 'tasks' | 'deliverables' | 'overview'
  const [loading, setLoading] = useState(true);
  const [engagement, setEngagement] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [deliverables, setDeliverables] = useState([]);
  const [error, setError] = useState(null);

  // Modals state
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = useState(false);
  const [targetMilestone, setTargetMilestone] = useState(null);
  const [revisingDeliverable, setRevisingDeliverable] = useState(null);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewingDeliverable, setReviewingDeliverable] = useState(null);

  const [actionLoading, setActionLoading] = useState(false);

  // Load all workspace data
  const loadWorkspace = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [engRes, msRes, tskRes, delRes] = await Promise.all([
        getEngagementById(engagementId),
        getMilestonesByEngagement(engagementId),
        getTasksByEngagement(engagementId),
        getDeliverablesByEngagement(engagementId),
      ]);

      setEngagement(engRes.data?.engagement || engRes.data);
      setMilestones(Array.isArray(msRes.data) ? msRes.data : (msRes.data?.milestones || []));
      setTasks(Array.isArray(tskRes.data) ? tskRes.data : (tskRes.data?.tasks || []));
      setDeliverables(Array.isArray(delRes.data) ? delRes.data : (delRes.data?.deliverables || []));
    } catch (err) {
      setError(err.message || 'Failed to load workspace.');
      showToast({
        type: 'error',
        message: err.message || 'Unable to access engagement workspace.',
      });
    } finally {
      setLoading(false);
    }
  }, [engagementId, showToast]);

  useEffect(() => {
    if (engagementId) {
      loadWorkspace();
    }
  }, [engagementId, loadWorkspace]);

  // Determine user role relative to workspace
  const userRole = user?.role || 'student';
  const isBusiness = userRole === 'business';
  const isStudent = userRole === 'student';

  // Handlers for Engagement Status
  const handleEngagementStatusUpdate = async (newStatus) => {
    try {
      setActionLoading(true);
      const res = await updateEngagementStatus(engagementId, { status: newStatus });
      setEngagement(res.data?.engagement || res.data);
      showToast({
        type: 'success',
        message: `Engagement status updated to ${newStatus}.`,
      });
      loadWorkspace();
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to update engagement status.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for Milestones
  const handleSaveMilestone = async (milestoneData) => {
    try {
      setActionLoading(true);
      if (editingMilestone) {
        await updateMilestone(editingMilestone._id, milestoneData);
        showToast({ type: 'success', message: 'Milestone updated successfully.' });
      } else {
        await createMilestone(milestoneData);
        showToast({ type: 'success', message: 'Milestone created successfully.' });
      }
      setIsMilestoneModalOpen(false);
      setEditingMilestone(null);
      loadWorkspace();
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to save milestone.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for Tasks
  const handleSaveTask = async (taskData) => {
    try {
      setActionLoading(true);
      if (editingTask) {
        await updateTask(editingTask._id, taskData);
        showToast({ type: 'success', message: 'Task updated successfully.' });
      } else {
        await createTask(taskData);
        showToast({ type: 'success', message: 'Task created successfully.' });
      }
      setIsTaskModalOpen(false);
      setEditingTask(null);
      loadWorkspace();
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to save task.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
      );
      showToast({ type: 'success', message: `Task moved to ${newStatus}.` });
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to update task status.',
      });
    }
  };

  // Handlers for Deliverables
  const handleSaveDeliverable = async (deliverableData, deliverableId) => {
    try {
      setActionLoading(true);
      if (revisingDeliverable && deliverableId) {
        await submitRevision(deliverableId, deliverableData);
        showToast({ type: 'success', message: 'Revision submitted successfully!' });
      } else {
        await submitDeliverable(deliverableData);
        showToast({ type: 'success', message: 'Deliverable submitted for client review!' });
      }
      setIsDeliverableModalOpen(false);
      setTargetMilestone(null);
      setRevisingDeliverable(null);
      loadWorkspace();
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to submit deliverable.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewDeliverable = async (reviewData, deliverableId) => {
    try {
      setActionLoading(true);
      await reviewDeliverable(deliverableId, reviewData);
      showToast({
        type: 'success',
        message: `Deliverable marked as ${reviewData.status}.`,
      });
      setIsReviewModalOpen(false);
      setReviewingDeliverable(null);
      loadWorkspace();
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to review deliverable.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role={userRole} userName={user?.name}>
        <div className="py-24 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !engagement) {
    return (
      <DashboardLayout role={userRole} userName={user?.name}>
        <div className="max-w-4xl mx-auto py-16 px-4">
          <EmptyState
            title="Access Restricted or Workspace Not Found"
            description={error || "You do not have authorization to view this engagement workspace."}
            action={
              <Link to="/engagements">
                <Button variant="primary" size="sm">
                  ← Back to My Engagements
                </Button>
              </Link>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={userRole} userName={user?.name}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Breadcrumb / Back Link */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <Link to="/engagements" className="hover:text-blue-600 font-medium">
            ← Back to All Engagements
          </Link>
          <span>Engagement ID: {engagement._id}</span>
        </div>

        {/* Workspace Header */}
        <WorkspaceHeader
          engagement={engagement}
          userRole={userRole}
          onStatusUpdate={handleEngagementStatusUpdate}
          updatingStatus={actionLoading}
        />

        {/* Workspace Navigation Tabs */}
        <div className="border-b border-slate-200">
          <nav className="flex space-x-6">
            <button
              type="button"
              onClick={() => setActiveTab('milestones')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'milestones'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🎯 Milestones</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {milestones.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'tasks'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>📋 Task Board</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {tasks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('deliverables')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'deliverables'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>📦 Deliverables</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {deliverables.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>ℹ️ Overview & Scope</span>
            </button>
          </nav>
        </div>

        {/* Tab 1: Milestones */}
        {activeTab === 'milestones' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Engagement Milestones
                </h2>
                <p className="text-xs text-slate-500">
                  Structured delivery phases agreed between the business client and student contractor.
                </p>
              </div>

              {isBusiness && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setEditingMilestone(null);
                    setIsMilestoneModalOpen(true);
                  }}
                >
                  + Add Milestone
                </Button>
              )}
            </div>

            {milestones.length === 0 ? (
              <EmptyState
                title="No milestones established"
                description={
                  isBusiness
                    ? 'Define milestones with sequence numbers and target due dates to guide delivery.'
                    : 'The client has not configured any milestones for this engagement yet.'
                }
                action={
                  isBusiness && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setEditingMilestone(null);
                        setIsMilestoneModalOpen(true);
                      }}
                    >
                      + Create First Milestone
                    </Button>
                  )
                }
              />
            ) : (
              <div className="space-y-3">
                {milestones.map((m) => (
                  <MilestoneCard
                    key={m._id}
                    milestone={m}
                    userRole={userRole}
                    deliverables={deliverables}
                    onEdit={(milestoneToEdit) => {
                      setEditingMilestone(milestoneToEdit);
                      setIsMilestoneModalOpen(true);
                    }}
                    onSubmitDeliverable={(milestoneTarget, existingDel) => {
                      setTargetMilestone(milestoneTarget);
                      setRevisingDeliverable(existingDel || null);
                      setIsDeliverableModalOpen(true);
                    }}
                    onApprove={(mTarget, delTarget) => {
                      setReviewingDeliverable(delTarget);
                      setIsReviewModalOpen(true);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Task Board */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Sprint Task Board
                </h2>
                <p className="text-xs text-slate-500">
                  Track day-to-day progress across Todo, In Progress, In Review, and Completed stages.
                </p>
              </div>
            </div>

            <TaskBoard
              tasks={tasks}
              milestones={milestones}
              userRole={userRole}
              onStatusChange={handleTaskStatusChange}
              onCreateTask={
                isBusiness
                  ? () => {
                      setEditingTask(null);
                      setIsTaskModalOpen(true);
                    }
                  : undefined
              }
              onEditTask={(taskToEdit) => {
                setEditingTask(taskToEdit);
                setIsTaskModalOpen(true);
              }}
            />
          </div>
        )}

        {/* Tab 3: Deliverables */}
        {activeTab === 'deliverables' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Submitted Deliverables & Assets
                </h2>
                <p className="text-xs text-slate-500">
                  Deliverables submitted by the student and verified by the business organization.
                </p>
              </div>

              {isStudent && milestones.length > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setTargetMilestone(null);
                    setRevisingDeliverable(null);
                    setIsDeliverableModalOpen(true);
                  }}
                >
                  + Submit Deliverable
                </Button>
              )}
            </div>

            {deliverables.length === 0 ? (
              <EmptyState
                title="No deliverables submitted"
                description={
                  isStudent
                    ? 'Submit your milestone deliverables with repository, Figma, or documentation links for review.'
                    : 'The student contractor has not submitted any deliverables for review yet.'
                }
                action={
                  isStudent &&
                  milestones.length > 0 && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setTargetMilestone(null);
                        setRevisingDeliverable(null);
                        setIsDeliverableModalOpen(true);
                      }}
                    >
                      + Submit Initial Deliverable
                    </Button>
                  )
                }
              />
            ) : (
              <div className="space-y-4">
                {deliverables.map((del) => (
                  <DeliverableCard
                    key={del._id}
                    deliverable={del}
                    userRole={userRole}
                    onReview={(d) => {
                      setReviewingDeliverable(d);
                      setIsReviewModalOpen(true);
                    }}
                    onRevisionSubmit={(d) => {
                      setRevisingDeliverable(d);
                      setTargetMilestone(d.milestone);
                      setIsDeliverableModalOpen(true);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Overview & Scope */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2">
                Project Scope & Original Specifications
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {engagement.description || engagement.project?.description || 'No detailed specifications provided.'}
              </p>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Associated Original Listing
                </h4>
                <div className="text-sm font-semibold text-slate-800">
                  {engagement.project?.title || engagement.title}
                </div>
                {engagement.project?._id && (
                  <Link
                    to={`/projects/${engagement.project._id}`}
                    className="text-xs text-blue-600 hover:underline inline-block"
                  >
                    View Original Project Listing ↗
                  </Link>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2">
                Engagement Summary
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <strong className="text-slate-800">{engagement.status}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Agreed Budget:</span>
                  <strong className="text-slate-800">{formatCurrency(engagement.agreedBudget || 0)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Milestones Configured:</span>
                  <strong className="text-slate-800">{milestones.length}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tasks Total:</span>
                  <strong className="text-slate-800">{tasks.length}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Deliverables Count:</span>
                  <strong className="text-slate-800">{deliverables.length}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Completion:</span>
                  <strong className="text-blue-600">{engagement.completionPercentage || 0}%</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <MilestoneModal
        isOpen={isMilestoneModalOpen}
        onClose={() => {
          setIsMilestoneModalOpen(false);
          setEditingMilestone(null);
        }}
        onSubmit={handleSaveMilestone}
        milestone={editingMilestone}
        engagementId={engagementId}
        loading={actionLoading}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        task={editingTask}
        milestones={milestones}
        studentId={engagement.student?._id || engagement.student}
        engagementId={engagementId}
        loading={actionLoading}
      />

      <DeliverableModal
        isOpen={isDeliverableModalOpen}
        onClose={() => {
          setIsDeliverableModalOpen(false);
          setTargetMilestone(null);
          setRevisingDeliverable(null);
        }}
        onSubmit={handleSaveDeliverable}
        milestones={milestones}
        targetMilestone={targetMilestone}
        existingDeliverable={revisingDeliverable}
        engagementId={engagementId}
        loading={actionLoading}
      />

      <ReviewDeliverableModal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setReviewingDeliverable(null);
        }}
        onSubmit={handleReviewDeliverable}
        deliverable={reviewingDeliverable}
        loading={actionLoading}
      />
    </DashboardLayout>
  );
}

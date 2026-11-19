import { useState } from 'react';
import Badge from '../common/Badge';
import Button from '../common/Button';

export default function TaskBoard({
  tasks = [],
  milestones = [],
  userRole,
  onStatusChange,
  onCreateTask,
  onEditTask,
}) {
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterMilestone, setFilterMilestone] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const isBusiness = userRole === 'business';

  const columns = [
    { id: 'Todo', label: 'To Do', color: 'bg-slate-100 text-slate-700 border-slate-300' },
    { id: 'In Progress', label: 'In Progress', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { id: 'In Review', label: 'In Review', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { id: 'Completed', label: 'Completed', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ];

  const priorityVariant = {
    Low: 'secondary',
    Medium: 'warning',
    High: 'danger',
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filterPriority !== 'All' && task.priority !== filterPriority) return false;
    if (filterMilestone !== 'All') {
      const milestoneId = task.milestone?._id || task.milestone;
      if (milestoneId !== filterMilestone) return false;
    }
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const matchTitle = task.title?.toLowerCase().includes(query);
      const matchDesc = task.description?.toLowerCase().includes(query);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });

  const getNextStatus = (currentStatus) => {
    if (currentStatus === 'Todo') return 'In Progress';
    if (currentStatus === 'In Progress') return 'In Review';
    if (currentStatus === 'In Review') return 'Completed';
    return null;
  };

  const getPrevStatus = (currentStatus) => {
    if (currentStatus === 'Completed') return 'In Review';
    if (currentStatus === 'In Review') return 'In Progress';
    if (currentStatus === 'In Progress') return 'Todo';
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Board Controls */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Priority filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          {/* Milestone filter */}
          <select
            value={filterMilestone}
            onChange={(e) => setFilterMilestone(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="All">All Milestones</option>
            {milestones.map((m) => (
              <option key={m._id} value={m._id}>
                {m.title}
              </option>
            ))}
          </select>

          {/* Search */}
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-md border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 w-44"
          />
        </div>

        {/* Add Task Button (Available to Business or either party) */}
        {onCreateTask && (
          <Button variant="primary" size="sm" onClick={onCreateTask}>
            + Add Task
          </Button>
        )}
      </div>

      {/* 4-Column Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);

          return (
            <div
              key={col.id}
              className="bg-slate-50/80 rounded-lg border border-slate-200 flex flex-col min-h-[420px]"
            >
              {/* Column Header */}
              <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white rounded-t-lg">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    {col.label}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {colTasks.length}
                  </span>
                </div>
              </div>

              {/* Task Cards Container */}
              <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[600px]">
                {colTasks.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No tasks in {col.label.toLowerCase()}
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const next = getNextStatus(task.status);
                    const prev = getPrevStatus(task.status);

                    return (
                      <div
                        key={task._id}
                        className="bg-white rounded-md border border-slate-200 p-3.5 shadow-sm hover:border-slate-300 transition-shadow space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-800 leading-snug">
                            {task.title}
                          </h4>
                          <Badge variant={priorityVariant[task.priority] || 'secondary'} size="sm">
                            {task.priority}
                          </Badge>
                        </div>

                        {task.description && (
                          <p className="text-[11px] text-slate-600 line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        {/* Associated Milestone */}
                        {task.milestone && (
                          <div className="text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 truncate">
                            🎯 {task.milestone.title || 'Milestone'}
                          </div>
                        )}

                        {/* Due Date & Assignee */}
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                          <span>
                            {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : 'No deadline'}
                          </span>
                          {task.assignedTo && (
                            <span className="font-medium text-slate-700 truncate max-w-[100px]" title={task.assignedTo.name}>
                              👤 {task.assignedTo.name?.split(' ')[0]}
                            </span>
                          )}
                        </div>

                        {/* Move Actions / Status Transition Controls */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-1">
                            {prev && (
                              <button
                                type="button"
                                onClick={() => onStatusChange(task._id, prev)}
                                className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                                title={`Move back to ${prev}`}
                              >
                                ←
                              </button>
                            )}
                            {next && (
                              <button
                                type="button"
                                onClick={() => onStatusChange(task._id, next)}
                                className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                                title={`Move forward to ${next}`}
                              >
                                →
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isBusiness && onEditTask && (
                              <button
                                type="button"
                                onClick={() => onEditTask(task)}
                                className="text-[10px] text-slate-500 hover:text-blue-600"
                              >
                                Edit
                              </button>
                            )}
                            <select
                              value={task.status}
                              onChange={(e) => onStatusChange(task._id, e.target.value)}
                              className="text-[10px] px-1 py-0.5 rounded border border-slate-200 bg-white text-slate-600 focus:outline-none"
                            >
                              <option value="Todo">Todo</option>
                              <option value="In Progress">In Progress</option>
                              <option value="In Review">In Review</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

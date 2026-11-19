import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../../services/notification.service';

export default function NotificationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All'); // 'All' | 'Unread'
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const params = filter === 'Unread' ? { isRead: 'false' } : {};
      const res = await getNotifications(params);
      const list = Array.isArray(res.data) ? res.data : (res.data?.notifications || []);
      setNotifications(list);
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to load notifications.',
      });
    } finally {
      setLoading(false);
    }
  }, [filter, showToast]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to update notification.',
      });
    }
  };

  const handleMarkAllRead = async () => {
    try {
      setMarkingAll(true);
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      showToast({
        type: 'success',
        message: 'All notifications marked as read.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to mark all as read.',
      });
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getTypeIcon = (type) => {
    if (type?.startsWith('Milestone')) return '🎯';
    if (type?.startsWith('Task')) return '📋';
    if (type?.startsWith('Deliverable')) return '📦';
    if (type?.startsWith('Engagement')) return '🤝';
    if (type?.startsWith('Application')) return '📑';
    return '🔔';
  };

  const getActionLink = (n) => {
    if (n.engagement) {
      const engId = n.engagement._id || n.engagement;
      return `/workspace/${engId}`;
    }
    if (n.relatedEntityType === 'Engagement' && n.relatedEntityId) {
      return `/workspace/${n.relatedEntityId}`;
    }
    if (n.relatedEntityType === 'Application' && n.relatedEntityId) {
      return `/applications/${n.relatedEntityId}`;
    }
    if (n.relatedEntityType === 'Project' && n.relatedEntityId) {
      return `/projects/${n.relatedEntityId}`;
    }
    return null;
  };

  return (
    <DashboardLayout role={user?.role} userName={user?.name}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Notification Center
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAllRead}
                loading={markingAll}
              >
                Mark All as Read
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchNotifications}
              loading={loading}
            >
              ↻ Refresh
            </Button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
          {['All', 'Unread'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications to display"
            description={
              filter === 'Unread'
                ? 'You have caught up with all unread activity.'
                : 'Project updates, proposal alerts, and collaboration notifications will appear here.'
            }
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const link = getActionLink(n);

              return (
                <div
                  key={n._id}
                  className={`p-4 rounded-lg border transition-all flex items-start justify-between gap-4 ${
                    !n.isRead
                      ? 'bg-blue-50/40 border-blue-200 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <span className="text-xl shrink-0 mt-0.5">
                      {getTypeIcon(n.type)}
                    </span>

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-800 leading-snug">
                          {n.title}
                        </h3>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {n.message}
                      </p>

                      <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400">
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                        {n.sender?.name && (
                          <span>From: {n.sender.name}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
                    {link && (
                      <Link to={link}>
                        <Button variant="outline" size="sm" className="text-xs">
                          View Details →
                        </Button>
                      </Link>
                    )}
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(n._id)}
                        className="text-xs text-blue-600 hover:underline px-2 py-1"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

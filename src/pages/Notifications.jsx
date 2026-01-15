import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Notifications() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'success', icon: 'check_circle', title: 'Test Suite Passed', message: 'Authentication Flow tests completed successfully', time: '2 min ago', timeGroup: 'today', unread: true },
    { id: 2, type: 'warning', icon: 'warning', title: 'Coverage Warning', message: 'Reporting module coverage dropped below 50%', time: '15 min ago', timeGroup: 'today', unread: true },
    { id: 3, type: 'info', icon: 'info', title: 'New Tests Generated', message: '5 new test cases created for Payment module', time: '1 hour ago', timeGroup: 'today', unread: true },
    { id: 4, type: 'success', icon: 'check_circle', title: 'Code Sync Complete', message: 'Repository synced with latest changes', time: 'Yesterday', timeGroup: 'yesterday', unread: false },
    { id: 5, type: 'error', icon: 'error', title: 'Test Failed', message: 'User Registration flow failed on staging', time: 'Yesterday', timeGroup: 'yesterday', unread: false },
    { id: 6, type: 'info', icon: 'info', title: 'Weekly Report Ready', message: 'Your test coverage report is available', time: '3 days ago', timeGroup: 'older', unread: false },
    { id: 7, type: 'success', icon: 'check_circle', title: 'Integration Connected', message: 'GitHub repository successfully linked', time: '5 days ago', timeGroup: 'older', unread: false },
    { id: 8, type: 'warning', icon: 'warning', title: 'API Rate Limit', message: 'Approaching API rate limit for test generation', time: '1 week ago', timeGroup: 'older', unread: false },
  ]);

  const unreadCount = notifications.filter(n => n.unread).length;

  const filteredNotifications = filter === 'unread'
    ? notifications.filter(n => n.unread)
    : notifications;

  const groupedNotifications = filteredNotifications.reduce((groups, notification) => {
    const group = notification.timeGroup;
    if (!groups[group]) groups[group] = [];
    groups[group].push(notification);
    return groups;
  }, {});

  const timeGroupLabels = { today: 'Today', yesterday: 'Yesterday', older: 'Older' };

  const handleNotificationClick = (id) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, unread: false } : n
    ));
  };

  const handleDismissNotification = (e, id) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Stay updated with your test activities and alerts</p>
        </div>
        <div className="page-actions">
          {unreadCount > 0 && (
            <button className="btn btn-secondary" onClick={handleMarkAllRead}>
              <span className="material-symbols-sharp">done_all</span>
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button className="btn btn-secondary" onClick={handleClearAll}>
              <span className="material-symbols-sharp">delete_sweep</span>
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="notifications-page-tabs">
        <button
          className={`notifications-page-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
          <span className="tab-count">{notifications.length}</span>
        </button>
        <button
          className={`notifications-page-tab ${filter === 'unread' ? 'active' : ''}`}
          onClick={() => setFilter('unread')}
        >
          Unread
          {unreadCount > 0 && <span className="tab-count unread">{unreadCount}</span>}
        </button>
      </div>

      {/* Notifications List */}
      <div className="notifications-page-list">
        {filteredNotifications.length === 0 ? (
          <div className="notifications-page-empty">
            <span className="material-symbols-sharp">notifications_off</span>
            <h3>{filter === 'unread' ? 'No unread notifications' : 'No notifications'}</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          Object.entries(groupedNotifications).map(([group, items]) => (
            <div key={group} className="notifications-page-group">
              <div className="notifications-page-group-header">{timeGroupLabels[group]}</div>
              {items.map(notification => (
                <div
                  key={notification.id}
                  className={`notifications-page-item ${notification.unread ? 'unread' : ''}`}
                  onClick={() => handleNotificationClick(notification.id)}
                >
                  <div className={`notifications-page-icon ${notification.type}`}>
                    <span className="material-symbols-sharp">{notification.icon}</span>
                  </div>
                  <div className="notifications-page-content">
                    <span className="notifications-page-title">{notification.title}</span>
                    <span className="notifications-page-message">{notification.message}</span>
                    <span className="notifications-page-time">{notification.time}</span>
                  </div>
                  <button
                    className="notifications-page-dismiss"
                    onClick={(e) => handleDismissNotification(e, notification.id)}
                    title="Dismiss"
                  >
                    <span className="material-symbols-sharp">close</span>
                  </button>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default Notifications;

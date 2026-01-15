import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

function Header() {
  const { theme, toggleTheme } = useApp();
  const navigate = useNavigate();
  const [organizationDropdownOpen, setOrganizationDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationFilter, setNotificationFilter] = useState('all');
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'success', icon: 'check_circle', title: 'Interview Completed', message: 'John Doe completed interview for Senior React Developer', time: '2 min ago', timeGroup: 'today', unread: true },
    { id: 2, type: 'info', icon: 'person_add', title: 'New Candidate', message: 'Jane Smith applied for Full Stack Engineer position', time: '15 min ago', timeGroup: 'today', unread: true },
    { id: 3, type: 'success', icon: 'thumb_up', title: 'Strong Hire', message: 'Bob Wilson scored 92% - Recommended for hire', time: '1 hour ago', timeGroup: 'today', unread: true },
    { id: 4, type: 'warning', icon: 'schedule', title: 'Interview Reminder', message: 'Proctored interview scheduled in 30 minutes', time: 'Yesterday', timeGroup: 'yesterday', unread: false },
    { id: 5, type: 'info', icon: 'work', title: 'Role Published', message: 'DevOps Engineer role is now live', time: 'Yesterday', timeGroup: 'yesterday', unread: false },
    { id: 6, type: 'success', icon: 'analytics', title: 'Weekly Report', message: 'Your hiring report for this week is ready', time: '3 days ago', timeGroup: 'older', unread: false },
  ]);

  const unreadCount = notifications.filter(n => n.unread).length;

  const filteredNotifications = notificationFilter === 'unread'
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

  const navItems = [
    { path: '/jobs', icon: 'work', label: 'Roles' },
    { path: '/candidates', icon: 'group', label: 'Candidates' },
    { path: '/reports', icon: 'analytics', label: 'Reports' },
    { path: '/team', icon: 'people', label: 'Team' },
  ];

  // Organizations for MSP architecture (placeholder for now)
  const organizations = [
    { id: 'acme', name: 'Acme Corporation' },
    { id: 'techstart', name: 'TechStart Inc' },
    { id: 'globalcorp', name: 'Global Corp' },
  ];

  const [activeOrganization, setActiveOrganization] = useState('acme');

  return (
    <header className="unified-header" id="unified-header">
      <div className="header-left">
        <a
          href="#"
          className="logo-container"
          onClick={(e) => {
            e.preventDefault();
            navigate('/jobs');
          }}
          title="Go to Roles"
        >
          <div className="header-logo-text">
            <span style={{ fontWeight: 700, color: 'var(--primary-color)' }}>Recruiter</span>
            <span style={{ fontWeight: 400 }}>AI</span>
          </div>
        </a>

        {/* Organization Selector (for MSP) */}
        <div className="project-selector" id="project-selector">
          <button
            className="project-selector-btn"
            onClick={() => setOrganizationDropdownOpen(!organizationDropdownOpen)}
          >
            <span className="material-symbols-sharp project-icon">apartment</span>
            <span className="project-name">
              {organizations.find(o => o.id === activeOrganization)?.name.slice(0, 8)}...
            </span>
            <span className="material-symbols-sharp dropdown-arrow">expand_more</span>
          </button>
          {organizationDropdownOpen && (
            <div className="project-dropdown open">
              <div className="dropdown-search">
                <span className="material-symbols-sharp">search</span>
                <input type="text" placeholder="Search organizations..." />
              </div>
              <div className="dropdown-list">
                {organizations.map(org => (
                  <div
                    key={org.id}
                    className={`dropdown-item ${activeOrganization === org.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveOrganization(org.id);
                      setOrganizationDropdownOpen(false);
                    }}
                  >
                    <span className="material-symbols-sharp">check</span>
                    <span>{org.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="header-tabs" role="tablist">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `header-tab ${isActive ? 'active' : ''}`}
              role="tab"
            >
              <span className="material-symbols-sharp">{item.icon}</span>
              <span className="tab-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="header-right">
        <div className="search-container" role="search">
          <span className="material-symbols-sharp search-icon">search</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search... (Cmd+K)"
            aria-label="Search"
          />
          <kbd className="search-shortcut">&#8984;K</kbd>
        </div>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          title="Toggle theme"
        >
          <span className="material-symbols-sharp theme-icon-light">
            light_mode
          </span>
          <span className="material-symbols-sharp theme-icon-dark">
            dark_mode
          </span>
        </button>

        <div className="notifications-container">
          <button
            className="header-icon-btn"
            title="Notifications"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
          >
            <span className="material-symbols-sharp">notifications</span>
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>
          {notificationsOpen && (
            <div className="notifications-dropdown">
              <div className="notifications-header">
                <h4>Notifications</h4>
                {unreadCount > 0 && (
                  <button className="mark-all-read" onClick={handleMarkAllRead}>
                    Mark all read
                  </button>
                )}
              </div>
              <div className="notifications-tabs">
                <button
                  className={`notifications-tab ${notificationFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setNotificationFilter('all')}
                >
                  All
                </button>
                <button
                  className={`notifications-tab ${notificationFilter === 'unread' ? 'active' : ''}`}
                  onClick={() => setNotificationFilter('unread')}
                >
                  Unread {unreadCount > 0 && <span className="tab-badge">{unreadCount}</span>}
                </button>
              </div>
              <div className="notifications-list">
                {filteredNotifications.length === 0 ? (
                  <div className="notifications-empty">
                    <span className="material-symbols-sharp">notifications_off</span>
                    <p>{notificationFilter === 'unread' ? 'No unread notifications' : 'No notifications'}</p>
                  </div>
                ) : (
                  Object.entries(groupedNotifications).map(([group, items]) => (
                    <div key={group} className="notification-group">
                      <div className="notification-group-header">{timeGroupLabels[group]}</div>
                      {items.map(notification => (
                        <div
                          key={notification.id}
                          className={`notification-item ${notification.unread ? 'unread' : ''} ${notification.type}`}
                          onClick={() => handleNotificationClick(notification.id)}
                        >
                          <div className={`notification-icon ${notification.type}`}>
                            <span className="material-symbols-sharp">{notification.icon}</span>
                          </div>
                          <div className="notification-content">
                            <span className="notification-title">{notification.title}</span>
                            <span className="notification-message">{notification.message}</span>
                            <span className="notification-time">{notification.time}</span>
                          </div>
                          <button
                            className="notification-dismiss"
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
              <div className="notifications-footer">
                <button className="view-all-notifications" onClick={() => { setNotificationsOpen(false); navigate('/notifications'); }}>
                  <span className="material-symbols-sharp">history</span>
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div
          className="user-menu-compact"
          onClick={() => setUserDropdownOpen(!userDropdownOpen)}
        >
          <div className="user-avatar-small">SS</div>
          <span className="material-symbols-sharp">expand_more</span>
          {userDropdownOpen && (
            <div className="user-dropdown open" style={{ display: 'block' }}>
              <div className="user-dropdown-header">
                <div className="user-avatar">SS</div>
                <div className="user-info">
                  <span className="user-name">Saurav Sarkar</span>
                  <span className="user-email">saurav@company.com</span>
                </div>
              </div>
              <NavLink
                to="/settings"
                className="user-dropdown-item"
                onClick={() => setUserDropdownOpen(false)}
              >
                <span className="material-symbols-sharp">settings</span>
                Settings
              </NavLink>
              <div className="user-dropdown-divider"></div>
              <a href="#" className="user-dropdown-item logout">
                <span className="material-symbols-sharp">logout</span>
                Sign Out
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;

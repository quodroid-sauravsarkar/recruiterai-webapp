import Header from './Header';
import ConversationPanel from './ConversationPanel';
import { useApp } from '../../context/AppContext';

// Notification Toast Component
function NotificationToast({ notification }) {
  if (!notification) return null;

  const iconMap = {
    success: 'check_circle',
    error: 'error',
    warning: 'warning',
    info: 'info'
  };

  return (
    <div className={`notification-toast ${notification.type}`}>
      <span className="material-symbols-sharp">{iconMap[notification.type] || 'info'}</span>
      <span>{notification.message}</span>
    </div>
  );
}

function Layout({ children }) {
  const { conversationPanelOpen, setConversationPanelOpen, setConversationPanelAction, notification } = useApp();

  // Handler for opening panel with specific action
  const openPanelWithAction = (action) => {
    setConversationPanelAction(action);
    setConversationPanelOpen(true);
  };

  return (
    <div className="app-container" id="app">
      <Header />

      <div className="app-body" id="app-body">
        <ConversationPanel />

        {/* Panel Divider with Collapse Button */}
        {conversationPanelOpen && (
          <div className="panel-divider">
            <button
              className="divider-btn divider-close-btn"
              onClick={() => setConversationPanelOpen(false)}
              title="Collapse panel"
            >
              <span className="material-symbols-sharp">chevron_left</span>
            </button>
          </div>
        )}

        {/* Collapsed Panel Strip - shows when panel is closed */}
        {!conversationPanelOpen && (
          <div className="collapsed-panel-strip">
            <button
              className="strip-btn"
              onClick={() => openPanelWithAction(null)}
              title="Open current conversation"
            >
              <span className="material-symbols-sharp">chat_bubble</span>
            </button>
            <button
              className="strip-btn"
              onClick={() => openPanelWithAction('new')}
              title="New conversation"
            >
              <span className="material-symbols-sharp">add_circle</span>
            </button>
            <button
              className="strip-btn"
              onClick={() => openPanelWithAction('history')}
              title="Chat history"
            >
              <span className="material-symbols-sharp">history</span>
            </button>
          </div>
        )}

        <main
          className={`main-content ${conversationPanelOpen ? '' : 'panel-collapsed'}`}
          id="page-content"
        >
          <div className="page-container">
            {children}
          </div>
        </main>
      </div>

      {/* Notification Toast */}
      <NotificationToast notification={notification} />
    </div>
  );
}

export default Layout;

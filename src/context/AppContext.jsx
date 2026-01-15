import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('recruiterai-theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Notification state
  const [notification, setNotification] = useState(null);

  // Panel states
  const [conversationPanelOpen, setConversationPanelOpen] = useState(true);
  const [conversationPanelAction, setConversationPanelAction] = useState(null); // 'new' | 'history' | null
  const [jobDetailsPanelOpen, setJobDetailsPanelOpen] = useState(false);
  const [candidateDetailsPanelOpen, setCandidateDetailsPanelOpen] = useState(false);
  const [integrationPanelOpen, setIntegrationPanelOpen] = useState(false);

  // Modal states
  const [createInterviewModalOpen, setCreateInterviewModalOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);

  // Selected items
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedInterview, setSelectedInterview] = useState(null);

  // Show notification toast
  const showNotification = useCallback((message, type = 'info') => {
    setNotification({ message, type });
    // Auto-dismiss after 3 seconds
    setTimeout(() => setNotification(null), 3000);
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('recruiterai-theme', theme);
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      if (!localStorage.getItem('recruiterai-theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const value = {
    // Theme
    theme,
    setTheme,
    toggleTheme,

    // Notifications
    notification,
    showNotification,

    // Panels
    conversationPanelOpen,
    setConversationPanelOpen,
    conversationPanelAction,
    setConversationPanelAction,
    jobDetailsPanelOpen,
    setJobDetailsPanelOpen,
    candidateDetailsPanelOpen,
    setCandidateDetailsPanelOpen,
    integrationPanelOpen,
    setIntegrationPanelOpen,

    // Modals
    createInterviewModalOpen,
    setCreateInterviewModalOpen,
    activeModal,
    setActiveModal,

    // Selections
    selectedJob,
    setSelectedJob,
    selectedCandidate,
    setSelectedCandidate,
    selectedInterview,
    setSelectedInterview,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;

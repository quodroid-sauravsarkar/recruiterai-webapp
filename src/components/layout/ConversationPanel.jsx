import { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useJobsStore } from '../../store/useJobsStore';

const INITIAL_MESSAGE = {
  type: 'ai',
  content: [
    "Hi! I'm your RecruiterAI assistant.",
    "I can help you manage job postings, review candidates, and streamline your hiring process.",
    "Ask me anything about your open roles or candidates!"
  ]
};

function ConversationPanel() {
  const {
    conversationPanelOpen,
    conversationPanelAction,
    setConversationPanelAction
  } = useApp();
  const { jobs } = useJobsStore();
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Current context - active role or all roles
  const activeRolesCount = jobs.filter(j => j.stage === 'ACTIVE').length;
  const currentContext = {
    label: 'All Roles',
    detail: `${activeRolesCount} active roles`
  };

  const chatHistory = [
    { id: 1, title: 'Senior React Developer Hiring', preview: 'Reviewed 5 candidates for technical fit...', time: '2m ago', section: 'Today', active: true },
    { id: 2, title: 'Job Description Review', preview: 'Updated DevOps Engineer requirements...', time: '1h ago', section: 'Today' },
    { id: 3, title: 'Interview Feedback Analysis', preview: 'Summarized candidate evaluations...', time: 'Yesterday', section: 'Yesterday' },
    { id: 4, title: 'Sourcing Strategy', preview: 'Discussed passive candidate outreach...', time: 'Yesterday', section: 'Yesterday' },
  ];

  // Handle panel open actions from collapsed strip buttons
  useEffect(() => {
    if (conversationPanelOpen && conversationPanelAction) {
      if (conversationPanelAction === 'new') {
        setMessages([INITIAL_MESSAGE]);
        setInputValue('');
        setShowHistory(false);
      } else if (conversationPanelAction === 'history') {
        setShowHistory(true);
      }
      setConversationPanelAction(null);
    }
  }, [conversationPanelOpen, conversationPanelAction, setConversationPanelAction]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [inputValue]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage = inputValue.trim();
    setMessages(prev => [
      ...prev,
      { type: 'user', content: userMessage }
    ]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response based on context
    setTimeout(() => {
      let response;
      const lowerInput = userMessage.toLowerCase();

      if (lowerInput.includes('candidate') || lowerInput.includes('interview')) {
        response = [
          "I can help you review candidates!",
          "You currently have 5 candidates across your open roles.",
          "Would you like me to summarize the top performers or filter by specific criteria?"
        ];
      } else if (lowerInput.includes('job') || lowerInput.includes('role') || lowerInput.includes('position')) {
        response = [
          `You have ${jobs.length} roles in total.`,
          `${activeRolesCount} are currently active and accepting applications.`,
          "I can help you create new job postings, update requirements, or analyze application trends."
        ];
      } else if (lowerInput.includes('help') || lowerInput.includes('what can')) {
        response = [
          "I can assist you with:",
          "- Creating and editing job descriptions",
          "- Reviewing candidate profiles and scores",
          "- Analyzing interview feedback",
          "- Generating hiring reports",
          "- Answering questions about your recruitment pipeline"
        ];
      } else {
        response = [
          "I understand you're asking about: " + userMessage,
          "Let me help you with that. Could you provide more details about what you'd like to accomplish?"
        ];
      }

      setMessages(prev => [
        ...prev,
        { type: 'ai', content: response }
      ]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: 'Show top candidates', icon: 'star' },
    { label: 'Create new role', icon: 'add_circle' },
    { label: 'Weekly summary', icon: 'summarize' },
  ];

  const handleQuickAction = (action) => {
    setInputValue(action.label);
    setTimeout(() => handleSend(), 100);
  };

  if (!conversationPanelOpen) {
    return null;
  }

  return (
    <aside className="conversation-panel open" id="conversation-panel">
      {/* Chat Messages */}
      {!showHistory && (
        <div className="conversation-messages" id="conversation-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message-wrapper ${msg.type}-message-wrapper`}>
              <div className={`message-content ${msg.type}-message-content`}>
                {Array.isArray(msg.content) ? (
                  msg.content.map((text, i) => (
                    <div key={i} className={`${msg.type}-message-text`}>{text}</div>
                  ))
                ) : (
                  <div className={`${msg.type}-message-text`}>{msg.content}</div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="message-wrapper ai-message-wrapper">
              <div className="message-content ai-message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />

          {/* Quick Actions - show only if no conversation yet */}
          {messages.length === 1 && (
            <div className="quick-actions">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  className="quick-action-btn"
                  onClick={() => handleQuickAction(action)}
                >
                  <span className="material-symbols-sharp">{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chat History Panel */}
      {showHistory && (
        <div className="chat-history-panel" style={{ display: 'flex' }}>
          <div className="chat-history-search">
            <span className="material-symbols-sharp search-icon">search</span>
            <input
              type="text"
              className="chat-history-search-input"
              placeholder="Search conversations..."
            />
          </div>
          <div className="chat-history-list">
            {['Today', 'Yesterday'].map(section => {
              const sectionChats = chatHistory.filter(c => c.section === section);
              if (sectionChats.length === 0) return null;
              return (
                <div key={section} className="chat-history-section">
                  <div className="chat-history-section-header">{section}</div>
                  {sectionChats.map(chat => (
                    <div
                      key={chat.id}
                      className={`chat-history-item ${chat.active ? 'active' : ''}`}
                      onClick={() => setShowHistory(false)}
                    >
                      <div className="chat-history-item-content">
                        <div className="chat-history-item-title">{chat.title}</div>
                        <div className="chat-history-item-preview">{chat.preview}</div>
                      </div>
                      <div className="chat-history-item-time">{chat.time}</div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Context Selector + Input Area */}
      <div className="story-chat-wrapper">
        {/* Context Selector */}
        <div className="story-selector">
          <div className="story-selector-link">
            <span className="material-symbols-sharp" style={{ fontSize: '14px', color: '#808080' }}>work</span>
          </div>
          <div className="story-selector-text">
            <span className="story-selector-id">{currentContext.label}</span>
            <span className="story-selector-separator">-</span>
            <span className="story-selector-title">{currentContext.detail}</span>
          </div>
        </div>

        {/* Chat Input Screen */}
        <div className="chat-screen">
          {/* Text Input Container */}
          <div className="chat-input-container">
            <textarea
              ref={textareaRef}
              className="chat-input"
              placeholder="Ask about candidates, roles, or get hiring insights..."
              rows="1"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          {/* Action Bar */}
          <div className="chat-action-bar">
            {/* Left actions */}
            <div className="chat-left-actions">
              <button
                className="chat-icon-btn"
                onClick={() => {
                  setMessages([INITIAL_MESSAGE]);
                  setInputValue('');
                  setShowHistory(false);
                }}
                title="New conversation"
              >
                <span className="material-symbols-sharp">add_circle_outline</span>
              </button>
              <button
                className={`chat-icon-btn ${showHistory ? 'active' : ''}`}
                onClick={() => setShowHistory(!showHistory)}
                title="Conversation history"
              >
                <span className="material-symbols-sharp">history</span>
              </button>
            </div>

            {/* Right actions */}
            <div className="chat-right-actions">
              <button className="chat-icon-btn" title="Upload resume">
                <span className="material-symbols-sharp">upload_file</span>
              </button>
              <button
                className={`send-btn ${inputValue.trim() ? 'active' : ''}`}
                onClick={handleSend}
                disabled={!inputValue.trim()}
                title="Send message"
              >
                <span className="material-symbols-sharp">send</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default ConversationPanel;

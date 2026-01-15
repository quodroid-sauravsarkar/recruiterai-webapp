import { useState } from 'react';
import { useApp } from '../context/AppContext';

// SVG Icons for code repository providers (black/dark like Connect Repository popup)
const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
  </svg>
);

const GitLabIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z"/>
  </svg>
);

const BitbucketIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M.778 1.213a.768.768 0 00-.768.892l3.263 19.81c.084.5.515.868 1.022.873H19.95a.772.772 0 00.77-.646l3.27-20.03a.768.768 0 00-.768-.891zM14.52 15.53H9.522L8.17 8.466h7.561z"/>
  </svg>
);

function Settings() {
  const { setIntegrationPanelOpen, setSelectedIntegration, connectedAccounts } = useApp();
  const [activeSection, setActiveSection] = useState('general');

  // Helper to get account description
  const getAccountDescription = (provider) => {
    const accounts = connectedAccounts[provider] || [];
    const count = accounts.length;
    if (count === 0) return `Connect ${provider} accounts`;
    return `${count} account${count !== 1 ? 's' : ''} connected`;
  };

  // Helper to check if provider is connected
  const isProviderConnected = (provider) => {
    const accounts = connectedAccounts[provider] || [];
    return accounts.length > 0;
  };

  const navGroups = [
    {
      label: 'Account',
      items: [
        { id: 'general', icon: 'tune', label: 'General' },
        { id: 'notifications', icon: 'notifications', label: 'Notifications' },
        { id: 'billing', icon: 'credit_card', label: 'Billing' },
      ]
    },
    {
      label: 'Workspace',
      items: [
        { id: 'team', icon: 'group', label: 'Team' },
        { id: 'integrations', icon: 'extension', label: 'Integrations' },
      ]
    },
    {
      label: 'Developer',
      items: [
        { id: 'api', icon: 'key', label: 'API Keys' },
        { id: 'security', icon: 'shield', label: 'Security' },
      ]
    }
  ];

  const integrations = {
    cicd: [
      { name: 'GitHub Actions', connected: true, icon: 'play_circle', iconClass: 'github-actions', description: 'Run tests on push & PR' },
      { name: 'Jenkins', connected: false, icon: 'settings', iconClass: 'jenkins', description: 'Integrate with Jenkins pipelines' },
      { name: 'GitLab CI', connected: false, icon: 'merge', iconClass: 'gitlab-ci', description: 'Run in GitLab pipelines' },
      { name: 'CircleCI', connected: false, icon: 'sync', iconClass: 'circleci', description: 'Add to CircleCI workflows' },
    ],
    projectMgmt: [
      { name: 'Jira', connected: true, icon: 'bug_report', iconClass: 'jira', description: 'Sync test cases with issues' },
      { name: 'Linear', connected: false, icon: 'linear_scale', iconClass: 'linear', description: 'Link tests to Linear issues' },
      { name: 'Asana', connected: false, icon: 'task_alt', iconClass: 'asana', description: 'Sync with Asana projects' },
      { name: 'Trello', connected: false, icon: 'dashboard', iconClass: 'trello', description: 'Add tests to Trello cards' },
    ],
    repos: [
      { name: 'GitHub', connected: isProviderConnected('GitHub'), icon: 'code', iconClass: 'github', description: getAccountDescription('GitHub'), SvgIcon: GitHubIcon },
      { name: 'GitLab', connected: isProviderConnected('GitLab'), icon: 'folder_copy', iconClass: 'gitlab', description: getAccountDescription('GitLab'), SvgIcon: GitLabIcon },
      { name: 'Bitbucket', connected: isProviderConnected('Bitbucket'), icon: 'inventory_2', iconClass: 'bitbucket', description: getAccountDescription('Bitbucket'), SvgIcon: BitbucketIcon },
    ],
  };

  const openIntegration = (integration) => {
    setSelectedIntegration({
      ...integration,
      isConnected: integration.connected,
    });
    setIntegrationPanelOpen(true);
  };

  return (
    <div className="settings-layout">
      {/* Settings Sidebar */}
      <div className="settings-sidebar">
        {/* Settings Search */}
        <div className="settings-search">
          <span className="material-symbols-sharp">search</span>
          <input type="text" placeholder="Search settings..." />
        </div>

        <nav className="settings-nav">
          {navGroups.map((group, groupIndex) => (
            <div key={group.label}>
              <div className="settings-nav-group">
                <span className="settings-nav-group-label">{group.label}</span>
                {group.items.map(item => (
                  <button
                    key={item.id}
                    className={`settings-nav-item ${activeSection === item.id ? 'active' : ''}`}
                    onClick={() => setActiveSection(item.id)}
                  >
                    <span className="material-symbols-sharp">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
              {groupIndex < navGroups.length - 1 && <div className="settings-nav-divider"></div>}
            </div>
          ))}
        </nav>
      </div>

      {/* Settings Main Content */}
      <div className="settings-main">
        {activeSection === 'general' && (
          <div className="settings-tab active">
            {/* Tab Header with Breadcrumb */}
            <div className="settings-tab-header">
              <nav className="settings-breadcrumb">
                <span className="breadcrumb-item">Settings</span>
                <span className="material-symbols-sharp breadcrumb-separator">chevron_right</span>
                <span className="breadcrumb-item current">General</span>
              </nav>
              <h2 className="settings-tab-title">General Settings</h2>
              <p className="settings-tab-subtitle">Configure your profile and workspace preferences</p>
            </div>

            <div className="settings-tab-content">
              <div className="settings-panel">
                {/* Profile Section */}
              <div className="settings-section">
                <h3 className="settings-section-title">Profile</h3>
                <div className="profile-section">
                  <div className="profile-avatar-area">
                    <div className="profile-avatar-large">SS</div>
                    <button className="btn btn-outline btn-sm">Change Avatar</button>
                  </div>
                  <div className="settings-form profile-form">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">First Name</label>
                        <input type="text" className="form-input" defaultValue="Saurav" />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Last Name</label>
                        <input type="text" className="form-input" defaultValue="Sarkar" />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email</label>
                      <input type="email" className="form-input" defaultValue="saurav@example.com" disabled />
                      <span className="form-hint">Contact support to change your email address</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preferences Section */}
              <div className="settings-section">
                <h3 className="settings-section-title">Preferences</h3>
                <div className="settings-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Language</label>
                      <select className="form-select">
                        <option>English (US)</option>
                        <option>English (UK)</option>
                        <option>Spanish</option>
                        <option>French</option>
                        <option>German</option>
                        <option>Japanese</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Timezone</label>
                      <select className="form-select">
                        <option>UTC</option>
                        <option>America/New_York (EST)</option>
                        <option>America/Los_Angeles (PST)</option>
                        <option>Europe/London (GMT)</option>
                        <option>Europe/Paris (CET)</option>
                        <option>Asia/Tokyo (JST)</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Default Test Framework</label>
                    <select className="form-select">
                      <option>Playwright</option>
                      <option>Cypress</option>
                      <option>Selenium</option>
                      <option>Jest</option>
                      <option>Robot Framework</option>
                    </select>
                    <span className="form-hint">This framework will be pre-selected when generating test code</span>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Dark Mode</label>
                      <span className="form-hint">Use dark theme across the application</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              {/* AI Settings Section */}
              <div className="settings-section">
                <h3 className="settings-section-title">AI Behavior</h3>
                <div className="settings-form">
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Auto-generate test steps</label>
                      <span className="form-hint">Automatically generate detailed test steps when creating test cases</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Smart test suggestions</label>
                      <span className="form-hint">Get AI-powered suggestions based on your codebase changes</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Include edge cases</label>
                      <span className="form-hint">Automatically generate edge case scenarios in test suites</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="settings-actions">
                <button className="btn btn-secondary">Cancel</button>
                <button className="btn btn-primary">Save Changes</button>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="settings-panel danger-zone">
              <div className="danger-zone-header">
                <span className="material-symbols-sharp">warning</span>
                <h3>Danger Zone</h3>
              </div>
              <div className="danger-zone-content">
                <div className="danger-zone-item">
                  <div className="danger-zone-info">
                    <h4>Export all data</h4>
                    <p>Download a copy of all your test cases, suites, and reports</p>
                  </div>
                  <button className="btn btn-outline">
                    <span className="material-symbols-sharp">download</span>
                    Export Data
                  </button>
                </div>
                <div className="danger-zone-item">
                  <div className="danger-zone-info">
                    <h4>Delete account</h4>
                    <p>Permanently delete your account and all associated data. This action cannot be undone.</p>
                  </div>
                  <button className="btn btn-danger">
                    <span className="material-symbols-sharp">delete_forever</span>
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
            </div>
          </div>
        )}

        {activeSection === 'integrations' && (
          <div className="settings-tab active">
            {/* Tab Header with Breadcrumb */}
            <div className="settings-tab-header">
              <nav className="settings-breadcrumb">
                <span className="breadcrumb-item">Settings</span>
                <span className="material-symbols-sharp breadcrumb-separator">chevron_right</span>
                <span className="breadcrumb-item current">Integrations</span>
              </nav>
              <h2 className="settings-tab-title">Integrations</h2>
              <p className="settings-tab-subtitle">Connect your CI/CD pipelines, project management, and code repositories</p>
            </div>

            <div className="settings-panel">
              {/* CI/CD Pipelines */}
              <div className="settings-section">
                <h3 className="settings-section-title">CI/CD Pipelines</h3>
                <p className="section-description">Run tests automatically in your deployment pipeline</p>
                <div className="integrations-grid">
                  {integrations.cicd.map(int => (
                    <div key={int.name} className={`integration-card ${int.connected ? 'connected' : ''}`}>
                      <div className={`integration-icon ${int.iconClass}`}>
                        <span className="material-symbols-sharp">{int.icon}</span>
                      </div>
                      <div className="integration-info">
                        <h4>{int.name}</h4>
                        <p>{int.description}</p>
                      </div>
                      {int.connected ? (
                        <div className="integration-actions">
                          <span className="integration-status">Connected</span>
                          <button className="btn btn-text btn-sm" onClick={() => openIntegration(int)}>Configure</button>
                        </div>
                      ) : (
                        <button className="btn btn-outline btn-sm" onClick={() => openIntegration(int)}>Connect</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Project Management */}
              <div className="settings-section">
                <h3 className="settings-section-title">Project Management</h3>
                <p className="section-description">Sync test cases with your issue tracking tools</p>
                <div className="integrations-grid">
                  {integrations.projectMgmt.map(int => (
                    <div key={int.name} className={`integration-card ${int.connected ? 'connected' : ''}`}>
                      <div className={`integration-icon ${int.iconClass}`}>
                        <span className="material-symbols-sharp">{int.icon}</span>
                      </div>
                      <div className="integration-info">
                        <h4>{int.name}</h4>
                        <p>{int.description}</p>
                      </div>
                      {int.connected ? (
                        <div className="integration-actions">
                          <span className="integration-status">Connected</span>
                          <button className="btn btn-text btn-sm" onClick={() => openIntegration(int)}>Configure</button>
                        </div>
                      ) : (
                        <button className="btn btn-outline btn-sm" onClick={() => openIntegration(int)}>Connect</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Code Repositories */}
              <div className="settings-section">
                <h3 className="settings-section-title">Code Repositories</h3>
                <p className="section-description">Connect repositories to analyze code and generate better tests</p>
                <div className="integrations-grid">
                  {integrations.repos.map(int => {
                    const SvgIcon = int.SvgIcon;
                    return (
                      <div key={int.name} className={`integration-card ${int.connected ? 'connected' : ''}`}>
                        <div className={`integration-icon ${int.iconClass}`}>
                          {SvgIcon ? <SvgIcon /> : <span className="material-symbols-sharp">{int.icon}</span>}
                        </div>
                        <div className="integration-info">
                          <h4>{int.name}</h4>
                          <p>{int.description}</p>
                        </div>
                        {int.connected ? (
                          <div className="integration-actions">
                            <span className="integration-status">Connected</span>
                            <button className="btn btn-text btn-sm" onClick={() => openIntegration(int)}>Manage</button>
                          </div>
                        ) : (
                          <button className="btn btn-outline btn-sm" onClick={() => openIntegration(int)}>Connect</button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'notifications' && (
          <div className="settings-tab active">
            {/* Tab Header with Breadcrumb */}
            <div className="settings-tab-header">
              <nav className="settings-breadcrumb">
                <span className="breadcrumb-item">Settings</span>
                <span className="material-symbols-sharp breadcrumb-separator">chevron_right</span>
                <span className="breadcrumb-item current">Notifications</span>
              </nav>
              <h2 className="settings-tab-title">Notifications</h2>
              <p className="settings-tab-subtitle">Manage how and where you receive notifications</p>
            </div>

            <div className="settings-panel">
              {/* Email Notifications */}
              <div className="settings-section">
                <h3 className="settings-section-title">Email Notifications</h3>
                <div className="settings-form">
                  <div className="form-group">
                    <label className="form-label">Email Digest Frequency</label>
                    <select className="form-select">
                      <option>Real-time</option>
                      <option>Daily digest</option>
                      <option>Weekly digest</option>
                      <option>Never</option>
                    </select>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Test run completed</label>
                      <span className="form-hint">Get notified when a test run finishes</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Test failures</label>
                      <span className="form-hint">Get notified immediately when tests fail</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Weekly summary report</label>
                      <span className="form-hint">Receive a weekly digest of test activity and coverage</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Team mentions</label>
                      <span className="form-hint">Get notified when someone mentions you in comments</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              {/* In-App Notifications */}
              <div className="settings-section">
                <h3 className="settings-section-title">In-App Notifications</h3>
                <div className="settings-form">
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Browser notifications</label>
                      <span className="form-hint">Show desktop notifications for important events</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Sound alerts</label>
                      <span className="form-hint">Play sound when notifications arrive</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Slack Integration */}
              <div className="settings-section">
                <h3 className="settings-section-title">Slack</h3>
                <div className="notification-integration">
                  <div className="notification-integration-header">
                    <div className="integration-icon slack-icon">
                      <span className="material-symbols-sharp">tag</span>
                    </div>
                    <div className="integration-info">
                      <h4>Slack Workspace</h4>
                      <p className="integration-status connected">Connected to #testing-alerts</p>
                    </div>
                    <button className="btn btn-outline btn-sm">Configure</button>
                  </div>
                  <div className="settings-form">
                    <div className="form-group toggle-group">
                      <div className="toggle-info">
                        <label className="form-label">Test run notifications</label>
                        <span className="form-hint">Post test run results to Slack channel</span>
                      </div>
                      <label className="toggle">
                        <input type="checkbox" defaultChecked />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                    <div className="form-group toggle-group">
                      <div className="toggle-info">
                        <label className="form-label">Failure alerts only</label>
                        <span className="form-hint">Only notify Slack when tests fail</span>
                      </div>
                      <label className="toggle">
                        <input type="checkbox" />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Microsoft Teams Integration */}
              <div className="settings-section">
                <h3 className="settings-section-title">Microsoft Teams</h3>
                <div className="notification-integration">
                  <div className="notification-integration-header">
                    <div className="integration-icon teams-icon">
                      <span className="material-symbols-sharp">groups</span>
                    </div>
                    <div className="integration-info">
                      <h4>Microsoft Teams</h4>
                      <p className="integration-status not-connected">Not connected</p>
                    </div>
                    <button className="btn btn-primary btn-sm">Connect</button>
                  </div>
                </div>
              </div>

              {/* Webhooks */}
              <div className="settings-section">
                <h3 className="settings-section-title">Webhooks</h3>
                <div className="settings-form">
                  <div className="form-group">
                    <label className="form-label">Webhook URL</label>
                    <div className="input-with-action">
                      <input type="url" className="form-input" placeholder="https://your-server.com/webhook" />
                      <button className="btn btn-outline btn-sm">Test</button>
                    </div>
                    <span className="form-hint">We'll POST JSON payloads to this URL for all events</span>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Enable webhooks</label>
                      <span className="form-hint">Send event data to your custom endpoint</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="settings-actions">
                <button className="btn btn-secondary">Cancel</button>
                <button className="btn btn-primary">Save Changes</button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'team' && (
          <div className="settings-tab active">
            {/* Tab Header with Breadcrumb */}
            <div className="settings-tab-header">
              <nav className="settings-breadcrumb">
                <span className="breadcrumb-item">Settings</span>
                <span className="material-symbols-sharp breadcrumb-separator">chevron_right</span>
                <span className="breadcrumb-item current">Team</span>
              </nav>
              <h2 className="settings-tab-title">Team Management</h2>
              <p className="settings-tab-subtitle">Manage team members, roles, and permissions</p>
            </div>

            <div className="settings-panel">
              {/* Team Stats */}
              <div className="team-stats">
                <div className="team-stat">
                  <span className="stat-value">3</span>
                  <span className="stat-label">Members</span>
                </div>
                <div className="team-stat">
                  <span className="stat-value">10</span>
                  <span className="stat-label">Seats Available</span>
                </div>
                <div className="team-stat">
                  <span className="stat-value">1</span>
                  <span className="stat-label">Pending Invites</span>
                </div>
              </div>

              {/* Team Actions */}
              <div className="team-header-actions">
                <div className="team-search">
                  <span className="material-symbols-sharp">search</span>
                  <input type="text" placeholder="Search members..." className="form-input" />
                </div>
                <button className="btn btn-primary">
                  <span className="material-symbols-sharp">person_add</span>
                  Invite Member
                </button>
              </div>

              {/* Team Members List */}
              <div className="team-section">
                <h4 className="team-section-title">Active Members (2)</h4>
                <div className="team-list">
                  <div className="team-member">
                    <div className="member-avatar">SS</div>
                    <div className="member-info">
                      <span className="member-name">Saurav Sarkar <span className="member-badge owner">Owner</span></span>
                      <span className="member-email">saurav@example.com</span>
                    </div>
                    <select className="form-select role-select" disabled>
                      <option>Admin</option>
                    </select>
                    <span className="member-status active">Active</span>
                    <div className="member-actions">
                      <button className="icon-btn" disabled title="Cannot modify owner">
                        <span className="material-symbols-sharp">more_vert</span>
                      </button>
                    </div>
                  </div>
                  <div className="team-member">
                    <div className="member-avatar" style={{ background: '#64B5F6' }}>JD</div>
                    <div className="member-info">
                      <span className="member-name">John Doe</span>
                      <span className="member-email">john@example.com</span>
                    </div>
                    <select className="form-select role-select" defaultValue="Editor">
                      <option>Admin</option>
                      <option>Editor</option>
                      <option>Viewer</option>
                    </select>
                    <span className="member-status active">Active</span>
                    <div className="member-actions">
                      <button className="icon-btn">
                        <span className="material-symbols-sharp">more_vert</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pending Invitations */}
              <div className="team-section">
                <h4 className="team-section-title">Pending Invitations (1)</h4>
                <div className="team-list">
                  <div className="team-member pending">
                    <div className="member-avatar" style={{ background: '#BA68C8' }}>JS</div>
                    <div className="member-info">
                      <span className="member-name">Jane Smith</span>
                      <span className="member-email">jane@example.com</span>
                      <span className="invite-sent">Invited 2 days ago</span>
                    </div>
                    <select className="form-select role-select" defaultValue="Viewer">
                      <option>Admin</option>
                      <option>Editor</option>
                      <option>Viewer</option>
                    </select>
                    <span className="member-status pending">Pending</span>
                    <div className="member-actions">
                      <button className="btn btn-text btn-sm">Resend</button>
                      <button className="btn btn-text btn-sm btn-danger">Revoke</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Role Permissions Info */}
              <div className="settings-section">
                <h3 className="settings-section-title">Role Permissions</h3>
                <div className="role-permissions-grid">
                  <div className="role-card">
                    <h4>Admin</h4>
                    <ul className="permission-list">
                      <li><span className="material-symbols-sharp">check</span> Full access to all features</li>
                      <li><span className="material-symbols-sharp">check</span> Manage team members</li>
                      <li><span className="material-symbols-sharp">check</span> Billing & settings access</li>
                    </ul>
                  </div>
                  <div className="role-card">
                    <h4>Editor</h4>
                    <ul className="permission-list">
                      <li><span className="material-symbols-sharp">check</span> Create & edit test cases</li>
                      <li><span className="material-symbols-sharp">check</span> Run tests & view reports</li>
                      <li><span className="material-symbols-sharp">close</span> No billing access</li>
                    </ul>
                  </div>
                  <div className="role-card">
                    <h4>Viewer</h4>
                    <ul className="permission-list">
                      <li><span className="material-symbols-sharp">check</span> View test cases & reports</li>
                      <li><span className="material-symbols-sharp">close</span> Cannot create or edit</li>
                      <li><span className="material-symbols-sharp">close</span> No settings access</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'billing' && (
          <div className="settings-tab active">
            {/* Tab Header with Breadcrumb */}
            <div className="settings-tab-header">
              <nav className="settings-breadcrumb">
                <span className="breadcrumb-item">Settings</span>
                <span className="material-symbols-sharp breadcrumb-separator">chevron_right</span>
                <span className="breadcrumb-item current">Billing</span>
              </nav>
              <h2 className="settings-tab-title">Billing & Usage</h2>
              <p className="settings-tab-subtitle">Manage your subscription, usage, and payment methods</p>
            </div>

            <div className="billing-content">
              {/* Current Plan Card */}
              <div className="billing-card plan-card">
                <div className="plan-header">
                  <div className="plan-info">
                    <span className="plan-badge">Current Plan</span>
                    <h3 className="plan-name">Professional</h3>
                    <p className="plan-price">$49<span>/month</span> <span className="plan-billing-cycle">+ usage</span></p>
                  </div>
                  <div className="plan-actions">
                    <button className="btn btn-outline">Change Plan</button>
                    <button className="btn btn-primary">Upgrade to Enterprise</button>
                  </div>
                </div>
                <div className="plan-features">
                  <div className="feature-item">
                    <span className="material-symbols-sharp">check</span>
                    Unlimited test cases
                  </div>
                  <div className="feature-item">
                    <span className="material-symbols-sharp">check</span>
                    Up to 10 team members
                  </div>
                  <div className="feature-item">
                    <span className="material-symbols-sharp">check</span>
                    5,000 AI generations included
                  </div>
                  <div className="feature-item">
                    <span className="material-symbols-sharp">check</span>
                    All integrations
                  </div>
                </div>
                <div className="plan-renewal">
                  <span className="material-symbols-sharp">event</span>
                  Next billing date: January 1, 2025
                </div>
              </div>

              {/* Usage Stats with Hybrid Pricing */}
              <div className="billing-card usage-card">
                <div className="usage-header">
                  <h3 className="card-title">Current Billing Period</h3>
                  <span className="billing-period">Dec 1 - Dec 31, 2024</span>
                </div>
                <div className="usage-stats">
                  <div className="usage-item">
                    <div className="usage-info">
                      <span className="usage-label">AI Generations (Included)</span>
                      <span className="usage-value">3,247 / 5,000</span>
                    </div>
                    <div className="usage-bar">
                      <div className="usage-fill" style={{ width: '65%' }}></div>
                    </div>
                  </div>
                  <div className="usage-item overage">
                    <div className="usage-info">
                      <span className="usage-label">Additional Generations</span>
                      <span className="usage-value">247 <span className="usage-cost">@ $0.02/ea = $4.94</span></span>
                    </div>
                    <div className="usage-bar overage-bar">
                      <div className="usage-fill overage-fill" style={{ width: '100%' }}></div>
                    </div>
                  </div>
                  <div className="usage-item">
                    <div className="usage-info">
                      <span className="usage-label">Team Seats</span>
                      <span className="usage-value">3 / 10</span>
                    </div>
                    <div className="usage-bar">
                      <div className="usage-fill" style={{ width: '30%' }}></div>
                    </div>
                  </div>
                  <div className="usage-item">
                    <div className="usage-info">
                      <span className="usage-label">Storage</span>
                      <span className="usage-value">2.4 GB / 10 GB</span>
                    </div>
                    <div className="usage-bar">
                      <div className="usage-fill" style={{ width: '24%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="usage-estimate">
                  <div className="estimate-label">Estimated this month</div>
                  <div className="estimate-breakdown">
                    <span>Base: $49.00</span>
                    <span>+</span>
                    <span>Usage: $4.94</span>
                    <span>=</span>
                    <strong>$53.94</strong>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="billing-card payment-card">
                <h3 className="card-title">Payment Method</h3>
                <div className="payment-method">
                  <div className="payment-card-info">
                    <div className="card-brand">
                      <span className="material-symbols-sharp">credit_card</span>
                      <span>Visa ending in 4242</span>
                    </div>
                    <span className="card-expiry">Expires 12/2026</span>
                  </div>
                  <button className="btn btn-outline btn-sm">Update</button>
                </div>
                <div className="billing-address">
                  <h4>Billing Address</h4>
                  <p>Saurav Sarkar<br/>123 Tech Street<br/>San Francisco, CA 94102</p>
                  <button className="btn btn-text btn-sm">Edit Address</button>
                </div>
              </div>

              {/* Invoice History */}
              <div className="billing-card invoices-card">
                <div className="invoices-header">
                  <h3 className="card-title">Invoice History</h3>
                  <button className="btn btn-text btn-sm">
                    <span className="material-symbols-sharp">download</span>
                    Download All
                  </button>
                </div>
                <div className="invoices-list">
                  <div className="invoice-item">
                    <div className="invoice-info">
                      <span className="invoice-date">Dec 1, 2024</span>
                      <span className="invoice-id">INV-2024-012</span>
                    </div>
                    <span className="invoice-description">Professional + Usage</span>
                    <span className="invoice-amount">$52.40</span>
                    <span className="invoice-status paid">Paid</span>
                    <button className="btn btn-text btn-sm">
                      <span className="material-symbols-sharp">download</span>
                    </button>
                  </div>
                  <div className="invoice-item">
                    <div className="invoice-info">
                      <span className="invoice-date">Nov 1, 2024</span>
                      <span className="invoice-id">INV-2024-011</span>
                    </div>
                    <span className="invoice-description">Professional + Usage</span>
                    <span className="invoice-amount">$49.00</span>
                    <span className="invoice-status paid">Paid</span>
                    <button className="btn btn-text btn-sm">
                      <span className="material-symbols-sharp">download</span>
                    </button>
                  </div>
                  <div className="invoice-item">
                    <div className="invoice-info">
                      <span className="invoice-date">Oct 1, 2024</span>
                      <span className="invoice-id">INV-2024-010</span>
                    </div>
                    <span className="invoice-description">Professional + Usage</span>
                    <span className="invoice-amount">$56.80</span>
                    <span className="invoice-status paid">Paid</span>
                    <button className="btn btn-text btn-sm">
                      <span className="material-symbols-sharp">download</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'api' && (
          <div className="settings-tab active">
            {/* Tab Header with Breadcrumb */}
            <div className="settings-tab-header">
              <nav className="settings-breadcrumb">
                <span className="breadcrumb-item">Settings</span>
                <span className="material-symbols-sharp breadcrumb-separator">chevron_right</span>
                <span className="breadcrumb-item current">API Keys</span>
              </nav>
              <h2 className="settings-tab-title">API Keys & Tokens</h2>
              <p className="settings-tab-subtitle">Manage API access, webhooks, and external AI providers</p>
            </div>

            <div className="settings-panel api-keys-panel">
              {/* Quick Stats Bar */}
              <div className="api-stats-bar">
                <div className="api-stat">
                  <span className="api-stat-value">2</span>
                  <span className="api-stat-label">Active Keys</span>
                </div>
                <div className="api-stat">
                  <span className="api-stat-value">1,000</span>
                  <span className="api-stat-label">Requests/min</span>
                </div>
                <div className="api-stat">
                  <span className="api-stat-value">847</span>
                  <span className="api-stat-label">API Calls Today</span>
                </div>
                <div className="api-stat">
                  <span className="api-stat-value">99.9%</span>
                  <span className="api-stat-label">Uptime</span>
                </div>
              </div>

              {/* Personal API Keys */}
              <div className="settings-section api-keys-section">
                <div className="section-header-with-action">
                  <div>
                    <h3 className="settings-section-title">Personal API Keys</h3>
                    <p className="section-description">Use these keys to access the Coco TestAI API programmatically</p>
                  </div>
                  <button className="btn btn-primary">
                    <span className="material-symbols-sharp">add</span>
                    Generate New Key
                  </button>
                </div>

                <div className="api-keys-grid">
                  {/* Production Key Card */}
                  <div className="api-key-card">
                    <div className="api-key-card-header">
                      <div className="api-key-icon-badge active">
                        <span className="material-symbols-sharp">key</span>
                      </div>
                      <div className="api-key-header-info">
                        <span className="api-key-name">Production API Key</span>
                        <span className="api-key-status active">
                          <span className="status-dot"></span>
                          Active
                        </span>
                      </div>
                      <div className="api-key-menu">
                        <button className="icon-btn" title="More options">
                          <span className="material-symbols-sharp">more_vert</span>
                        </button>
                      </div>
                    </div>

                    <div className="api-key-card-body">
                      <div className="api-key-value-row">
                        <code className="api-key-masked">coco_sk_live_••••••••••••••••••••1234</code>
                        <div className="api-key-value-actions">
                          <button className="icon-btn" title="Show key">
                            <span className="material-symbols-sharp">visibility</span>
                          </button>
                          <button className="icon-btn" title="Copy to clipboard">
                            <span className="material-symbols-sharp">content_copy</span>
                          </button>
                        </div>
                      </div>

                      <div className="api-key-permissions">
                        <span className="permission-badge full">Full Access</span>
                        <span className="permission-badge">Read</span>
                        <span className="permission-badge">Write</span>
                        <span className="permission-badge">Delete</span>
                      </div>
                    </div>

                    <div className="api-key-card-footer">
                      <div className="api-key-meta-grid">
                        <div className="meta-item">
                          <span className="material-symbols-sharp">calendar_today</span>
                          <span>Created Dec 1, 2024</span>
                        </div>
                        <div className="meta-item">
                          <span className="material-symbols-sharp">schedule</span>
                          <span>Last used 2 hours ago</span>
                        </div>
                        <div className="meta-item">
                          <span className="material-symbols-sharp">bar_chart</span>
                          <span>3,421 requests this month</span>
                        </div>
                        <div className="meta-item expires-soon">
                          <span className="material-symbols-sharp">event</span>
                          <span>Expires in 45 days</span>
                        </div>
                      </div>
                      <div className="api-key-card-actions">
                        <button className="btn btn-outline btn-sm">Rotate Key</button>
                        <button className="btn btn-text btn-sm btn-danger">Revoke</button>
                      </div>
                    </div>
                  </div>

                  {/* Development Key Card */}
                  <div className="api-key-card">
                    <div className="api-key-card-header">
                      <div className="api-key-icon-badge">
                        <span className="material-symbols-sharp">key</span>
                      </div>
                      <div className="api-key-header-info">
                        <span className="api-key-name">Development Key</span>
                        <span className="api-key-status inactive">
                          <span className="status-dot"></span>
                          Never Used
                        </span>
                      </div>
                      <div className="api-key-menu">
                        <button className="icon-btn" title="More options">
                          <span className="material-symbols-sharp">more_vert</span>
                        </button>
                      </div>
                    </div>

                    <div className="api-key-card-body">
                      <div className="api-key-value-row">
                        <code className="api-key-masked">coco_sk_test_••••••••••••••••••••5678</code>
                        <div className="api-key-value-actions">
                          <button className="icon-btn" title="Show key">
                            <span className="material-symbols-sharp">visibility</span>
                          </button>
                          <button className="icon-btn" title="Copy to clipboard">
                            <span className="material-symbols-sharp">content_copy</span>
                          </button>
                        </div>
                      </div>

                      <div className="api-key-permissions">
                        <span className="permission-badge read-only">Read Only</span>
                        <span className="permission-badge">Read</span>
                      </div>
                    </div>

                    <div className="api-key-card-footer">
                      <div className="api-key-meta-grid">
                        <div className="meta-item">
                          <span className="material-symbols-sharp">calendar_today</span>
                          <span>Created Nov 15, 2024</span>
                        </div>
                        <div className="meta-item muted">
                          <span className="material-symbols-sharp">schedule</span>
                          <span>Never used</span>
                        </div>
                        <div className="meta-item muted">
                          <span className="material-symbols-sharp">bar_chart</span>
                          <span>0 requests</span>
                        </div>
                        <div className="meta-item">
                          <span className="material-symbols-sharp">event</span>
                          <span>No expiration</span>
                        </div>
                      </div>
                      <div className="api-key-card-actions">
                        <button className="btn btn-outline btn-sm">Rotate Key</button>
                        <button className="btn btn-text btn-sm btn-danger">Revoke</button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* API Documentation Link */}
                <div className="api-docs-banner">
                  <div className="api-docs-content">
                    <span className="material-symbols-sharp">menu_book</span>
                    <div>
                      <h4>API Documentation</h4>
                      <p>Learn how to integrate Coco TestAI into your workflow with our comprehensive API docs.</p>
                    </div>
                  </div>
                  <button className="btn btn-outline">
                    View Docs
                    <span className="material-symbols-sharp">arrow_forward</span>
                  </button>
                </div>
              </div>

              {/* Webhook Secrets */}
              <div className="settings-section webhook-section">
                <div className="section-header-with-action">
                  <div>
                    <h3 className="settings-section-title">Webhook Configuration</h3>
                    <p className="section-description">Configure webhooks to receive real-time notifications about test events</p>
                  </div>
                  <button className="btn btn-outline">
                    <span className="material-symbols-sharp">add</span>
                    Add Endpoint
                  </button>
                </div>

                <div className="webhook-card">
                  <div className="webhook-card-header">
                    <div className="webhook-icon">
                      <span className="material-symbols-sharp">webhook</span>
                    </div>
                    <div className="webhook-header-info">
                      <span className="webhook-url">https://api.yourcompany.com/webhooks/coco</span>
                      <span className="webhook-status active">
                        <span className="status-dot"></span>
                        Active
                      </span>
                    </div>
                  </div>

                  <div className="webhook-card-body">
                    <div className="webhook-secret-row">
                      <label>Signing Secret</label>
                      <div className="secret-value-display">
                        <code>whsec_••••••••••••••••••••abcd</code>
                        <div className="secret-actions">
                          <button className="icon-btn" title="Show secret">
                            <span className="material-symbols-sharp">visibility</span>
                          </button>
                          <button className="icon-btn" title="Copy">
                            <span className="material-symbols-sharp">content_copy</span>
                          </button>
                          <button className="icon-btn" title="Regenerate">
                            <span className="material-symbols-sharp">refresh</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="webhook-events">
                      <label>Subscribed Events</label>
                      <div className="event-badges">
                        <span className="event-badge">test.completed</span>
                        <span className="event-badge">test.failed</span>
                        <span className="event-badge">suite.completed</span>
                        <span className="event-badge">report.generated</span>
                      </div>
                    </div>
                  </div>

                  <div className="webhook-card-footer">
                    <div className="webhook-meta">
                      <span className="meta-item">
                        <span className="material-symbols-sharp">check_circle</span>
                        Last delivery: 5 min ago
                      </span>
                      <span className="meta-item">
                        <span className="material-symbols-sharp">bar_chart</span>
                        124 deliveries today
                      </span>
                    </div>
                    <div className="webhook-actions">
                      <button className="btn btn-text btn-sm">Test Webhook</button>
                      <button className="btn btn-text btn-sm">View Logs</button>
                      <button className="btn btn-outline btn-sm">Configure</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Provider Keys - BYOK */}
              <div className="settings-section byok-section">
                <div className="section-header-with-action">
                  <div>
                    <h3 className="settings-section-title">AI Provider Keys</h3>
                    <p className="section-description">Bring your own API keys to use your preferred AI providers</p>
                  </div>
                  <span className="byok-badge">
                    <span className="material-symbols-sharp">verified</span>
                    BYOK Enabled
                  </span>
                </div>

                <div className="provider-cards-grid">
                  {/* OpenAI */}
                  <div className="provider-card configured">
                    <div className="provider-card-header">
                      <div className="provider-logo openai">
                        <span className="material-symbols-sharp">auto_awesome</span>
                      </div>
                      <div className="provider-header-info">
                        <h4>OpenAI</h4>
                        <span className="provider-models">GPT-4o, GPT-4, GPT-3.5</span>
                      </div>
                      <div className="provider-status-badge configured">
                        <span className="material-symbols-sharp">check_circle</span>
                        Connected
                      </div>
                    </div>
                    <div className="provider-card-body">
                      <div className="provider-key-display">
                        <code>sk-••••••••••••••••••••a1b2</code>
                        <button className="icon-btn" title="Edit key">
                          <span className="material-symbols-sharp">edit</span>
                        </button>
                      </div>
                      <div className="provider-usage">
                        <div className="usage-bar-mini">
                          <div className="usage-fill" style={{ width: '65%' }}></div>
                        </div>
                        <span className="usage-text">$32.50 / $50 budget this month</span>
                      </div>
                    </div>
                    <div className="provider-card-footer">
                      <button className="btn btn-text btn-sm">Test Connection</button>
                      <button className="btn btn-outline btn-sm">Update Key</button>
                    </div>
                  </div>

                  {/* Anthropic */}
                  <div className="provider-card">
                    <div className="provider-card-header">
                      <div className="provider-logo anthropic">
                        <span className="material-symbols-sharp">psychology</span>
                      </div>
                      <div className="provider-header-info">
                        <h4>Anthropic</h4>
                        <span className="provider-models">Claude 3.5, Claude 3</span>
                      </div>
                      <div className="provider-status-badge not-configured">
                        <span className="material-symbols-sharp">radio_button_unchecked</span>
                        Not Connected
                      </div>
                    </div>
                    <div className="provider-card-body empty">
                      <div className="empty-provider-message">
                        <span className="material-symbols-sharp">key_off</span>
                        <p>No API key configured</p>
                      </div>
                    </div>
                    <div className="provider-card-footer">
                      <button className="btn btn-primary btn-sm">
                        <span className="material-symbols-sharp">add</span>
                        Add API Key
                      </button>
                    </div>
                  </div>

                  {/* Google AI */}
                  <div className="provider-card">
                    <div className="provider-card-header">
                      <div className="provider-logo google">
                        <span className="material-symbols-sharp">diamond</span>
                      </div>
                      <div className="provider-header-info">
                        <h4>Google AI</h4>
                        <span className="provider-models">Gemini Pro, Gemini Ultra</span>
                      </div>
                      <div className="provider-status-badge not-configured">
                        <span className="material-symbols-sharp">radio_button_unchecked</span>
                        Not Connected
                      </div>
                    </div>
                    <div className="provider-card-body empty">
                      <div className="empty-provider-message">
                        <span className="material-symbols-sharp">key_off</span>
                        <p>No API key configured</p>
                      </div>
                    </div>
                    <div className="provider-card-footer">
                      <button className="btn btn-primary btn-sm">
                        <span className="material-symbols-sharp">add</span>
                        Add API Key
                      </button>
                    </div>
                  </div>

                  {/* Azure OpenAI */}
                  <div className="provider-card">
                    <div className="provider-card-header">
                      <div className="provider-logo azure">
                        <span className="material-symbols-sharp">cloud</span>
                      </div>
                      <div className="provider-header-info">
                        <h4>Azure OpenAI</h4>
                        <span className="provider-models">GPT-4, GPT-3.5 (Enterprise)</span>
                      </div>
                      <div className="provider-status-badge not-configured">
                        <span className="material-symbols-sharp">radio_button_unchecked</span>
                        Not Connected
                      </div>
                    </div>
                    <div className="provider-card-body empty">
                      <div className="empty-provider-message">
                        <span className="material-symbols-sharp">key_off</span>
                        <p>No API key configured</p>
                      </div>
                    </div>
                    <div className="provider-card-footer">
                      <button className="btn btn-primary btn-sm">
                        <span className="material-symbols-sharp">add</span>
                        Add API Key
                      </button>
                    </div>
                  </div>
                </div>

                <div className="byok-info-banner">
                  <span className="material-symbols-sharp">info</span>
                  <div>
                    <strong>Why bring your own keys?</strong>
                    <p>Using your own API keys means AI usage won't count against your Coco TestAI quota. You get full control over costs and can use enterprise features from each provider. All keys are encrypted with AES-256 and stored securely.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'security' && (
          <div className="settings-tab active">
            {/* Tab Header with Breadcrumb */}
            <div className="settings-tab-header">
              <nav className="settings-breadcrumb">
                <span className="breadcrumb-item">Settings</span>
                <span className="material-symbols-sharp breadcrumb-separator">chevron_right</span>
                <span className="breadcrumb-item current">Security</span>
              </nav>
              <h2 className="settings-tab-title">Security</h2>
              <p className="settings-tab-subtitle">Manage authentication, sessions, and security settings</p>
            </div>

            <div className="settings-panel">
              {/* Password Section */}
              <div className="settings-section">
                <h3 className="settings-section-title">Password</h3>
                <div className="security-item">
                  <div className="security-info">
                    <h4>Change Password</h4>
                    <p>Last changed 45 days ago</p>
                  </div>
                  <button className="btn btn-outline">Change Password</button>
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div className="settings-section">
                <h3 className="settings-section-title">Two-Factor Authentication</h3>
                <div className="security-item highlight">
                  <div className="security-icon enabled">
                    <span className="material-symbols-sharp">verified_user</span>
                  </div>
                  <div className="security-info">
                    <h4>Authenticator App <span className="security-badge enabled">Enabled</span></h4>
                    <p>Use an authenticator app to generate one-time codes</p>
                  </div>
                  <button className="btn btn-outline">Manage</button>
                </div>
                <div className="security-item">
                  <div className="security-icon">
                    <span className="material-symbols-sharp">sms</span>
                  </div>
                  <div className="security-info">
                    <h4>SMS Backup <span className="security-badge">Not configured</span></h4>
                    <p>Receive codes via text message as a backup</p>
                  </div>
                  <button className="btn btn-outline">Set Up</button>
                </div>
                <div className="security-item">
                  <div className="security-icon">
                    <span className="material-symbols-sharp">key</span>
                  </div>
                  <div className="security-info">
                    <h4>Recovery Codes</h4>
                    <p>8 of 10 recovery codes remaining</p>
                  </div>
                  <button className="btn btn-text">View Codes</button>
                </div>
              </div>

              {/* SSO/SAML */}
              <div className="settings-section">
                <h3 className="settings-section-title">Single Sign-On (SSO)</h3>
                <div className="sso-card">
                  <div className="sso-status">
                    <span className="material-symbols-sharp">domain</span>
                    <div>
                      <h4>SAML SSO</h4>
                      <p>Configure enterprise single sign-on for your organization</p>
                    </div>
                  </div>
                  <span className="enterprise-badge">Enterprise</span>
                </div>
                <div className="settings-form">
                  <div className="form-group">
                    <label className="form-label">SSO Provider</label>
                    <select className="form-select">
                      <option>Select provider...</option>
                      <option>Okta</option>
                      <option>Azure AD</option>
                      <option>Google Workspace</option>
                      <option>OneLogin</option>
                      <option>Custom SAML</option>
                    </select>
                  </div>
                  <div className="form-group toggle-group">
                    <div className="toggle-info">
                      <label className="form-label">Enforce SSO</label>
                      <span className="form-hint">Require all team members to sign in via SSO</span>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Active Sessions */}
              <div className="settings-section">
                <div className="section-header-with-action">
                  <div>
                    <h3 className="settings-section-title">Active Sessions</h3>
                    <p className="section-description">Devices where you're currently signed in</p>
                  </div>
                  <button className="btn btn-text btn-danger">Sign Out All</button>
                </div>

                <div className="sessions-list">
                  <div className="session-item current">
                    <div className="session-icon">
                      <span className="material-symbols-sharp">laptop_mac</span>
                    </div>
                    <div className="session-info">
                      <h4>MacBook Pro - Chrome <span className="current-badge">Current</span></h4>
                      <p>San Francisco, CA, USA &bull; Last active now</p>
                    </div>
                  </div>
                  <div className="session-item">
                    <div className="session-icon">
                      <span className="material-symbols-sharp">phone_iphone</span>
                    </div>
                    <div className="session-info">
                      <h4>iPhone 15 Pro - Safari</h4>
                      <p>San Francisco, CA, USA &bull; Last active 2 hours ago</p>
                    </div>
                    <button className="btn btn-text btn-sm">Revoke</button>
                  </div>
                  <div className="session-item">
                    <div className="session-icon">
                      <span className="material-symbols-sharp">desktop_windows</span>
                    </div>
                    <div className="session-info">
                      <h4>Windows PC - Firefox</h4>
                      <p>New York, NY, USA &bull; Last active 3 days ago</p>
                    </div>
                    <button className="btn btn-text btn-sm">Revoke</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Settings;

function Team() {
  const members = [
    { id: 1, name: 'Saurav Sarkar', email: 'saurav@company.com', role: 'Admin', initials: 'SS', status: 'active' },
    { id: 2, name: 'John Doe', email: 'john@company.com', role: 'Developer', initials: 'JD', status: 'active' },
    { id: 3, name: 'Sarah Lee', email: 'sarah@company.com', role: 'QA Lead', initials: 'SL', status: 'active' },
    { id: 4, name: 'Mike Kim', email: 'mike@company.com', role: 'Developer', initials: 'MK', status: 'away' },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">Team</h1>
          <p className="page-subtitle">Manage your team members and roles</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary">
            <span className="material-symbols-sharp">person_add</span>
            Invite Member
          </button>
        </div>
      </div>

      {/* Team Stats */}
      <div className="stats-grid-dashboard" style={{ marginBottom: '24px' }}>
        <div className="stat-card-dashboard">
          <div className="stat-icon stat-icon-blue">
            <span className="material-symbols-sharp">group</span>
          </div>
          <div className="stat-content">
            <span className="stat-value">{members.length}</span>
            <span className="stat-label">Team Members</span>
          </div>
        </div>
        <div className="stat-card-dashboard">
          <div className="stat-icon stat-icon-green">
            <span className="material-symbols-sharp">circle</span>
          </div>
          <div className="stat-content">
            <span className="stat-value">{members.filter(m => m.status === 'active').length}</span>
            <span className="stat-label">Active Now</span>
          </div>
        </div>
        <div className="stat-card-dashboard">
          <div className="stat-icon stat-icon-orange">
            <span className="material-symbols-sharp">mail</span>
          </div>
          <div className="stat-content">
            <span className="stat-value">2</span>
            <span className="stat-label">Pending Invites</span>
          </div>
        </div>
      </div>

      {/* Team Members List */}
      <div className="dashboard-card">
        <div className="card-header">
          <h3 className="card-title">Members</h3>
          <div className="card-actions">
            <div className="search-input-wrapper" style={{ width: '200px' }}>
              <span className="material-symbols-sharp">search</span>
              <input type="text" placeholder="Search members..." />
            </div>
          </div>
        </div>
        <div className="team-list">
          {members.map(member => (
            <div key={member.id} className="team-member-row">
              <div className="member-info">
                <div className={`avatar ${member.status === 'active' ? 'online' : ''}`}>
                  {member.initials}
                </div>
                <div className="member-details">
                  <span className="member-name">{member.name}</span>
                  <span className="member-email">{member.email}</span>
                </div>
              </div>
              <div className="member-role">
                <span className={`role-badge ${member.role.toLowerCase().replace(' ', '-')}`}>
                  {member.role}
                </span>
              </div>
              <div className="member-status">
                <span className={`status-indicator ${member.status}`}></span>
                <span>{member.status === 'active' ? 'Active' : 'Away'}</span>
              </div>
              <div className="member-actions">
                <button className="btn btn-icon-sm">
                  <span className="material-symbols-sharp">edit</span>
                </button>
                <button className="btn btn-icon-sm">
                  <span className="material-symbols-sharp">more_vert</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Roles & Permissions */}
      <div className="dashboard-card">
        <div className="card-header">
          <h3 className="card-title">Roles & Permissions</h3>
          <button className="btn btn-ghost">
            <span className="material-symbols-sharp">add</span>
            Create Role
          </button>
        </div>
        <div className="roles-grid">
          <div className="role-card">
            <h4>Admin</h4>
            <p>Full access to all features</p>
            <span className="role-count">1 member</span>
          </div>
          <div className="role-card">
            <h4>QA Lead</h4>
            <p>Manage tests and reports</p>
            <span className="role-count">1 member</span>
          </div>
          <div className="role-card">
            <h4>Developer</h4>
            <p>Create and run tests</p>
            <span className="role-count">2 members</span>
          </div>
          <div className="role-card">
            <h4>Viewer</h4>
            <p>View-only access</p>
            <span className="role-count">0 members</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default Team;

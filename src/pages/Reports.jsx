function Reports() {
  const reports = [
    { id: 1, name: 'Weekly Test Summary', type: 'Automated', date: 'Jan 6, 2025', status: 'Ready' },
    { id: 2, name: 'Coverage Analysis', type: 'On-demand', date: 'Jan 5, 2025', status: 'Ready' },
    { id: 3, name: 'Compliance Report', type: 'Scheduled', date: 'Jan 4, 2025', status: 'Ready' },
    { id: 4, name: 'Performance Metrics', type: 'Automated', date: 'Jan 3, 2025', status: 'Processing' },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">View and generate test reports</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary">
            <span className="material-symbols-sharp">add</span>
            New Report
          </button>
        </div>
      </div>

      <div className="reports-grid">
        {/* Quick Stats */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Report Overview</h3>
          </div>
          <div className="stats-row">
            <div className="stat-item">
              <span className="stat-value">12</span>
              <span className="stat-label">Total Reports</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">4</span>
              <span className="stat-label">This Week</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">8</span>
              <span className="stat-label">Scheduled</span>
            </div>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Recent Reports</h3>
            <a href="#" className="card-link">View all</a>
          </div>
          <div className="reports-list">
            {reports.map(report => (
              <div key={report.id} className="report-item">
                <div className="report-icon">
                  <span className="material-symbols-sharp">description</span>
                </div>
                <div className="report-info">
                  <span className="report-name">{report.name}</span>
                  <span className="report-meta">{report.type} · {report.date}</span>
                </div>
                <div className="report-actions">
                  <span className={`report-status ${report.status.toLowerCase()}`}>
                    {report.status}
                  </span>
                  <button className="btn btn-icon-sm">
                    <span className="material-symbols-sharp">download</span>
                  </button>
                  <button className="btn btn-icon-sm">
                    <span className="material-symbols-sharp">more_vert</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Report Templates */}
      <div className="dashboard-card">
        <div className="card-header">
          <h3 className="card-title">Report Templates</h3>
        </div>
        <div className="templates-grid">
          <div className="template-card">
            <span className="material-symbols-sharp">summarize</span>
            <h4>Test Summary</h4>
            <p>Overview of all test results</p>
            <button className="btn btn-outline">Generate</button>
          </div>
          <div className="template-card">
            <span className="material-symbols-sharp">donut_large</span>
            <h4>Coverage Report</h4>
            <p>Code coverage analysis</p>
            <button className="btn btn-outline">Generate</button>
          </div>
          <div className="template-card">
            <span className="material-symbols-sharp">verified</span>
            <h4>Compliance</h4>
            <p>Regulatory compliance status</p>
            <button className="btn btn-outline">Generate</button>
          </div>
          <div className="template-card">
            <span className="material-symbols-sharp">speed</span>
            <h4>Performance</h4>
            <p>Performance metrics over time</p>
            <button className="btn btn-outline">Generate</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default Reports;

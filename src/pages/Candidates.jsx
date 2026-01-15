import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobsStore } from '../store/useJobsStore';
import { useApp } from '../context/AppContext';
import { InterviewStatus, InterviewSource } from '../types';

function Candidates() {
  const navigate = useNavigate();
  const { showNotification } = useApp();
  const { jobs } = useJobsStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [jobFilter, setJobFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'card'

  // Mock candidates data - in real app this would come from a store
  const allCandidates = useMemo(() => [
    {
      id: 'cand-1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1 555-0101',
      jobId: 'job-1',
      jobTitle: 'Senior React Developer',
      status: InterviewStatus.COMPLETED,
      source: InterviewSource.SELF_SERVICE,
      appliedAt: '2024-01-15T10:30:00Z',
      completedAt: '2024-01-15T11:45:00Z',
      score: 85,
      resumeUrl: null
    },
    {
      id: 'cand-2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      phone: '+1 555-0102',
      jobId: 'job-1',
      jobTitle: 'Senior React Developer',
      status: InterviewStatus.IN_PROGRESS,
      source: InterviewSource.PROCTORED,
      appliedAt: '2024-01-16T09:00:00Z',
      completedAt: null,
      score: null,
      resumeUrl: null
    },
    {
      id: 'cand-3',
      name: 'Bob Wilson',
      email: 'bob.wilson@example.com',
      phone: '+1 555-0103',
      jobId: 'job-2',
      jobTitle: 'Full Stack Engineer',
      status: InterviewStatus.COMPLETED,
      source: InterviewSource.SELF_SERVICE,
      appliedAt: '2024-01-14T14:20:00Z',
      completedAt: '2024-01-14T15:30:00Z',
      score: 72,
      resumeUrl: null
    },
    {
      id: 'cand-4',
      name: 'Alice Johnson',
      email: 'alice.j@example.com',
      phone: '+1 555-0104',
      jobId: 'job-3',
      jobTitle: 'DevOps Engineer',
      status: InterviewStatus.CANCELLED,
      source: InterviewSource.PROCTORED,
      appliedAt: '2024-01-13T11:00:00Z',
      completedAt: null,
      score: null,
      resumeUrl: null
    },
    {
      id: 'cand-5',
      name: 'Charlie Brown',
      email: 'charlie.b@example.com',
      phone: '+1 555-0105',
      jobId: 'job-1',
      jobTitle: 'Senior React Developer',
      status: InterviewStatus.IN_PROGRESS,
      source: InterviewSource.SELF_SERVICE,
      appliedAt: '2024-01-17T08:45:00Z',
      completedAt: null,
      score: null,
      resumeUrl: null
    },
  ], []);

  // Filter candidates
  const filteredCandidates = useMemo(() => {
    return allCandidates.filter(candidate => {
      const matchesSearch = !searchTerm ||
        candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || candidate.status === statusFilter;
      const matchesSource = sourceFilter === 'ALL' || candidate.source === sourceFilter;
      const matchesJob = jobFilter === 'ALL' || candidate.jobId === jobFilter;

      return matchesSearch && matchesStatus && matchesSource && matchesJob;
    });
  }, [allCandidates, searchTerm, statusFilter, sourceFilter, jobFilter]);

  // Stats
  const stats = useMemo(() => ({
    total: allCandidates.length,
    completed: allCandidates.filter(c => c.status === InterviewStatus.COMPLETED).length,
    inProgress: allCandidates.filter(c => c.status === InterviewStatus.IN_PROGRESS).length,
    cancelled: allCandidates.filter(c => c.status === InterviewStatus.CANCELLED).length,
  }), [allCandidates]);

  const getStatusBadge = (status) => {
    const statusMap = {
      [InterviewStatus.COMPLETED]: { class: 'success', label: 'Completed' },
      [InterviewStatus.IN_PROGRESS]: { class: 'warning', label: 'In Progress' },
      [InterviewStatus.CANCELLED]: { class: 'error', label: 'Cancelled' },
    };
    const config = statusMap[status] || { class: 'default', label: status };
    return <span className={`badge badge-${config.class}`}>{config.label}</span>;
  };

  const getSourceBadge = (source) => {
    const sourceMap = {
      [InterviewSource.SELF_SERVICE]: { class: 'info', label: 'Self-Service' },
      [InterviewSource.PROCTORED]: { class: 'primary', label: 'Proctored' },
    };
    const config = sourceMap[source] || { class: 'default', label: source };
    return <span className={`badge badge-${config.class}`}>{config.label}</span>;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">Candidates</h1>
          <p className="page-subtitle">View and manage all interview candidates</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="dashboard-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary-color)' }}>{stats.total}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Candidates</div>
        </div>
        <div className="dashboard-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--success-color)' }}>{stats.completed}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Completed</div>
        </div>
        <div className="dashboard-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--warning-color)' }}>{stats.inProgress}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>In Progress</div>
        </div>
        <div className="dashboard-card" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--error-color)' }}>{stats.cancelled}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Cancelled</div>
        </div>
      </div>

      {/* Filters */}
      <div className="dashboard-card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ flex: '1 1 250px' }}>
            <div style={{ position: 'relative' }}>
              <span className="material-symbols-sharp" style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-tertiary)',
                fontSize: '1.25rem'
              }}>search</span>
              <input
                type="text"
                placeholder="Search candidates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem 0.5rem 2.5rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  background: 'var(--bg-primary)'
                }}
              />
            </div>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '0.5rem',
              border: '1px solid var(--border-color)',
              borderRadius: '4px',
              background: 'var(--bg-primary)'
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value={InterviewStatus.COMPLETED}>Completed</option>
            <option value={InterviewStatus.IN_PROGRESS}>In Progress</option>
            <option value={InterviewStatus.CANCELLED}>Cancelled</option>
          </select>

          {/* Source Filter */}
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            style={{
              padding: '0.5rem',
              border: '1px solid var(--border-color)',
              borderRadius: '4px',
              background: 'var(--bg-primary)'
            }}
          >
            <option value="ALL">All Sources</option>
            <option value={InterviewSource.SELF_SERVICE}>Self-Service</option>
            <option value={InterviewSource.PROCTORED}>Proctored</option>
          </select>

          {/* Job Filter */}
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            style={{
              padding: '0.5rem',
              border: '1px solid var(--border-color)',
              borderRadius: '4px',
              background: 'var(--bg-primary)'
            }}
          >
            <option value="ALL">All Roles</option>
            {jobs.map(job => (
              <option key={job.jobId} value={job.jobId}>{job.jobTitle}</option>
            ))}
          </select>

          {/* View Toggle */}
          <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '0.5rem',
                background: viewMode === 'list' ? 'var(--primary-color)' : 'transparent',
                color: viewMode === 'list' ? 'white' : 'var(--text-primary)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <span className="material-symbols-sharp" style={{ fontSize: '1.25rem' }}>view_list</span>
            </button>
            <button
              onClick={() => setViewMode('card')}
              style={{
                padding: '0.5rem',
                background: viewMode === 'card' ? 'var(--primary-color)' : 'transparent',
                color: viewMode === 'card' ? 'white' : 'var(--text-primary)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <span className="material-symbols-sharp" style={{ fontSize: '1.25rem' }}>grid_view</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        Showing {filteredCandidates.length} of {allCandidates.length} candidates
      </div>

      {/* Candidates List/Grid */}
      {viewMode === 'list' ? (
        <div className="dashboard-card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem' }}>Candidate</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem' }}>Role</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem' }}>Source</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem' }}>Score</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem' }}>Applied</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 600, fontSize: '0.85rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCandidates.map((candidate, index) => (
                <tr
                  key={candidate.id}
                  style={{
                    borderBottom: index < filteredCandidates.length - 1 ? '1px solid var(--border-color)' : 'none',
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/candidates/${candidate.id}`)}
                >
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <div style={{ fontWeight: 500 }}>{candidate.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{candidate.email}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.9rem' }}>{candidate.jobTitle}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>{getStatusBadge(candidate.status)}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>{getSourceBadge(candidate.source)}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    {candidate.score !== null ? (
                      <span style={{
                        fontWeight: 600,
                        color: candidate.score >= 80 ? 'var(--success-color)' :
                               candidate.score >= 60 ? 'var(--warning-color)' : 'var(--error-color)'
                      }}>
                        {candidate.score}%
                      </span>
                    ) : '-'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {formatDate(candidate.appliedAt)}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/candidates/${candidate.id}`);
                      }}
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredCandidates.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No candidates found matching your filters.
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {filteredCandidates.map(candidate => (
            <div
              key={candidate.id}
              className="dashboard-card"
              style={{ padding: '1.25rem', cursor: 'pointer' }}
              onClick={() => navigate(`/candidates/${candidate.id}`)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1rem' }}>{candidate.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{candidate.email}</div>
                </div>
                {candidate.score !== null && (
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    background: candidate.score >= 80 ? 'var(--success-color)' :
                               candidate.score >= 60 ? 'var(--warning-color)' : 'var(--error-color)',
                    color: 'white'
                  }}>
                    {candidate.score}
                  </div>
                )}
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                {candidate.jobTitle}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {getStatusBadge(candidate.status)}
                {getSourceBadge(candidate.source)}
              </div>

              <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                Applied: {formatDate(candidate.appliedAt)}
              </div>
            </div>
          ))}
          {filteredCandidates.length === 0 && (
            <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No candidates found matching your filters.
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default Candidates;

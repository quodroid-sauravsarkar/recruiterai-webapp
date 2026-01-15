import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { InterviewStatus, InterviewSource } from '../types';

function CandidateDetails() {
  const navigate = useNavigate();
  const { candidateId } = useParams();
  const { showNotification } = useApp();

  const [activeTab, setActiveTab] = useState('overview');

  // Mock candidate data - in real app this would come from a store/API
  const candidate = useMemo(() => ({
    id: candidateId,
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 555-0101',
    jobId: 'job-1',
    jobTitle: 'Senior React Developer',
    status: InterviewStatus.COMPLETED,
    source: InterviewSource.SELF_SERVICE,
    appliedAt: '2024-01-15T10:30:00Z',
    startedAt: '2024-01-15T10:35:00Z',
    completedAt: '2024-01-15T11:45:00Z',
    duration: 70, // minutes
    score: 85,
    resumeUrl: null,
    linkedIn: 'https://linkedin.com/in/johndoe',
    location: 'San Francisco, CA',
    currentCompany: 'Tech Corp',
    currentRole: 'React Developer',
    experience: '5 years',
    evaluation: {
      technicalSkills: 88,
      communication: 82,
      problemSolving: 90,
      cultureFit: 78,
      overall: 85,
      strengths: [
        'Strong React and TypeScript expertise',
        'Good problem-solving approach',
        'Clear communication style',
        'Experience with large-scale applications'
      ],
      areasForImprovement: [
        'Could improve system design skills',
        'Limited experience with CI/CD pipelines'
      ],
      recommendation: 'STRONG_HIRE',
      notes: 'John demonstrated excellent technical skills during the interview. His approach to problem-solving was methodical and he communicated his thought process clearly. Would be a strong addition to the team.'
    },
    transcript: [
      { role: 'ai', content: 'Hello John! Welcome to your interview for the Senior React Developer position. I\'m your AI interviewer today. Are you ready to begin?', timestamp: '10:35:00' },
      { role: 'candidate', content: 'Yes, I\'m ready. Thanks for having me!', timestamp: '10:35:45' },
      { role: 'ai', content: 'Great! Let\'s start with a brief introduction. Can you tell me about your experience with React and what drew you to this position?', timestamp: '10:36:00' },
      { role: 'candidate', content: 'I\'ve been working with React for about 5 years now. I started at a startup where I built their entire frontend from scratch using React and Redux. Currently at Tech Corp, I\'m leading a team of 4 developers working on a large-scale SaaS platform. What drew me to this position is the opportunity to work on cutting-edge AI products and the chance to grow in a more senior role.', timestamp: '10:38:30' },
      { role: 'ai', content: 'That\'s impressive experience! Now let\'s dive into some technical questions. Can you explain how React\'s virtual DOM works and why it\'s beneficial?', timestamp: '10:39:00' },
      { role: 'candidate', content: 'The virtual DOM is a lightweight JavaScript representation of the actual DOM. When state changes in a React component, React first updates this virtual DOM, then compares it with the previous version through a process called reconciliation or diffing. Only the differences are then applied to the real DOM, which is much more efficient than manipulating the DOM directly for every change.', timestamp: '10:42:00' },
    ]
  }), [candidateId]);

  const getStatusBadge = (status) => {
    const statusMap = {
      [InterviewStatus.COMPLETED]: { class: 'success', label: 'Completed' },
      [InterviewStatus.IN_PROGRESS]: { class: 'warning', label: 'In Progress' },
      [InterviewStatus.CANCELLED]: { class: 'error', label: 'Cancelled' },
    };
    const config = statusMap[status] || { class: 'default', label: status };
    return <span className={`badge badge-${config.class}`}>{config.label}</span>;
  };

  const getRecommendationBadge = (rec) => {
    const recMap = {
      'STRONG_HIRE': { class: 'success', label: 'Strong Hire' },
      'HIRE': { class: 'success', label: 'Hire' },
      'MAYBE': { class: 'warning', label: 'Maybe' },
      'NO_HIRE': { class: 'error', label: 'No Hire' },
    };
    const config = recMap[rec] || { class: 'default', label: rec };
    return <span className={`badge badge-${config.class}`} style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>{config.label}</span>;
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

  const ScoreBar = ({ label, score, color }) => (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
        <span style={{ fontSize: '0.85rem' }}>{label}</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{score}%</span>
      </div>
      <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{
          width: `${score}%`,
          height: '100%',
          background: color || 'var(--primary-color)',
          borderRadius: '4px',
          transition: 'width 0.3s ease'
        }} />
      </div>
    </div>
  );

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(candidate.email);
    showNotification('Email copied to clipboard!', 'success');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'person' },
    { id: 'evaluation', label: 'Evaluation', icon: 'assessment' },
    { id: 'transcript', label: 'Transcript', icon: 'chat' },
  ];

  return (
    <>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-content">
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/candidates')}
            style={{ marginBottom: '0.5rem' }}
          >
            <span className="material-symbols-sharp">arrow_back</span>
            Back to Candidates
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h1 className="page-title">{candidate.name}</h1>
            {getStatusBadge(candidate.status)}
          </div>
          <p className="page-subtitle">{candidate.jobTitle}</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={handleCopyEmail}>
            <span className="material-symbols-sharp">mail</span>
            Copy Email
          </button>
          <button className="btn btn-primary" onClick={() => navigate(`/jobs/${candidate.jobId}`)}>
            <span className="material-symbols-sharp">work</span>
            View Role
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.75rem 1.25rem',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--primary-color)' : '2px solid transparent',
              color: activeTab === tab.id ? 'var(--primary-color)' : 'var(--text-secondary)',
              fontWeight: activeTab === tab.id ? 600 : 400,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '-1px'
            }}
          >
            <span className="material-symbols-sharp" style={{ fontSize: '1.25rem' }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Contact Info */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600 }}>Contact Information</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="material-symbols-sharp" style={{ color: 'var(--text-tertiary)' }}>mail</span>
                <span>{candidate.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="material-symbols-sharp" style={{ color: 'var(--text-tertiary)' }}>phone</span>
                <span>{candidate.phone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="material-symbols-sharp" style={{ color: 'var(--text-tertiary)' }}>location_on</span>
                <span>{candidate.location}</span>
              </div>
              {candidate.linkedIn && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className="material-symbols-sharp" style={{ color: 'var(--text-tertiary)' }}>link</span>
                  <a href={candidate.linkedIn} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)' }}>
                    LinkedIn Profile
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Current Role */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600 }}>Current Position</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Company</div>
                <div style={{ fontWeight: 500 }}>{candidate.currentCompany}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Role</div>
                <div style={{ fontWeight: 500 }}>{candidate.currentRole}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Experience</div>
                <div style={{ fontWeight: 500 }}>{candidate.experience}</div>
              </div>
            </div>
          </div>

          {/* Interview Details */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600 }}>Interview Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Applied</div>
                <div>{formatDate(candidate.appliedAt)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Started</div>
                <div>{formatDate(candidate.startedAt)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Completed</div>
                <div>{formatDate(candidate.completedAt)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Duration</div>
                <div>{candidate.duration} minutes</div>
              </div>
            </div>
          </div>

          {/* Quick Score */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600 }}>Overall Score</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: `conic-gradient(var(--success-color) ${candidate.score * 3.6}deg, var(--bg-secondary) 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'var(--bg-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  fontWeight: 700
                }}>
                  {candidate.score}%
                </div>
              </div>
              <div>
                {getRecommendationBadge(candidate.evaluation.recommendation)}
                <p style={{ margin: '0.75rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Based on AI evaluation
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'evaluation' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Scores Breakdown */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.5rem', fontSize: '1rem', fontWeight: 600 }}>Scores Breakdown</h3>
            <ScoreBar label="Technical Skills" score={candidate.evaluation.technicalSkills} color="var(--primary-color)" />
            <ScoreBar label="Communication" score={candidate.evaluation.communication} color="var(--info-color)" />
            <ScoreBar label="Problem Solving" score={candidate.evaluation.problemSolving} color="var(--success-color)" />
            <ScoreBar label="Culture Fit" score={candidate.evaluation.cultureFit} color="var(--warning-color)" />
          </div>

          {/* Recommendation */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600 }}>Recommendation</h3>
            <div style={{ marginBottom: '1.5rem' }}>
              {getRecommendationBadge(candidate.evaluation.recommendation)}
            </div>
            <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              {candidate.evaluation.notes}
            </p>
          </div>

          {/* Strengths */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600, color: 'var(--success-color)' }}>
              <span className="material-symbols-sharp" style={{ verticalAlign: 'middle', marginRight: '0.5rem' }}>thumb_up</span>
              Strengths
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
              {candidate.evaluation.strengths.map((strength, index) => (
                <li key={index} style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                  {strength}
                </li>
              ))}
            </ul>
          </div>

          {/* Areas for Improvement */}
          <div className="dashboard-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600, color: 'var(--warning-color)' }}>
              <span className="material-symbols-sharp" style={{ verticalAlign: 'middle', marginRight: '0.5rem' }}>trending_up</span>
              Areas for Improvement
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
              {candidate.evaluation.areasForImprovement.map((area, index) => (
                <li key={index} style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                  {area}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'transcript' && (
        <div className="dashboard-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1.5rem', fontSize: '1rem', fontWeight: 600 }}>Interview Transcript</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {candidate.transcript.map((message, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: message.role === 'ai' ? 'flex-start' : 'flex-end'
                }}
              >
                <div style={{
                  maxWidth: '80%',
                  padding: '1rem',
                  borderRadius: '12px',
                  background: message.role === 'ai' ? 'var(--bg-secondary)' : 'var(--primary-color)',
                  color: message.role === 'ai' ? 'var(--text-primary)' : 'white'
                }}>
                  <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                    {message.role === 'ai' ? 'AI Interviewer' : candidate.name}
                  </div>
                  <div style={{ lineHeight: 1.5 }}>{message.content}</div>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.25rem' }}>
                  {message.timestamp}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default CandidateDetails;

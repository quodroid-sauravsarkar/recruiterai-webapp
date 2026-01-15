import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useJobsStore } from '../store/useJobsStore';
import { useApp } from '../context/AppContext';

function JobDetails() {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { showNotification } = useApp();
  const { jobs, updateJob, fetchJobs } = useJobsStore();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    jobTitle: '',
    overview: '',
    responsibilities: '',
    requiredQualifications: '',
    preferredQualifications: '',
    benefits: '',
    aboutCompany: '',
    stage: 'DRAFT'
  });

  const isNewJob = jobId === 'new';
  const existingJob = jobs.find(j => j.jobId === jobId);

  useEffect(() => {
    if (existingJob) {
      setFormData({
        jobTitle: existingJob.jobTitle || '',
        overview: existingJob.sections?.overview || '',
        responsibilities: existingJob.sections?.responsibilities || '',
        requiredQualifications: existingJob.sections?.requiredQualifications || '',
        preferredQualifications: existingJob.sections?.preferredQualifications || '',
        benefits: existingJob.sections?.benefits || '',
        aboutCompany: existingJob.sections?.aboutCompany || '',
        stage: existingJob.stage || 'DRAFT'
      });
    } else if (isNewJob) {
      setIsEditing(true);
    }
  }, [existingJob, isNewJob]);

  // Mock interviews for this job
  const interviews = [
    { id: 'int-1', candidateName: 'John Doe', candidateEmail: 'john@example.com', status: 'COMPLETED', source: 'SELF_SERVICE' },
    { id: 'int-2', candidateName: 'Jane Smith', candidateEmail: 'jane@example.com', status: 'IN_PROGRESS', source: 'PROCTORED' },
    { id: 'int-3', candidateName: 'Bob Wilson', candidateEmail: 'bob@example.com', status: 'IN_PROGRESS', source: 'SELF_SERVICE' },
  ].filter(() => !isNewJob);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.jobTitle.trim()) {
      showNotification('Please enter a job title', 'error');
      return;
    }

    if (isNewJob) {
      // Add new job to store
      const newJob = {
        jobId: `job-${Date.now()}`,
        jobTitle: formData.jobTitle,
        createdAt: new Date().toISOString(),
        stage: formData.stage,
        interviewMode: 'BOTH',
        status: 'READY',
        isPublicLinkActive: true,
        publicVacancyLink: formData.jobTitle.toLowerCase().replace(/\s+/g, '-'),
        completedInterviews: 0,
        pendingInterviews: 0,
        sections: {
          overview: formData.overview,
          responsibilities: formData.responsibilities,
          requiredQualifications: formData.requiredQualifications,
          preferredQualifications: formData.preferredQualifications,
          benefits: formData.benefits,
          aboutCompany: formData.aboutCompany
        }
      };

      const { addJob } = useJobsStore.getState();
      addJob(newJob);
      showNotification('Role created successfully!', 'success');
      navigate(`/jobs/${newJob.jobId}`);
    } else {
      // Update existing job
      updateJob(jobId, {
        jobTitle: formData.jobTitle,
        stage: formData.stage,
        sections: {
          overview: formData.overview,
          responsibilities: formData.responsibilities,
          requiredQualifications: formData.requiredQualifications,
          preferredQualifications: formData.preferredQualifications,
          benefits: formData.benefits,
          aboutCompany: formData.aboutCompany
        }
      });
      showNotification('Role updated successfully!', 'success');
      setIsEditing(false);
    }
  };

  const handleCopyLink = () => {
    const slug = existingJob?.publicVacancyLink || formData.jobTitle.toLowerCase().replace(/\s+/g, '-');
    const link = `https://app.recruiterai.com/apply?slug=${slug}`;
    navigator.clipboard.writeText(link);
    showNotification('Link copied to clipboard!', 'success');
  };

  const sectionDefinitions = [
    { key: 'overview', title: 'Role Overview', placeholder: 'Provide a brief summary of the role...' },
    { key: 'responsibilities', title: 'Key Responsibilities', placeholder: 'List the main responsibilities...' },
    { key: 'requiredQualifications', title: 'Required Qualifications', placeholder: 'List the must-have skills...' },
    { key: 'preferredQualifications', title: 'Preferred Qualifications', placeholder: 'List nice-to-have skills...' },
    { key: 'benefits', title: 'Benefits & Perks', placeholder: 'Describe what you offer...' },
    { key: 'aboutCompany', title: 'About the Company', placeholder: 'Tell candidates about your company...' },
  ];

  return (
    <>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-content">
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/jobs')}
            style={{ marginBottom: '0.5rem' }}
          >
            <span className="material-symbols-sharp">arrow_back</span>
            Back to Roles
          </button>
          {isEditing ? (
            <input
              type="text"
              value={formData.jobTitle}
              onChange={(e) => handleInputChange('jobTitle', e.target.value)}
              placeholder="Enter job title"
              style={{
                fontSize: '1.75rem',
                fontWeight: 700,
                border: 'none',
                borderBottom: '2px solid var(--primary-color)',
                background: 'transparent',
                padding: '0.25rem 0',
                width: '100%',
                maxWidth: '500px'
              }}
            />
          ) : (
            <h1 className="page-title">{formData.jobTitle || 'Untitled Role'}</h1>
          )}
        </div>
        <div className="page-actions">
          {!isNewJob && (
            <button className="btn btn-secondary" onClick={handleCopyLink}>
              <span className="material-symbols-sharp">content_copy</span>
              Copy Apply Link
            </button>
          )}
          {isEditing ? (
            <>
              {!isNewJob && (
                <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
              )}
              <button className="btn btn-primary" onClick={handleSave}>
                <span className="material-symbols-sharp">save</span>
                {isNewJob ? 'Create Role' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
              <span className="material-symbols-sharp">edit</span>
              Edit Role
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Left Column - Content Sections */}
        <div>
          {sectionDefinitions.map((section) => (
            <div key={section.key} className="dashboard-card" style={{ marginBottom: '1rem', padding: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 600 }}>{section.title}</h3>
              {isEditing ? (
                <textarea
                  value={formData[section.key]}
                  onChange={(e) => handleInputChange(section.key, e.target.value)}
                  placeholder={section.placeholder}
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: '4px',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem'
                  }}
                />
              ) : (
                <p style={{ margin: 0, color: formData[section.key] ? 'var(--text-primary)' : 'var(--text-tertiary)', whiteSpace: 'pre-wrap' }}>
                  {formData[section.key] || 'Not specified'}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Right Column - Metadata & Interviews */}
        <div>
          {/* Stage Selection */}
          <div className="dashboard-card" style={{ marginBottom: '1rem', padding: '1.25rem' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 600 }}>Stage</h3>
            {isEditing ? (
              <select
                value={formData.stage}
                onChange={(e) => handleInputChange('stage', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  background: 'var(--bg-primary)'
                }}
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="PAUSED">Paused</option>
                <option value="CLOSED">Closed</option>
              </select>
            ) : (
              <span className={`badge badge-${formData.stage.toLowerCase()}`}>
                {formData.stage}
              </span>
            )}
          </div>

          {/* Self-Service Link */}
          {!isNewJob && (
            <div className="dashboard-card" style={{ marginBottom: '1rem', padding: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 600 }}>Self-Service Interview</h3>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Candidate Apply Link:
                </div>
                <div style={{
                  padding: '0.5rem',
                  background: 'var(--bg-secondary)',
                  borderRadius: '4px',
                  fontSize: '0.8rem',
                  wordBreak: 'break-all'
                }}>
                  https://app.recruiterai.com/apply?slug={existingJob?.publicVacancyLink || 'slug'}
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary-color)' }}>
                    {interviews.length}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Total</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--warning-color)' }}>
                    {interviews.filter(i => i.status === 'IN_PROGRESS').length}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>In Progress</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success-color)' }}>
                    {interviews.filter(i => i.status === 'COMPLETED').length}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Completed</div>
                </div>
              </div>
            </div>
          )}

          {/* Candidates List */}
          {!isNewJob && interviews.length > 0 && (
            <div className="dashboard-card" style={{ padding: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 600 }}>Candidates</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {interviews.map(interview => (
                  <div
                    key={interview.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.5rem',
                      background: 'var(--bg-secondary)',
                      borderRadius: '4px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{interview.candidateName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{interview.candidateEmail}</div>
                    </div>
                    <span className={`badge badge-${interview.status === 'COMPLETED' ? 'success' : 'warning'}`} style={{ fontSize: '0.7rem' }}>
                      {interview.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default JobDetails;

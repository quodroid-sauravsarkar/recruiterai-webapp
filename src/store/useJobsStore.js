// Jobs Store - Zustand

import { create } from 'zustand';
import api from '../api';

// Generate slug from job title
function generateSlug(jobTitle) {
  return jobTitle
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Transform API job to store format
function transformApiJob(apiJob) {
  return {
    jobId: apiJob.id,
    jobTitle: apiJob.title,
    jobDescription: apiJob.overview || '',
    requiredSkills: [], // Would need to parse from qualifications
    createdAt: apiJob.created_at,
    interviewMode: apiJob.interview_mode,
    stage: apiJob.stage,
    status: 'READY',
    isPublicLinkActive: apiJob.is_public_link_active,
    publicVacancyLink: apiJob.public_vacancy_slug,
    completedInterviews: apiJob.interviews_count || 0,
    pendingInterviews: 0,
    department: apiJob.department,
    location: apiJob.location,
    sections: {
      overview: apiJob.overview || '',
      responsibilities: apiJob.responsibilities || '',
      requiredQualifications: apiJob.required_qualifications || '',
      preferredQualifications: apiJob.preferred_qualifications || '',
      benefits: apiJob.benefits || '',
      aboutCompany: apiJob.about_company || ''
    }
  };
}

// Mock data for when API isn't available
const mockJobs = [
  {
    jobId: 'job-001',
    jobTitle: 'Senior Full Stack Developer',
    jobDescription: 'We are looking for a Senior Full Stack Developer to join our team.',
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'],
    createdAt: new Date().toISOString(),
    interviewMode: 'BOTH',
    stage: 'ACTIVE',
    status: 'READY',
    isPublicLinkActive: true,
    publicVacancyLink: 'senior-full-stack-developer',
    completedInterviews: 5,
    pendingInterviews: 3,
    sections: {
      overview: 'Join our innovative team as a Senior Full Stack Developer.',
      responsibilities: 'Design and develop scalable web applications.',
      requiredQualifications: '5+ years of experience in full stack development.',
      preferredQualifications: 'Experience with cloud platforms (AWS/GCP).',
      benefits: 'Competitive salary, health insurance, flexible work.',
      aboutCompany: 'We are a fast-growing tech startup.'
    }
  },
  {
    jobId: 'job-002',
    jobTitle: 'Product Manager',
    jobDescription: 'Looking for an experienced Product Manager to lead product initiatives.',
    requiredSkills: ['Product Strategy', 'Agile', 'User Research'],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    interviewMode: 'PROCTORED',
    stage: 'ACTIVE',
    status: 'READY',
    isPublicLinkActive: true,
    publicVacancyLink: 'product-manager',
    completedInterviews: 2,
    pendingInterviews: 4,
    sections: {
      overview: 'Lead product strategy and development.',
      responsibilities: 'Define product roadmap and prioritize features.',
      requiredQualifications: '3+ years of product management experience.',
      preferredQualifications: 'Technical background preferred.',
      benefits: 'Stock options, unlimited PTO.',
      aboutCompany: 'Building the future of AI recruitment.'
    }
  },
  {
    jobId: 'job-003',
    jobTitle: 'UX Designer',
    jobDescription: 'Creative UX Designer needed for our design team.',
    requiredSkills: ['Figma', 'User Research', 'Prototyping'],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    interviewMode: 'SELF_SERVICE',
    stage: 'DRAFT',
    status: 'READY',
    isPublicLinkActive: false,
    publicVacancyLink: 'ux-designer',
    completedInterviews: 0,
    pendingInterviews: 0,
    sections: {
      overview: 'Design beautiful and intuitive user experiences.',
      responsibilities: 'Create wireframes, prototypes, and design systems.',
      requiredQualifications: '2+ years of UX design experience.',
      preferredQualifications: 'Experience with SaaS products.',
      benefits: 'Remote-first, learning budget.',
      aboutCompany: 'Design-driven company culture.'
    }
  }
];

export const useJobsStore = create((set, get) => ({
  jobs: [],
  selectedJobs: new Set(),
  loading: false,
  error: null,
  apiConnected: false,

  // Fetch jobs from API, fallback to mock data
  fetchJobs: async () => {
    set({ loading: true, error: null });

    try {
      const response = await api.listJobs();
      const transformedJobs = response.map(transformApiJob);
      set({ jobs: transformedJobs, loading: false, apiConnected: true });
    } catch (error) {
      console.warn('API not available, using mock data:', error.message);
      set({ jobs: mockJobs, loading: false, apiConnected: false });
    }
  },

  addJob: (job) => {
    set((state) => ({
      jobs: [job, ...state.jobs],
    }));
  },

  toggleJobSelection: (jobId) => {
    set((state) => {
      const newSelected = new Set(state.selectedJobs);
      if (newSelected.has(jobId)) {
        newSelected.delete(jobId);
      } else {
        newSelected.add(jobId);
      }
      return { selectedJobs: newSelected };
    });
  },

  selectAll: () => {
    set((state) => ({
      selectedJobs: new Set(state.jobs.map((job) => job.jobId)),
    }));
  },

  deselectAll: () => {
    set({ selectedJobs: new Set() });
  },

  updateJob: (jobId, updates) => {
    set((state) => ({
      jobs: state.jobs.map((job) =>
        job.jobId === jobId ? { ...job, ...updates } : job
      ),
    }));
  },

  deleteJob: async (jobId) => {
    // Optimistically remove from list
    set((state) => ({
      jobs: state.jobs.filter((job) => job.jobId !== jobId),
      selectedJobs: new Set([...state.selectedJobs].filter(id => id !== jobId))
    }));
  },

  bulkUpdateStage: async (jobIds, stage) => {
    set((state) => ({
      jobs: state.jobs.map((job) =>
        jobIds.includes(job.jobId) ? { ...job, stage } : job
      ),
    }));
  },

  bulkToggleSelfService: async (jobIds, enabled) => {
    set((state) => ({
      jobs: state.jobs.map((job) =>
        jobIds.includes(job.jobId)
          ? {
              ...job,
              isPublicLinkActive: enabled,
              publicVacancyLink: enabled ? generateSlug(job.jobTitle) : job.publicVacancyLink,
            }
          : job
      ),
    }));
  },

  bulkDelete: async (jobIds) => {
    set((state) => ({
      jobs: state.jobs.filter((job) => !jobIds.includes(job.jobId)),
      selectedJobs: new Set(),
    }));
  },
}));

/**
 * Jobs Store Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useJobsStore } from './useJobsStore';
import api from '../api';

// Mock the API module
vi.mock('../api', () => ({
  default: {
    listJobs: vi.fn(),
  },
}));

describe('useJobsStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useJobsStore.setState({
      jobs: [],
      selectedJobs: new Set(),
      loading: false,
      error: null,
      apiConnected: false,
    });
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have empty jobs array', () => {
      const state = useJobsStore.getState();
      expect(state.jobs).toEqual([]);
    });

    it('should have empty selected jobs', () => {
      const state = useJobsStore.getState();
      expect(state.selectedJobs.size).toBe(0);
    });

    it('should not be loading', () => {
      const state = useJobsStore.getState();
      expect(state.loading).toBe(false);
    });
  });

  describe('fetchJobs', () => {
    it('should fetch and transform jobs from API', async () => {
      const mockApiJobs = [
        {
          id: 'job-1',
          title: 'Software Engineer',
          overview: 'Test overview',
          stage: 'ACTIVE',
          created_at: '2026-01-15T00:00:00Z',
          is_public_link_active: true,
          interviews_count: 5,
        },
      ];
      api.listJobs.mockResolvedValueOnce(mockApiJobs);

      await useJobsStore.getState().fetchJobs();

      const state = useJobsStore.getState();
      expect(state.loading).toBe(false);
      expect(state.apiConnected).toBe(true);
      expect(state.jobs).toHaveLength(1);
      expect(state.jobs[0].jobId).toBe('job-1');
      expect(state.jobs[0].jobTitle).toBe('Software Engineer');
    });

    it('should fall back to mock data when API fails', async () => {
      api.listJobs.mockRejectedValueOnce(new Error('Network error'));

      await useJobsStore.getState().fetchJobs();

      const state = useJobsStore.getState();
      expect(state.loading).toBe(false);
      expect(state.apiConnected).toBe(false);
      expect(state.jobs.length).toBeGreaterThan(0);
    });

    it('should set loading state during fetch', async () => {
      let loadingDuringFetch = false;
      api.listJobs.mockImplementationOnce(() => {
        loadingDuringFetch = useJobsStore.getState().loading;
        return Promise.resolve([]);
      });

      await useJobsStore.getState().fetchJobs();

      expect(loadingDuringFetch).toBe(true);
    });
  });

  describe('addJob', () => {
    it('should add a new job to the beginning of the list', () => {
      const newJob = {
        jobId: 'new-job',
        jobTitle: 'New Position',
      };

      useJobsStore.getState().addJob(newJob);

      const state = useJobsStore.getState();
      expect(state.jobs).toHaveLength(1);
      expect(state.jobs[0].jobId).toBe('new-job');
    });

    it('should preserve existing jobs when adding', () => {
      useJobsStore.setState({
        jobs: [{ jobId: 'existing-job', jobTitle: 'Existing' }],
      });

      useJobsStore.getState().addJob({ jobId: 'new-job', jobTitle: 'New' });

      const state = useJobsStore.getState();
      expect(state.jobs).toHaveLength(2);
      expect(state.jobs[0].jobId).toBe('new-job');
      expect(state.jobs[1].jobId).toBe('existing-job');
    });
  });

  describe('toggleJobSelection', () => {
    it('should select an unselected job', () => {
      useJobsStore.getState().toggleJobSelection('job-1');

      const state = useJobsStore.getState();
      expect(state.selectedJobs.has('job-1')).toBe(true);
    });

    it('should deselect a selected job', () => {
      useJobsStore.setState({ selectedJobs: new Set(['job-1']) });

      useJobsStore.getState().toggleJobSelection('job-1');

      const state = useJobsStore.getState();
      expect(state.selectedJobs.has('job-1')).toBe(false);
    });
  });

  describe('selectAll / deselectAll', () => {
    beforeEach(() => {
      useJobsStore.setState({
        jobs: [
          { jobId: 'job-1', jobTitle: 'Job 1' },
          { jobId: 'job-2', jobTitle: 'Job 2' },
          { jobId: 'job-3', jobTitle: 'Job 3' },
        ],
      });
    });

    it('should select all jobs', () => {
      useJobsStore.getState().selectAll();

      const state = useJobsStore.getState();
      expect(state.selectedJobs.size).toBe(3);
      expect(state.selectedJobs.has('job-1')).toBe(true);
      expect(state.selectedJobs.has('job-2')).toBe(true);
      expect(state.selectedJobs.has('job-3')).toBe(true);
    });

    it('should deselect all jobs', () => {
      useJobsStore.setState({ selectedJobs: new Set(['job-1', 'job-2']) });

      useJobsStore.getState().deselectAll();

      const state = useJobsStore.getState();
      expect(state.selectedJobs.size).toBe(0);
    });
  });

  describe('updateJob', () => {
    it('should update a specific job', () => {
      useJobsStore.setState({
        jobs: [
          { jobId: 'job-1', jobTitle: 'Original Title', stage: 'DRAFT' },
        ],
      });

      useJobsStore.getState().updateJob('job-1', { stage: 'ACTIVE' });

      const state = useJobsStore.getState();
      expect(state.jobs[0].stage).toBe('ACTIVE');
      expect(state.jobs[0].jobTitle).toBe('Original Title');
    });

    it('should not update other jobs', () => {
      useJobsStore.setState({
        jobs: [
          { jobId: 'job-1', stage: 'DRAFT' },
          { jobId: 'job-2', stage: 'DRAFT' },
        ],
      });

      useJobsStore.getState().updateJob('job-1', { stage: 'ACTIVE' });

      const state = useJobsStore.getState();
      expect(state.jobs[0].stage).toBe('ACTIVE');
      expect(state.jobs[1].stage).toBe('DRAFT');
    });
  });

  describe('deleteJob', () => {
    it('should remove a job from the list', async () => {
      useJobsStore.setState({
        jobs: [
          { jobId: 'job-1', jobTitle: 'Job 1' },
          { jobId: 'job-2', jobTitle: 'Job 2' },
        ],
        selectedJobs: new Set(['job-1']),
      });

      await useJobsStore.getState().deleteJob('job-1');

      const state = useJobsStore.getState();
      expect(state.jobs).toHaveLength(1);
      expect(state.jobs[0].jobId).toBe('job-2');
      expect(state.selectedJobs.has('job-1')).toBe(false);
    });
  });

  describe('bulkUpdateStage', () => {
    it('should update stage for multiple jobs', async () => {
      useJobsStore.setState({
        jobs: [
          { jobId: 'job-1', stage: 'DRAFT' },
          { jobId: 'job-2', stage: 'DRAFT' },
          { jobId: 'job-3', stage: 'DRAFT' },
        ],
      });

      await useJobsStore.getState().bulkUpdateStage(['job-1', 'job-2'], 'ACTIVE');

      const state = useJobsStore.getState();
      expect(state.jobs[0].stage).toBe('ACTIVE');
      expect(state.jobs[1].stage).toBe('ACTIVE');
      expect(state.jobs[2].stage).toBe('DRAFT');
    });
  });

  describe('bulkDelete', () => {
    it('should delete multiple jobs', async () => {
      useJobsStore.setState({
        jobs: [
          { jobId: 'job-1', jobTitle: 'Job 1' },
          { jobId: 'job-2', jobTitle: 'Job 2' },
          { jobId: 'job-3', jobTitle: 'Job 3' },
        ],
        selectedJobs: new Set(['job-1', 'job-2']),
      });

      await useJobsStore.getState().bulkDelete(['job-1', 'job-2']);

      const state = useJobsStore.getState();
      expect(state.jobs).toHaveLength(1);
      expect(state.jobs[0].jobId).toBe('job-3');
      expect(state.selectedJobs.size).toBe(0);
    });
  });
});

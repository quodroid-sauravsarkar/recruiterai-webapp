/**
 * Jobs Page Component Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, mockJobs } from '../test/utils';
import Jobs from './Jobs';
import { useJobsStore } from '../store/useJobsStore';

// Mock the stores
vi.mock('../store/useJobsStore', () => ({
  useJobsStore: vi.fn(),
}));

vi.mock('../store/useToastStore', () => ({
  useToastStore: vi.fn(() => ({
    showToast: vi.fn(),
  })),
}));

// Mock navigator.clipboard
Object.assign(navigator, {
  clipboard: {
    writeText: vi.fn(),
  },
});

// Mock window.confirm
global.confirm = vi.fn(() => true);

describe('Jobs Page', () => {
  const mockStore = {
    jobs: [],
    selectedJobs: new Set(),
    loading: false,
    fetchJobs: vi.fn().mockResolvedValue(undefined),
    toggleJobSelection: vi.fn(),
    deselectAll: vi.fn(),
    updateJob: vi.fn(),
    deleteJob: vi.fn().mockResolvedValue(undefined),
    bulkUpdateStage: vi.fn().mockResolvedValue(undefined),
    bulkDelete: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    useJobsStore.mockImplementation((selector) => {
      if (selector) {
        return selector(mockStore);
      }
      return mockStore;
    });
  });

  describe('rendering', () => {
    it('should render the page title', () => {
      renderWithProviders(<Jobs />);

      expect(screen.getByText('Open Roles')).toBeInTheDocument();
      expect(screen.getByText('Manage job postings and AI-powered interviews')).toBeInTheDocument();
    });

    it('should render the create role button', () => {
      renderWithProviders(<Jobs />);

      // There are two Create Role buttons - one in header, one in empty state
      expect(screen.getAllByText('Create Role').length).toBeGreaterThanOrEqual(1);
    });

    it('should render the search input', () => {
      renderWithProviders(<Jobs />);

      expect(screen.getByPlaceholderText('Search roles...')).toBeInTheDocument();
    });

    it('should render the stage filter', () => {
      renderWithProviders(<Jobs />);

      // Stage filter is now a dropdown button with 'Stage' label
      expect(screen.getByText('Stage')).toBeInTheDocument();
      // Shows 'All' count when all stages are selected
      expect(screen.getByText('All')).toBeInTheDocument();
    });

    it('should render the group button', () => {
      renderWithProviders(<Jobs />);

      expect(screen.getByText('Group')).toBeInTheDocument();
    });

    it('should render view toggle buttons', () => {
      renderWithProviders(<Jobs />);

      expect(screen.getByTitle('Card View')).toBeInTheDocument();
      expect(screen.getByTitle('Table View')).toBeInTheDocument();
    });
  });

  describe('loading state', () => {
    it('should show loading spinner when loading', () => {
      useJobsStore.mockImplementation((selector) => {
        const state = { ...mockStore, loading: true };
        if (selector) return selector(state);
        return state;
      });

      renderWithProviders(<Jobs />);

      expect(screen.getByText('Loading roles...')).toBeInTheDocument();
    });
  });

  describe('empty state', () => {
    it('should show empty state when no jobs', () => {
      renderWithProviders(<Jobs />);

      expect(screen.getByText('No roles found')).toBeInTheDocument();
      expect(screen.getByText('Create your first role to get started')).toBeInTheDocument();
    });

    it('should show filter message when filtered with no results', async () => {
      renderWithProviders(<Jobs />);

      const searchInput = screen.getByPlaceholderText('Search roles...');
      await userEvent.type(searchInput, 'nonexistent');

      expect(screen.getByText('No roles found')).toBeInTheDocument();
      expect(screen.getByText('Try adjusting your filters')).toBeInTheDocument();
    });
  });

  describe('with jobs', () => {
    const jobsData = [
      {
        jobId: 'job-1',
        jobTitle: 'Senior Software Engineer',
        stage: 'ACTIVE',
        completedInterviews: 5,
        pendingInterviews: 3,
        isPublicLinkActive: true,
        publicVacancyLink: 'senior-software-engineer',
      },
      {
        jobId: 'job-2',
        jobTitle: 'Product Manager',
        stage: 'DRAFT',
        completedInterviews: 0,
        pendingInterviews: 0,
        isPublicLinkActive: false,
        publicVacancyLink: 'product-manager',
      },
    ];

    beforeEach(() => {
      useJobsStore.mockImplementation((selector) => {
        const state = { ...mockStore, jobs: jobsData };
        if (selector) return selector(state);
        return state;
      });
    });

    it('should display job cards', () => {
      renderWithProviders(<Jobs />);

      expect(screen.getByText('Senior Software Engineer')).toBeInTheDocument();
      expect(screen.getByText('Product Manager')).toBeInTheDocument();
    });

    it('should display job count', () => {
      renderWithProviders(<Jobs />);

      // Job count is displayed in both "Available Roles (2)" and "2 roles" in filter bar
      expect(screen.getByText('2 roles')).toBeInTheDocument();
    });

    it('should display job stages', () => {
      renderWithProviders(<Jobs />);

      expect(screen.getByText('ACTIVE')).toBeInTheDocument();
      expect(screen.getByText('DRAFT')).toBeInTheDocument();
    });

    it('should filter jobs by search query', async () => {
      renderWithProviders(<Jobs />);

      const searchInput = screen.getByPlaceholderText('Search roles...');
      await userEvent.type(searchInput, 'Software');

      expect(screen.getByText('Senior Software Engineer')).toBeInTheDocument();
      expect(screen.queryByText('Product Manager')).not.toBeInTheDocument();
    });

    it('should filter jobs by stage using dropdown', async () => {
      renderWithProviders(<Jobs />);

      // Open the stage filter dropdown - use getAllByText since 'Stage' appears in both filter and table header
      const stageFilterBtns = screen.getAllByText('Stage');
      await userEvent.click(stageFilterBtns[0]); // First one is the filter dropdown button

      // Find and uncheck the ACTIVE checkbox to hide active jobs
      const activeCheckbox = screen.getByLabelText(/Active/);
      await userEvent.click(activeCheckbox);

      // ACTIVE jobs should be hidden
      expect(screen.queryByText('Senior Software Engineer')).not.toBeInTheDocument();
      // DRAFT jobs should still be visible
      expect(screen.getByText('Product Manager')).toBeInTheDocument();
    });
  });

  describe('view modes', () => {
    const jobsData = [
      {
        jobId: 'job-1',
        jobTitle: 'Test Job',
        stage: 'ACTIVE',
        completedInterviews: 2,
        pendingInterviews: 1,
      },
    ];

    beforeEach(() => {
      useJobsStore.mockImplementation((selector) => {
        const state = { ...mockStore, jobs: jobsData };
        if (selector) return selector(state);
        return state;
      });
    });

    it('should default to table view', () => {
      renderWithProviders(<Jobs />);

      // Check for table view button being active (new default)
      const tableViewBtn = screen.getByTitle('Table View');
      expect(tableViewBtn).toHaveClass('active');
      // Table should be visible by default
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    it('should switch to card view', async () => {
      renderWithProviders(<Jobs />);

      const cardViewBtn = screen.getByTitle('Card View');
      await userEvent.click(cardViewBtn);

      expect(cardViewBtn).toHaveClass('active');
    });

    it('should persist view mode preference', async () => {
      renderWithProviders(<Jobs />);

      const cardViewBtn = screen.getByTitle('Card View');
      await userEvent.click(cardViewBtn);

      expect(localStorage.setItem).toHaveBeenCalledWith('jobs-view-mode', 'card');
    });
  });

  describe('bulk actions', () => {
    const jobsData = [
      { jobId: 'job-1', jobTitle: 'Job 1', stage: 'DRAFT' },
      { jobId: 'job-2', jobTitle: 'Job 2', stage: 'DRAFT' },
    ];

    it('should show bulk action buttons when jobs are selected', () => {
      useJobsStore.mockImplementation((selector) => {
        const state = {
          ...mockStore,
          jobs: jobsData,
          selectedJobs: new Set(['job-1']),
        };
        if (selector) return selector(state);
        return state;
      });

      renderWithProviders(<Jobs />);

      expect(screen.getByTitle('Change Stage')).toBeInTheDocument();
      expect(screen.getByTitle('Delete Selected')).toBeInTheDocument();
    });

    it('should not show bulk actions when no jobs selected', () => {
      useJobsStore.mockImplementation((selector) => {
        const state = { ...mockStore, jobs: jobsData };
        if (selector) return selector(state);
        return state;
      });

      renderWithProviders(<Jobs />);

      expect(screen.queryByTitle('Change Stage')).not.toBeInTheDocument();
      expect(screen.queryByTitle('Delete Selected')).not.toBeInTheDocument();
    });
  });

  describe('job interactions', () => {
    it('should call fetchJobs on mount', () => {
      renderWithProviders(<Jobs />);

      expect(mockStore.fetchJobs).toHaveBeenCalled();
    });

    it('should copy link to clipboard', async () => {
      const jobsData = [
        {
          jobId: 'job-1',
          jobTitle: 'Test Job',
          stage: 'ACTIVE',
          completedInterviews: 0,
          pendingInterviews: 0,
          publicVacancyLink: 'test-job',
        },
      ];

      useJobsStore.mockImplementation((selector) => {
        const state = { ...mockStore, jobs: jobsData };
        if (selector) return selector(state);
        return state;
      });

      renderWithProviders(<Jobs />);

      // Open the row action menu (3-dots)
      const actionButtons = screen.getAllByTitle('Actions');
      await userEvent.click(actionButtons[0]);

      // Click the Copy Link option in the menu
      const copyLinkOption = screen.getByText('Copy Link');
      await userEvent.click(copyLinkOption);

      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining('test-job')
      );
    });
  });
});

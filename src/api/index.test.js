/**
 * API Client Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  healthCheck,
  listJobs,
  getJob,
  listCandidates,
  getCandidate,
  listInterviews,
  getInterview,
  sendChatMessage,
} from './index';

describe('API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('healthCheck', () => {
    it('should call the health endpoint', async () => {
      const mockResponse = { status: 'ok' };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await healthCheck();

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/health/',
        expect.objectContaining({
          headers: { 'Content-Type': 'application/json' },
        })
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Jobs API', () => {
    it('should list all jobs', async () => {
      const mockJobs = [
        { id: 'job-1', title: 'Software Engineer' },
        { id: 'job-2', title: 'Product Manager' },
      ];
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockJobs),
      });

      const result = await listJobs();

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/jobs/',
        expect.any(Object)
      );
      expect(result).toEqual(mockJobs);
    });

    it('should list jobs with params', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([]),
      });

      await listJobs({ stage: 'ACTIVE' });

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/jobs/?stage=ACTIVE',
        expect.any(Object)
      );
    });

    it('should get a single job', async () => {
      const mockJob = { id: 'job-1', title: 'Software Engineer' };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockJob),
      });

      const result = await getJob('job-1');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/jobs/job-1/',
        expect.any(Object)
      );
      expect(result).toEqual(mockJob);
    });
  });

  describe('Candidates API', () => {
    it('should list all candidates', async () => {
      const mockCandidates = [
        { id: 'cand-1', first_name: 'John' },
        { id: 'cand-2', first_name: 'Jane' },
      ];
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockCandidates),
      });

      const result = await listCandidates();

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/candidates/',
        expect.any(Object)
      );
      expect(result).toEqual(mockCandidates);
    });

    it('should get a single candidate', async () => {
      const mockCandidate = { id: 'cand-1', first_name: 'John' };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockCandidate),
      });

      const result = await getCandidate('cand-1');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/candidates/cand-1/',
        expect.any(Object)
      );
      expect(result).toEqual(mockCandidate);
    });
  });

  describe('Interviews API', () => {
    it('should list all interviews', async () => {
      const mockInterviews = [
        { id: 'int-1', status: 'SCHEDULED' },
        { id: 'int-2', status: 'COMPLETED' },
      ];
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockInterviews),
      });

      const result = await listInterviews();

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/interviews/',
        expect.any(Object)
      );
      expect(result).toEqual(mockInterviews);
    });

    it('should get a single interview', async () => {
      const mockInterview = { id: 'int-1', status: 'SCHEDULED' };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockInterview),
      });

      const result = await getInterview('int-1');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/interviews/int-1/',
        expect.any(Object)
      );
      expect(result).toEqual(mockInterview);
    });
  });

  describe('Chat API', () => {
    it('should send a chat message', async () => {
      const mockResponse = {
        conversation_id: 'conv-1',
        response: 'Hello!',
      };
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await sendChatMessage('Hi there!');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/chat/',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            message: 'Hi there!',
            conversation_id: null,
            context_type: 'general',
            context_id: null,
          }),
        })
      );
      expect(result).toEqual(mockResponse);
    });

    it('should send a chat message with conversation ID', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ response: 'Hi!' }),
      });

      await sendChatMessage('Hello', 'conv-123', 'job', 'job-456');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/chat/',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            message: 'Hello',
            conversation_id: 'conv-123',
            context_type: 'job',
            context_id: 'job-456',
          }),
        })
      );
    });
  });

  describe('Error handling', () => {
    it('should throw error when response is not ok', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: () => Promise.resolve({ detail: 'Job not found' }),
      });

      await expect(getJob('nonexistent')).rejects.toThrow('Job not found');
    });

    it('should throw generic error when json parsing fails', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      await expect(healthCheck()).rejects.toThrow('Internal Server Error');
    });
  });
});

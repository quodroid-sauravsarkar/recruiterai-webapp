/**
 * Toast Store Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useToastStore } from './useToastStore';

describe('useToastStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useToastStore.setState({ toasts: [] });
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  describe('initial state', () => {
    it('should have empty toasts array', () => {
      const state = useToastStore.getState();
      expect(state.toasts).toEqual([]);
    });
  });

  describe('showToast', () => {
    it('should add a toast with default info type', () => {
      useToastStore.getState().showToast('Test message');

      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].message).toBe('Test message');
      expect(state.toasts[0].type).toBe('info');
    });

    it('should add a toast with specified type', () => {
      useToastStore.getState().showToast('Success!', 'success');

      const state = useToastStore.getState();
      expect(state.toasts[0].type).toBe('success');
    });

    it('should add a toast with error type', () => {
      useToastStore.getState().showToast('Error occurred', 'error');

      const state = useToastStore.getState();
      expect(state.toasts[0].type).toBe('error');
    });

    it('should assign unique IDs to each toast', () => {
      useToastStore.getState().showToast('First');
      vi.advanceTimersByTime(1); // Ensure different timestamp
      useToastStore.getState().showToast('Second');

      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(2);
      expect(state.toasts[0].id).not.toBe(state.toasts[1].id);
    });

    it('should auto-dismiss toast after 3 seconds', () => {
      useToastStore.getState().showToast('Will disappear');

      expect(useToastStore.getState().toasts).toHaveLength(1);

      vi.advanceTimersByTime(3000);

      expect(useToastStore.getState().toasts).toHaveLength(0);
    });

    it('should only dismiss the specific toast after timeout', () => {
      useToastStore.getState().showToast('First');
      vi.advanceTimersByTime(1500); // Half way through
      useToastStore.getState().showToast('Second');

      expect(useToastStore.getState().toasts).toHaveLength(2);

      vi.advanceTimersByTime(1500); // First should disappear

      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].message).toBe('Second');
    });
  });

  describe('dismissToast', () => {
    it('should remove a specific toast by ID', () => {
      useToastStore.getState().showToast('First');
      vi.advanceTimersByTime(1);
      useToastStore.getState().showToast('Second');

      const toasts = useToastStore.getState().toasts;
      const firstId = toasts[0].id;

      useToastStore.getState().dismissToast(firstId);

      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].message).toBe('Second');
    });

    it('should not affect other toasts when dismissing', () => {
      useToastStore.getState().showToast('Keep this one');
      vi.advanceTimersByTime(1);
      useToastStore.getState().showToast('Remove this one');

      const toasts = useToastStore.getState().toasts;
      const secondId = toasts[1].id;

      useToastStore.getState().dismissToast(secondId);

      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].message).toBe('Keep this one');
    });

    it('should handle dismissing non-existent toast', () => {
      useToastStore.getState().showToast('Test');

      expect(() => {
        useToastStore.getState().dismissToast('non-existent-id');
      }).not.toThrow();

      expect(useToastStore.getState().toasts).toHaveLength(1);
    });
  });
});

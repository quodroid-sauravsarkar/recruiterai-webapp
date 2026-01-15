/**
 * RecruiterAI API Service
 * Connects frontend to Django backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';

/**
 * Base fetch wrapper with error handling
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || 'API request failed');
  }

  return response.json();
}

// ============== Health Check ==============

export async function healthCheck() {
  return apiFetch('/health/');
}

// ============== Jobs API ==============

export async function listJobs(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiFetch(`/jobs/${query ? `?${query}` : ''}`);
}

export async function getJob(jobId) {
  return apiFetch(`/jobs/${jobId}/`);
}

export async function createJob(jobData) {
  return apiFetch('/jobs/', {
    method: 'POST',
    body: JSON.stringify(jobData),
  });
}

export async function updateJob(jobId, jobData) {
  return apiFetch(`/jobs/${jobId}/`, {
    method: 'PATCH',
    body: JSON.stringify(jobData),
  });
}

export async function deleteJob(jobId) {
  return apiFetch(`/jobs/${jobId}/`, {
    method: 'DELETE',
  });
}

export async function publishJob(jobId) {
  return apiFetch(`/jobs/${jobId}/publish/`, {
    method: 'POST',
  });
}

export async function closeJob(jobId) {
  return apiFetch(`/jobs/${jobId}/close/`, {
    method: 'POST',
  });
}

export async function getJobCandidates(jobId) {
  return apiFetch(`/jobs/${jobId}/candidates/`);
}

export async function getJobInterviews(jobId) {
  return apiFetch(`/jobs/${jobId}/interviews/`);
}

// ============== Candidates API ==============

export async function listCandidates(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiFetch(`/candidates/${query ? `?${query}` : ''}`);
}

export async function getCandidate(candidateId) {
  return apiFetch(`/candidates/${candidateId}/`);
}

export async function createCandidate(candidateData) {
  return apiFetch('/candidates/', {
    method: 'POST',
    body: JSON.stringify(candidateData),
  });
}

export async function updateCandidate(candidateId, candidateData) {
  return apiFetch(`/candidates/${candidateId}/`, {
    method: 'PATCH',
    body: JSON.stringify(candidateData),
  });
}

export async function deleteCandidate(candidateId) {
  return apiFetch(`/candidates/${candidateId}/`, {
    method: 'DELETE',
  });
}

export async function getCandidateInterviews(candidateId) {
  return apiFetch(`/candidates/${candidateId}/interviews/`);
}

// ============== Interviews API ==============

export async function listInterviews(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiFetch(`/interviews/${query ? `?${query}` : ''}`);
}

export async function getInterview(interviewId) {
  return apiFetch(`/interviews/${interviewId}/`);
}

export async function scheduleInterview(interviewData) {
  return apiFetch('/interviews/', {
    method: 'POST',
    body: JSON.stringify(interviewData),
  });
}

export async function startInterview(interviewId) {
  return apiFetch(`/interviews/${interviewId}/start/`, {
    method: 'POST',
  });
}

export async function completeInterview(interviewId) {
  return apiFetch(`/interviews/${interviewId}/complete/`, {
    method: 'POST',
  });
}

export async function cancelInterview(interviewId) {
  return apiFetch(`/interviews/${interviewId}/cancel/`, {
    method: 'POST',
  });
}

export async function getInterviewTranscript(interviewId) {
  return apiFetch(`/interviews/${interviewId}/transcript/`);
}

export async function getInterviewEvaluation(interviewId) {
  return apiFetch(`/interviews/${interviewId}/evaluation/`);
}

// ============== Conversations API ==============

export async function listConversations() {
  return apiFetch('/conversations/');
}

export async function getConversation(conversationId) {
  return apiFetch(`/conversations/${conversationId}/`);
}

export async function createConversation(data) {
  return apiFetch('/conversations/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ============== Chat API ==============

export async function sendChatMessage(message, conversationId = null, contextType = 'general', contextId = null) {
  return apiFetch('/chat/', {
    method: 'POST',
    body: JSON.stringify({
      message,
      conversation_id: conversationId,
      context_type: contextType,
      context_id: contextId,
    }),
  });
}

// ============== Public API (No Auth) ==============

export async function getPublicJob(slug) {
  return apiFetch(`/public/jobs/${slug}/`);
}

export async function getPublicInterview(link) {
  return apiFetch(`/public/interviews/${link}/`);
}

export async function startPublicInterview(link, accessCode = null) {
  return apiFetch(`/public/interviews/${link}/`, {
    method: 'POST',
    body: JSON.stringify({ access_code: accessCode }),
  });
}

// ============== WebSocket Connections ==============

export function createChatWebSocket(conversationId, onMessage, onError, onClose) {
  const ws = new WebSocket(`${WS_BASE_URL}/chat/${conversationId}/`);

  ws.onopen = () => {
    console.log('Chat WebSocket connected');
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    onMessage(data);
  };

  ws.onerror = (error) => {
    console.error('Chat WebSocket error:', error);
    if (onError) onError(error);
  };

  ws.onclose = () => {
    console.log('Chat WebSocket closed');
    if (onClose) onClose();
  };

  return {
    send: (message) => {
      ws.send(JSON.stringify({
        type: 'user_message',
        content: message,
      }));
    },
    close: () => ws.close(),
  };
}

export function createInterviewWebSocket(interviewId, onMessage, onError, onClose) {
  const ws = new WebSocket(`${WS_BASE_URL}/interview/${interviewId}/`);

  ws.onopen = () => {
    console.log('Interview WebSocket connected');
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    onMessage(data);
  };

  ws.onerror = (error) => {
    console.error('Interview WebSocket error:', error);
    if (onError) onError(error);
  };

  ws.onclose = () => {
    console.log('Interview WebSocket closed');
    if (onClose) onClose();
  };

  return {
    sendMessage: (content) => {
      ws.send(JSON.stringify({
        type: 'candidate_message',
        content,
      }));
    },
    startInterview: () => {
      ws.send(JSON.stringify({
        type: 'start_interview',
      }));
    },
    endInterview: () => {
      ws.send(JSON.stringify({
        type: 'end_interview',
      }));
    },
    close: () => ws.close(),
  };
}

// Export default API object
export default {
  healthCheck,
  // Jobs
  listJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  publishJob,
  closeJob,
  getJobCandidates,
  getJobInterviews,
  // Candidates
  listCandidates,
  getCandidate,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  getCandidateInterviews,
  // Interviews
  listInterviews,
  getInterview,
  scheduleInterview,
  startInterview,
  completeInterview,
  cancelInterview,
  getInterviewTranscript,
  getInterviewEvaluation,
  // Conversations
  listConversations,
  getConversation,
  createConversation,
  // Chat
  sendChatMessage,
  // Public
  getPublicJob,
  getPublicInterview,
  startPublicInterview,
  // WebSockets
  createChatWebSocket,
  createInterviewWebSocket,
};

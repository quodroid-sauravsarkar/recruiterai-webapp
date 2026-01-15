// Job and Interview Types

export const InterviewMode = {
  PROCTORED: 'PROCTORED',
  SELF_SERVICE: 'SELF_SERVICE',
  BOTH: 'BOTH'
};

export const JobStage = {
  ACTIVE: 'ACTIVE',
  DRAFT: 'DRAFT',
  PAUSED: 'PAUSED',
  CLOSED: 'CLOSED'
};

export const InterviewStatus = {
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};

export const InterviewSource = {
  PROCTORED: 'PROCTORED',
  SELF_SERVICE: 'SELF_SERVICE'
};

// Job type shape for reference:
// {
//   jobId: string,
//   jobTitle: string,
//   jobDescription: string,
//   requiredSkills: string[],
//   createdAt: string,
//   interviewMode: InterviewMode,
//   stage: JobStage,
//   status: 'PROCESSING' | 'READY',
//   sections: {
//     overview: string,
//     responsibilities: string,
//     requiredQualifications: string,
//     preferredQualifications: string,
//     benefits: string,
//     aboutCompany: string
//   },
//   isPublicLinkActive: boolean,
//   publicVacancyLink: string,
//   selfServiceApplications: number,
//   completedInterviews: number,
//   pendingInterviews: number,
//   isDeleted: boolean
// }

// Interview type shape for reference:
// {
//   interviewId: string,
//   jobId: string,
//   candidateName: string,
//   candidateEmail: string,
//   status: InterviewStatus,
//   createdAt: string,
//   completedAt: string,
//   interviewType: 'PROCTORED' | 'SELF_SERVICE',
//   source: 'PROCTORED' | 'SELF_SERVICE',
//   candidatePhone: string,
//   candidateLinkedIn: string,
//   yearsOfExperience: string,
//   messages: Array<{ role: string, content: string, timestamp: string }>,
//   duration: number
// }

"""
RecruiterAI Commands Module
Structured commands for recruitment operations that can be invoked by AI agents
"""

from .base import Command, CommandResult, CommandRegistry
from .job_commands import (
    CreateJobCommand,
    UpdateJobCommand,
    PublishJobCommand,
    CloseJobCommand,
    ListJobsCommand,
    GetJobDetailsCommand,
)
from .candidate_commands import (
    CreateCandidateCommand,
    UpdateCandidateCommand,
    ListCandidatesCommand,
    GetCandidateDetailsCommand,
    SearchCandidatesCommand,
)
from .interview_commands import (
    ScheduleInterviewCommand,
    StartInterviewCommand,
    CompleteInterviewCommand,
    GetInterviewDetailsCommand,
    ListInterviewsCommand,
)

# Register all commands
registry = CommandRegistry()

# Job commands
registry.register('create_job', CreateJobCommand)
registry.register('update_job', UpdateJobCommand)
registry.register('publish_job', PublishJobCommand)
registry.register('close_job', CloseJobCommand)
registry.register('list_jobs', ListJobsCommand)
registry.register('get_job_details', GetJobDetailsCommand)

# Candidate commands
registry.register('create_candidate', CreateCandidateCommand)
registry.register('update_candidate', UpdateCandidateCommand)
registry.register('list_candidates', ListCandidatesCommand)
registry.register('get_candidate_details', GetCandidateDetailsCommand)
registry.register('search_candidates', SearchCandidatesCommand)

# Interview commands
registry.register('schedule_interview', ScheduleInterviewCommand)
registry.register('start_interview', StartInterviewCommand)
registry.register('complete_interview', CompleteInterviewCommand)
registry.register('get_interview_details', GetInterviewDetailsCommand)
registry.register('list_interviews', ListInterviewsCommand)

__all__ = [
    'Command',
    'CommandResult',
    'CommandRegistry',
    'registry',
]

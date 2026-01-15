"""
Interview-related Commands for RecruiterAI
"""

from typing import Any, Dict
from django.utils import timezone
from datetime import datetime

from .base import Command, CommandResult
from ..models import Interview, InterviewStatus, Job, Candidate, User, Tenant


class ScheduleInterviewCommand(Command):
    """Schedule a new interview"""

    description = "Schedule an interview for a candidate for a specific job"
    required_params = ['job_id', 'candidate_id']
    optional_params = ['scheduled_at', 'mode', 'proctor_id']

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            tenant = Tenant.objects.get(id=self.tenant_id)

            job = Job.objects.get(id=params['job_id'], tenant=tenant)
            candidate = Candidate.objects.get(id=params['candidate_id'], tenant=tenant)

            # Check if interview already exists
            existing = Interview.objects.filter(
                job=job,
                candidate=candidate,
                status__in=[InterviewStatus.PENDING, InterviewStatus.SCHEDULED, InterviewStatus.IN_PROGRESS]
            ).first()

            if existing:
                return CommandResult.error(
                    f"Active interview already exists for this candidate and job",
                    data={'existing_interview_id': str(existing.id)}
                )

            proctor = None
            if params.get('proctor_id'):
                proctor = User.objects.get(id=params['proctor_id'], tenant=tenant)

            scheduled_at = None
            if params.get('scheduled_at'):
                if isinstance(params['scheduled_at'], str):
                    scheduled_at = datetime.fromisoformat(params['scheduled_at'])
                else:
                    scheduled_at = params['scheduled_at']

            interview = Interview.objects.create(
                tenant=tenant,
                job=job,
                candidate=candidate,
                status=InterviewStatus.SCHEDULED if scheduled_at else InterviewStatus.PENDING,
                mode=params.get('mode', job.interview_mode),
                scheduled_at=scheduled_at,
                proctor=proctor,
            )

            return CommandResult.success(
                data={
                    'interview_id': str(interview.id),
                    'interview_link': interview.interview_link,
                    'job_title': job.title,
                    'candidate_name': candidate.full_name,
                    'status': interview.status,
                    'scheduled_at': interview.scheduled_at.isoformat() if interview.scheduled_at else None,
                },
                message=f"Scheduled interview for {candidate.full_name} - {job.title}"
            )
        except Job.DoesNotExist:
            return CommandResult.error("Job not found")
        except Candidate.DoesNotExist:
            return CommandResult.error("Candidate not found")
        except User.DoesNotExist:
            return CommandResult.error("Proctor not found")
        except Exception as e:
            return CommandResult.error(str(e))


class StartInterviewCommand(Command):
    """Start an interview session"""

    description = "Start an interview session"
    required_params = ['interview_id']
    optional_params = []

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            interview = Interview.objects.select_related('job', 'candidate').get(
                id=params['interview_id'],
                tenant_id=self.tenant_id
            )

            if interview.status not in [InterviewStatus.PENDING, InterviewStatus.SCHEDULED]:
                return CommandResult.error(
                    f"Interview cannot be started. Current status: {interview.status}"
                )

            interview.status = InterviewStatus.IN_PROGRESS
            interview.started_at = timezone.now()
            interview.save()

            return CommandResult.success(
                data={
                    'interview_id': str(interview.id),
                    'status': interview.status,
                    'started_at': interview.started_at.isoformat(),
                    'job_title': interview.job.title,
                    'candidate_name': interview.candidate.full_name,
                },
                message=f"Started interview for {interview.candidate.full_name}"
            )
        except Interview.DoesNotExist:
            return CommandResult.error("Interview not found")
        except Exception as e:
            return CommandResult.error(str(e))


class CompleteInterviewCommand(Command):
    """Complete an interview session"""

    description = "Mark an interview as completed"
    required_params = ['interview_id']
    optional_params = []

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            interview = Interview.objects.select_related('job', 'candidate').get(
                id=params['interview_id'],
                tenant_id=self.tenant_id
            )

            if interview.status != InterviewStatus.IN_PROGRESS:
                return CommandResult.error(
                    f"Interview is not in progress. Current status: {interview.status}"
                )

            interview.status = InterviewStatus.COMPLETED
            interview.completed_at = timezone.now()

            if interview.started_at:
                duration = (interview.completed_at - interview.started_at).total_seconds() / 60
                interview.duration_minutes = int(duration)

            interview.save()

            return CommandResult.success(
                data={
                    'interview_id': str(interview.id),
                    'status': interview.status,
                    'started_at': interview.started_at.isoformat() if interview.started_at else None,
                    'completed_at': interview.completed_at.isoformat(),
                    'duration_minutes': interview.duration_minutes,
                    'job_title': interview.job.title,
                    'candidate_name': interview.candidate.full_name,
                },
                message=f"Completed interview for {interview.candidate.full_name}"
            )
        except Interview.DoesNotExist:
            return CommandResult.error("Interview not found")
        except Exception as e:
            return CommandResult.error(str(e))


class GetInterviewDetailsCommand(Command):
    """Get detailed information about an interview"""

    description = "Get full details of an interview including transcript and evaluation"
    required_params = ['interview_id']
    optional_params = ['include_transcript']

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            interview = Interview.objects.select_related(
                'job', 'candidate', 'proctor'
            ).get(
                id=params['interview_id'],
                tenant_id=self.tenant_id
            )

            result_data = {
                'id': str(interview.id),
                'job': {
                    'id': str(interview.job.id),
                    'title': interview.job.title,
                    'department': interview.job.department,
                },
                'candidate': {
                    'id': str(interview.candidate.id),
                    'email': interview.candidate.email,
                    'full_name': interview.candidate.full_name,
                },
                'status': interview.status,
                'mode': interview.mode,
                'interview_link': interview.interview_link,
                'scheduled_at': interview.scheduled_at.isoformat() if interview.scheduled_at else None,
                'started_at': interview.started_at.isoformat() if interview.started_at else None,
                'completed_at': interview.completed_at.isoformat() if interview.completed_at else None,
                'duration_minutes': interview.duration_minutes,
                'proctor': {
                    'id': str(interview.proctor.id),
                    'name': f"{interview.proctor.first_name} {interview.proctor.last_name}".strip(),
                } if interview.proctor else None,
            }

            # Include evaluation if exists
            try:
                evaluation = interview.evaluation
                result_data['evaluation'] = {
                    'overall_score': evaluation.overall_score,
                    'technical_skills_score': evaluation.technical_skills_score,
                    'communication_score': evaluation.communication_score,
                    'problem_solving_score': evaluation.problem_solving_score,
                    'culture_fit_score': evaluation.culture_fit_score,
                    'recommendation': evaluation.recommendation,
                    'summary': evaluation.summary,
                    'strengths': evaluation.strengths,
                    'areas_for_improvement': evaluation.areas_for_improvement,
                }
            except:
                result_data['evaluation'] = None

            # Include transcript if requested
            if params.get('include_transcript', False):
                transcript_turns = interview.transcript_turns.all()
                result_data['transcript'] = [
                    {
                        'turn_number': t.turn_number,
                        'speaker': t.speaker,
                        'content': t.content,
                        'timestamp': t.timestamp.isoformat(),
                    }
                    for t in transcript_turns
                ]

            return CommandResult.success(
                data=result_data,
                message=f"Interview details for {interview.candidate.full_name} - {interview.job.title}"
            )
        except Interview.DoesNotExist:
            return CommandResult.error("Interview not found")
        except Exception as e:
            return CommandResult.error(str(e))


class ListInterviewsCommand(Command):
    """List interviews with filtering options"""

    description = "List interviews with optional filtering by status, job, or candidate"
    required_params = []
    optional_params = ['status', 'job_id', 'candidate_id', 'limit', 'offset']

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            queryset = Interview.objects.filter(
                tenant_id=self.tenant_id
            ).select_related('job', 'candidate')

            if params.get('status'):
                queryset = queryset.filter(status=params['status'])

            if params.get('job_id'):
                queryset = queryset.filter(job_id=params['job_id'])

            if params.get('candidate_id'):
                queryset = queryset.filter(candidate_id=params['candidate_id'])

            limit = params.get('limit', 50)
            offset = params.get('offset', 0)
            queryset = queryset[offset:offset + limit]

            interviews = [
                {
                    'id': str(i.id),
                    'job_title': i.job.title,
                    'candidate_name': i.candidate.full_name,
                    'candidate_email': i.candidate.email,
                    'status': i.status,
                    'mode': i.mode,
                    'scheduled_at': i.scheduled_at.isoformat() if i.scheduled_at else None,
                    'completed_at': i.completed_at.isoformat() if i.completed_at else None,
                }
                for i in queryset
            ]

            return CommandResult.success(
                data={'interviews': interviews, 'count': len(interviews)},
                message=f"Found {len(interviews)} interviews"
            )
        except Exception as e:
            return CommandResult.error(str(e))

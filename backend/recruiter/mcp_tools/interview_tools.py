"""
MCP Tools for Interview Operations
"""

from typing import Optional
from datetime import datetime
from fastmcp import FastMCP
from django.utils import timezone

from ..models import Interview, InterviewStatus, InterviewEvaluation, Job, Candidate, Tenant


def register_interview_tools(mcp: FastMCP):
    """Register interview-related MCP tools"""

    @mcp.tool()
    def list_interviews(
        status: Optional[str] = None,
        job_id: Optional[str] = None,
        candidate_id: Optional[str] = None,
        limit: int = 50
    ) -> dict:
        """
        List interviews with optional filtering.

        Args:
            status: Filter by status (PENDING, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED)
            job_id: Filter by job UUID
            candidate_id: Filter by candidate UUID
            limit: Maximum number of interviews to return

        Returns:
            Dictionary with list of interviews
        """
        try:
            queryset = Interview.objects.select_related('job', 'candidate').all()

            if hasattr(mcp, 'tenant_id') and mcp.tenant_id:
                queryset = queryset.filter(tenant_id=mcp.tenant_id)

            if status:
                queryset = queryset.filter(status=status)
            if job_id:
                queryset = queryset.filter(job_id=job_id)
            if candidate_id:
                queryset = queryset.filter(candidate_id=candidate_id)

            interviews = queryset[:limit]

            return {
                'interviews': [
                    {
                        'id': str(i.id),
                        'job_id': str(i.job.id),
                        'job_title': i.job.title,
                        'candidate_id': str(i.candidate.id),
                        'candidate_name': i.candidate.full_name,
                        'candidate_email': i.candidate.email,
                        'status': i.status,
                        'mode': i.mode,
                        'interview_link': i.interview_link,
                        'scheduled_at': i.scheduled_at.isoformat() if i.scheduled_at else None,
                        'created_at': i.created_at.isoformat(),
                    }
                    for i in interviews
                ],
                'count': len(interviews)
            }
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def get_interview(interview_id: str, include_transcript: bool = False) -> dict:
        """
        Get detailed information about an interview.

        Args:
            interview_id: The UUID of the interview
            include_transcript: Whether to include the full transcript

        Returns:
            Dictionary with interview details
        """
        try:
            interview = Interview.objects.select_related(
                'job', 'candidate', 'proctor'
            ).get(id=interview_id)

            result = {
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
                'access_code': interview.access_code,
                'scheduled_at': interview.scheduled_at.isoformat() if interview.scheduled_at else None,
                'started_at': interview.started_at.isoformat() if interview.started_at else None,
                'completed_at': interview.completed_at.isoformat() if interview.completed_at else None,
                'duration_minutes': interview.duration_minutes,
            }

            if interview.proctor:
                result['proctor'] = {
                    'id': str(interview.proctor.id),
                    'name': f"{interview.proctor.first_name} {interview.proctor.last_name}".strip(),
                }

            # Include evaluation if exists
            try:
                evaluation = interview.evaluation
                result['evaluation'] = {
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
            except InterviewEvaluation.DoesNotExist:
                result['evaluation'] = None

            # Include transcript if requested
            if include_transcript:
                result['transcript'] = [
                    {
                        'turn_number': t.turn_number,
                        'speaker': t.speaker,
                        'content': t.content,
                        'timestamp': t.timestamp.isoformat(),
                    }
                    for t in interview.transcript_turns.all()
                ]

            return result
        except Interview.DoesNotExist:
            return {'error': 'Interview not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def schedule_interview(
        job_id: str,
        candidate_id: str,
        scheduled_at: Optional[str] = None,
        mode: Optional[str] = None
    ) -> dict:
        """
        Schedule a new interview.

        Args:
            job_id: UUID of the job
            candidate_id: UUID of the candidate
            scheduled_at: Scheduled date/time (ISO format)
            mode: Interview mode (PROCTORED, SELF_SERVICE, BOTH)

        Returns:
            Dictionary with created interview details
        """
        try:
            tenant = None
            if hasattr(mcp, 'tenant_id') and mcp.tenant_id:
                tenant = Tenant.objects.get(id=mcp.tenant_id)

            job = Job.objects.get(id=job_id)
            candidate = Candidate.objects.get(id=candidate_id)

            # Check for existing active interview
            existing = Interview.objects.filter(
                job=job,
                candidate=candidate,
                status__in=[InterviewStatus.PENDING, InterviewStatus.SCHEDULED, InterviewStatus.IN_PROGRESS]
            ).first()

            if existing:
                return {
                    'error': 'Active interview already exists for this candidate and job',
                    'existing_interview_id': str(existing.id)
                }

            scheduled_datetime = None
            if scheduled_at:
                scheduled_datetime = datetime.fromisoformat(scheduled_at)

            interview = Interview.objects.create(
                tenant=tenant or job.tenant,
                job=job,
                candidate=candidate,
                status=InterviewStatus.SCHEDULED if scheduled_datetime else InterviewStatus.PENDING,
                mode=mode or job.interview_mode,
                scheduled_at=scheduled_datetime,
            )

            return {
                'success': True,
                'interview_id': str(interview.id),
                'interview_link': interview.interview_link,
                'job_title': job.title,
                'candidate_name': candidate.full_name,
                'status': interview.status,
                'scheduled_at': interview.scheduled_at.isoformat() if interview.scheduled_at else None,
                'message': f"Scheduled interview for {candidate.full_name} - {job.title}"
            }
        except Job.DoesNotExist:
            return {'error': 'Job not found'}
        except Candidate.DoesNotExist:
            return {'error': 'Candidate not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def start_interview(interview_id: str) -> dict:
        """
        Start an interview session.

        Args:
            interview_id: UUID of the interview to start

        Returns:
            Dictionary with result
        """
        try:
            interview = Interview.objects.select_related('job', 'candidate').get(id=interview_id)

            if interview.status not in [InterviewStatus.PENDING, InterviewStatus.SCHEDULED]:
                return {'error': f'Interview cannot be started. Current status: {interview.status}'}

            interview.status = InterviewStatus.IN_PROGRESS
            interview.started_at = timezone.now()
            interview.save()

            return {
                'success': True,
                'interview_id': str(interview.id),
                'status': interview.status,
                'started_at': interview.started_at.isoformat(),
                'job_title': interview.job.title,
                'candidate_name': interview.candidate.full_name,
                'message': f"Started interview for {interview.candidate.full_name}"
            }
        except Interview.DoesNotExist:
            return {'error': 'Interview not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def complete_interview(interview_id: str) -> dict:
        """
        Mark an interview as completed.

        Args:
            interview_id: UUID of the interview to complete

        Returns:
            Dictionary with result
        """
        try:
            interview = Interview.objects.select_related('job', 'candidate').get(id=interview_id)

            if interview.status != InterviewStatus.IN_PROGRESS:
                return {'error': f'Interview is not in progress. Current status: {interview.status}'}

            interview.status = InterviewStatus.COMPLETED
            interview.completed_at = timezone.now()

            if interview.started_at:
                duration = (interview.completed_at - interview.started_at).total_seconds() / 60
                interview.duration_minutes = int(duration)

            interview.save()

            return {
                'success': True,
                'interview_id': str(interview.id),
                'status': interview.status,
                'completed_at': interview.completed_at.isoformat(),
                'duration_minutes': interview.duration_minutes,
                'message': f"Completed interview for {interview.candidate.full_name}"
            }
        except Interview.DoesNotExist:
            return {'error': 'Interview not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def cancel_interview(interview_id: str, reason: Optional[str] = None) -> dict:
        """
        Cancel an interview.

        Args:
            interview_id: UUID of the interview to cancel
            reason: Reason for cancellation

        Returns:
            Dictionary with result
        """
        try:
            interview = Interview.objects.select_related('job', 'candidate').get(id=interview_id)

            if interview.status in [InterviewStatus.COMPLETED, InterviewStatus.CANCELLED]:
                return {'error': f'Interview cannot be cancelled. Current status: {interview.status}'}

            interview.status = InterviewStatus.CANCELLED
            interview.save()

            return {
                'success': True,
                'interview_id': str(interview.id),
                'status': interview.status,
                'message': f"Cancelled interview for {interview.candidate.full_name}"
            }
        except Interview.DoesNotExist:
            return {'error': 'Interview not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def save_interview_evaluation(
        interview_id: str,
        overall_score: Optional[int] = None,
        technical_skills_score: Optional[int] = None,
        communication_score: Optional[int] = None,
        problem_solving_score: Optional[int] = None,
        culture_fit_score: Optional[int] = None,
        recommendation: Optional[str] = None,
        summary: Optional[str] = None,
        strengths: Optional[list] = None,
        areas_for_improvement: Optional[list] = None
    ) -> dict:
        """
        Save or update interview evaluation.

        Args:
            interview_id: UUID of the interview
            overall_score: Overall score (0-100)
            technical_skills_score: Technical skills score (0-100)
            communication_score: Communication score (0-100)
            problem_solving_score: Problem solving score (0-100)
            culture_fit_score: Culture fit score (0-100)
            recommendation: Recommendation (STRONG_HIRE, HIRE, MAYBE, NO_HIRE)
            summary: Evaluation summary
            strengths: List of strengths
            areas_for_improvement: List of areas for improvement

        Returns:
            Dictionary with saved evaluation
        """
        try:
            interview = Interview.objects.get(id=interview_id)

            evaluation, created = InterviewEvaluation.objects.get_or_create(interview=interview)

            if overall_score is not None:
                evaluation.overall_score = overall_score
            if technical_skills_score is not None:
                evaluation.technical_skills_score = technical_skills_score
            if communication_score is not None:
                evaluation.communication_score = communication_score
            if problem_solving_score is not None:
                evaluation.problem_solving_score = problem_solving_score
            if culture_fit_score is not None:
                evaluation.culture_fit_score = culture_fit_score
            if recommendation is not None:
                evaluation.recommendation = recommendation
            if summary is not None:
                evaluation.summary = summary
            if strengths is not None:
                evaluation.strengths = strengths
            if areas_for_improvement is not None:
                evaluation.areas_for_improvement = areas_for_improvement

            evaluation.save()

            return {
                'success': True,
                'interview_id': str(interview.id),
                'evaluation_id': str(evaluation.id),
                'overall_score': evaluation.overall_score,
                'recommendation': evaluation.recommendation,
                'message': f"{'Created' if created else 'Updated'} evaluation for interview"
            }
        except Interview.DoesNotExist:
            return {'error': 'Interview not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def get_interview_transcript(interview_id: str) -> dict:
        """
        Get the full transcript of an interview.

        Args:
            interview_id: UUID of the interview

        Returns:
            Dictionary with transcript turns
        """
        try:
            interview = Interview.objects.get(id=interview_id)

            return {
                'interview_id': str(interview.id),
                'transcript': [
                    {
                        'turn_number': t.turn_number,
                        'speaker': t.speaker,
                        'content': t.content,
                        'thinking': t.thinking,
                        'timestamp': t.timestamp.isoformat(),
                    }
                    for t in interview.transcript_turns.all()
                ],
                'total_turns': interview.transcript_turns.count()
            }
        except Interview.DoesNotExist:
            return {'error': 'Interview not found'}
        except Exception as e:
            return {'error': str(e)}

"""
Job-related Commands for RecruiterAI
"""

from typing import Any, Dict
from django.utils import timezone

from .base import Command, CommandResult
from ..models import Job, JobStage, User, Tenant


class CreateJobCommand(Command):
    """Create a new job posting"""

    description = "Create a new job posting with title, description, and requirements"
    required_params = ['title']
    optional_params = [
        'department', 'location', 'employment_type', 'experience_level',
        'salary_min', 'salary_max', 'overview', 'responsibilities',
        'required_qualifications', 'preferred_qualifications', 'benefits',
        'about_company', 'interview_mode', 'interview_duration_minutes'
    ]

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            tenant = Tenant.objects.get(id=self.tenant_id)
            user = User.objects.get(id=self.user_id) if self.user_id else None

            job = Job.objects.create(
                tenant=tenant,
                created_by=user,
                title=params['title'],
                department=params.get('department', ''),
                location=params.get('location', ''),
                employment_type=params.get('employment_type', 'full_time'),
                experience_level=params.get('experience_level', ''),
                salary_min=params.get('salary_min'),
                salary_max=params.get('salary_max'),
                overview=params.get('overview', ''),
                responsibilities=params.get('responsibilities', ''),
                required_qualifications=params.get('required_qualifications', ''),
                preferred_qualifications=params.get('preferred_qualifications', ''),
                benefits=params.get('benefits', ''),
                about_company=params.get('about_company', ''),
                interview_mode=params.get('interview_mode', 'BOTH'),
                interview_duration_minutes=params.get('interview_duration_minutes', 45),
            )

            return CommandResult.success(
                data={
                    'job_id': str(job.id),
                    'title': job.title,
                    'stage': job.stage,
                    'public_vacancy_slug': job.public_vacancy_slug,
                },
                message=f"Created job posting: {job.title}"
            )
        except Exception as e:
            return CommandResult.error(str(e))


class UpdateJobCommand(Command):
    """Update an existing job posting"""

    description = "Update job posting details"
    required_params = ['job_id']
    optional_params = [
        'title', 'department', 'location', 'employment_type', 'experience_level',
        'salary_min', 'salary_max', 'overview', 'responsibilities',
        'required_qualifications', 'preferred_qualifications', 'benefits',
        'about_company', 'interview_mode', 'interview_duration_minutes'
    ]

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            job = Job.objects.get(id=params['job_id'], tenant_id=self.tenant_id)

            # Update fields that are provided
            update_fields = [
                'title', 'department', 'location', 'employment_type', 'experience_level',
                'salary_min', 'salary_max', 'overview', 'responsibilities',
                'required_qualifications', 'preferred_qualifications', 'benefits',
                'about_company', 'interview_mode', 'interview_duration_minutes'
            ]

            for field in update_fields:
                if field in params and params[field] is not None:
                    setattr(job, field, params[field])

            job.save()

            return CommandResult.success(
                data={
                    'job_id': str(job.id),
                    'title': job.title,
                    'updated_at': job.updated_at.isoformat(),
                },
                message=f"Updated job posting: {job.title}"
            )
        except Job.DoesNotExist:
            return CommandResult.error("Job not found")
        except Exception as e:
            return CommandResult.error(str(e))


class PublishJobCommand(Command):
    """Publish a job posting (make it active)"""

    description = "Publish a job posting to make it visible to candidates"
    required_params = ['job_id']
    optional_params = []

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            job = Job.objects.get(id=params['job_id'], tenant_id=self.tenant_id)

            if job.stage == JobStage.ACTIVE:
                return CommandResult.error("Job is already published")

            job.stage = JobStage.ACTIVE
            job.published_at = timezone.now()
            job.save()

            return CommandResult.success(
                data={
                    'job_id': str(job.id),
                    'title': job.title,
                    'stage': job.stage,
                    'published_at': job.published_at.isoformat(),
                    'public_url': f"/apply/{job.public_vacancy_slug}",
                },
                message=f"Published job posting: {job.title}"
            )
        except Job.DoesNotExist:
            return CommandResult.error("Job not found")
        except Exception as e:
            return CommandResult.error(str(e))


class CloseJobCommand(Command):
    """Close a job posting"""

    description = "Close a job posting to stop accepting applications"
    required_params = ['job_id']
    optional_params = []

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            job = Job.objects.get(id=params['job_id'], tenant_id=self.tenant_id)

            if job.stage == JobStage.CLOSED:
                return CommandResult.error("Job is already closed")

            job.stage = JobStage.CLOSED
            job.closed_at = timezone.now()
            job.save()

            return CommandResult.success(
                data={
                    'job_id': str(job.id),
                    'title': job.title,
                    'stage': job.stage,
                    'closed_at': job.closed_at.isoformat(),
                },
                message=f"Closed job posting: {job.title}"
            )
        except Job.DoesNotExist:
            return CommandResult.error("Job not found")
        except Exception as e:
            return CommandResult.error(str(e))


class ListJobsCommand(Command):
    """List all job postings"""

    description = "List job postings with optional filtering by stage"
    required_params = []
    optional_params = ['stage', 'department', 'limit', 'offset']

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            queryset = Job.objects.filter(tenant_id=self.tenant_id)

            if params.get('stage'):
                queryset = queryset.filter(stage=params['stage'])

            if params.get('department'):
                queryset = queryset.filter(department__icontains=params['department'])

            limit = params.get('limit', 50)
            offset = params.get('offset', 0)
            queryset = queryset[offset:offset + limit]

            jobs = [
                {
                    'id': str(job.id),
                    'title': job.title,
                    'department': job.department,
                    'location': job.location,
                    'stage': job.stage,
                    'created_at': job.created_at.isoformat(),
                }
                for job in queryset
            ]

            return CommandResult.success(
                data={'jobs': jobs, 'count': len(jobs)},
                message=f"Found {len(jobs)} job postings"
            )
        except Exception as e:
            return CommandResult.error(str(e))


class GetJobDetailsCommand(Command):
    """Get detailed information about a job"""

    description = "Get full details of a job posting including statistics"
    required_params = ['job_id']
    optional_params = []

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            job = Job.objects.get(id=params['job_id'], tenant_id=self.tenant_id)

            interviews_count = job.interviews.count()
            candidates_count = job.interviews.values('candidate').distinct().count()

            return CommandResult.success(
                data={
                    'id': str(job.id),
                    'title': job.title,
                    'department': job.department,
                    'location': job.location,
                    'employment_type': job.employment_type,
                    'experience_level': job.experience_level,
                    'salary_min': str(job.salary_min) if job.salary_min else None,
                    'salary_max': str(job.salary_max) if job.salary_max else None,
                    'overview': job.overview,
                    'responsibilities': job.responsibilities,
                    'required_qualifications': job.required_qualifications,
                    'preferred_qualifications': job.preferred_qualifications,
                    'benefits': job.benefits,
                    'stage': job.stage,
                    'interview_mode': job.interview_mode,
                    'interview_duration_minutes': job.interview_duration_minutes,
                    'public_vacancy_slug': job.public_vacancy_slug,
                    'created_at': job.created_at.isoformat(),
                    'published_at': job.published_at.isoformat() if job.published_at else None,
                    'statistics': {
                        'interviews_count': interviews_count,
                        'candidates_count': candidates_count,
                    }
                },
                message=f"Job details for: {job.title}"
            )
        except Job.DoesNotExist:
            return CommandResult.error("Job not found")
        except Exception as e:
            return CommandResult.error(str(e))

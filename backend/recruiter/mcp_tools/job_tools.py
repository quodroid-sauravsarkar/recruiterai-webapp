"""
MCP Tools for Job Operations
"""

from typing import Optional, List
from fastmcp import FastMCP

from ..models import Job, JobStage, Tenant
from ..commands import registry


def register_job_tools(mcp: FastMCP):
    """Register job-related MCP tools"""

    @mcp.tool()
    def list_jobs(
        stage: Optional[str] = None,
        department: Optional[str] = None,
        limit: int = 50
    ) -> dict:
        """
        List all job postings.

        Args:
            stage: Filter by job stage (DRAFT, ACTIVE, PAUSED, CLOSED)
            department: Filter by department name
            limit: Maximum number of jobs to return (default: 50)

        Returns:
            Dictionary with list of jobs and count
        """
        try:
            queryset = Job.objects.all()

            if hasattr(mcp, 'tenant_id') and mcp.tenant_id:
                queryset = queryset.filter(tenant_id=mcp.tenant_id)

            if stage:
                queryset = queryset.filter(stage=stage)

            if department:
                queryset = queryset.filter(department__icontains=department)

            jobs = queryset[:limit]

            return {
                'jobs': [
                    {
                        'id': str(job.id),
                        'title': job.title,
                        'department': job.department,
                        'location': job.location,
                        'stage': job.stage,
                        'employment_type': job.employment_type,
                        'created_at': job.created_at.isoformat(),
                    }
                    for job in jobs
                ],
                'count': len(jobs)
            }
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def get_job(job_id: str) -> dict:
        """
        Get detailed information about a specific job.

        Args:
            job_id: The UUID of the job

        Returns:
            Dictionary with job details
        """
        try:
            job = Job.objects.get(id=job_id)

            return {
                'id': str(job.id),
                'title': job.title,
                'department': job.department,
                'location': job.location,
                'employment_type': job.employment_type,
                'experience_level': job.experience_level,
                'salary_range': {
                    'min': str(job.salary_min) if job.salary_min else None,
                    'max': str(job.salary_max) if job.salary_max else None,
                },
                'overview': job.overview,
                'responsibilities': job.responsibilities,
                'required_qualifications': job.required_qualifications,
                'preferred_qualifications': job.preferred_qualifications,
                'benefits': job.benefits,
                'stage': job.stage,
                'interview_mode': job.interview_mode,
                'interview_duration_minutes': job.interview_duration_minutes,
                'public_vacancy_slug': job.public_vacancy_slug,
                'is_public_link_active': job.is_public_link_active,
                'created_at': job.created_at.isoformat(),
                'published_at': job.published_at.isoformat() if job.published_at else None,
                'statistics': {
                    'interviews_count': job.interviews.count(),
                    'candidates_count': job.interviews.values('candidate').distinct().count(),
                }
            }
        except Job.DoesNotExist:
            return {'error': 'Job not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def create_job(
        title: str,
        department: Optional[str] = None,
        location: Optional[str] = None,
        employment_type: str = "full_time",
        experience_level: Optional[str] = None,
        overview: Optional[str] = None,
        responsibilities: Optional[str] = None,
        required_qualifications: Optional[str] = None,
        interview_duration_minutes: int = 45
    ) -> dict:
        """
        Create a new job posting.

        Args:
            title: Job title (required)
            department: Department name
            location: Job location
            employment_type: full_time, part_time, contract
            experience_level: entry, mid, senior, lead
            overview: Job overview/description
            responsibilities: Job responsibilities
            required_qualifications: Required qualifications
            interview_duration_minutes: Duration of AI interview

        Returns:
            Dictionary with created job details
        """
        try:
            tenant = None
            if hasattr(mcp, 'tenant_id') and mcp.tenant_id:
                tenant = Tenant.objects.get(id=mcp.tenant_id)

            job = Job.objects.create(
                tenant=tenant,
                title=title,
                department=department or '',
                location=location or '',
                employment_type=employment_type,
                experience_level=experience_level or '',
                overview=overview or '',
                responsibilities=responsibilities or '',
                required_qualifications=required_qualifications or '',
                interview_duration_minutes=interview_duration_minutes,
            )

            return {
                'success': True,
                'job_id': str(job.id),
                'title': job.title,
                'stage': job.stage,
                'public_vacancy_slug': job.public_vacancy_slug,
                'message': f"Created job posting: {job.title}"
            }
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def update_job(
        job_id: str,
        title: Optional[str] = None,
        department: Optional[str] = None,
        location: Optional[str] = None,
        overview: Optional[str] = None,
        responsibilities: Optional[str] = None,
        required_qualifications: Optional[str] = None
    ) -> dict:
        """
        Update an existing job posting.

        Args:
            job_id: The UUID of the job to update
            title: New job title
            department: New department
            location: New location
            overview: Updated overview
            responsibilities: Updated responsibilities
            required_qualifications: Updated qualifications

        Returns:
            Dictionary with updated job details
        """
        try:
            job = Job.objects.get(id=job_id)

            if title is not None:
                job.title = title
            if department is not None:
                job.department = department
            if location is not None:
                job.location = location
            if overview is not None:
                job.overview = overview
            if responsibilities is not None:
                job.responsibilities = responsibilities
            if required_qualifications is not None:
                job.required_qualifications = required_qualifications

            job.save()

            return {
                'success': True,
                'job_id': str(job.id),
                'title': job.title,
                'message': f"Updated job posting: {job.title}"
            }
        except Job.DoesNotExist:
            return {'error': 'Job not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def publish_job(job_id: str) -> dict:
        """
        Publish a job posting to make it active.

        Args:
            job_id: The UUID of the job to publish

        Returns:
            Dictionary with publish result
        """
        try:
            from django.utils import timezone

            job = Job.objects.get(id=job_id)

            if job.stage == JobStage.ACTIVE:
                return {'error': 'Job is already published'}

            job.stage = JobStage.ACTIVE
            job.published_at = timezone.now()
            job.save()

            return {
                'success': True,
                'job_id': str(job.id),
                'title': job.title,
                'stage': job.stage,
                'published_at': job.published_at.isoformat(),
                'public_url': f"/apply/{job.public_vacancy_slug}",
                'message': f"Published job posting: {job.title}"
            }
        except Job.DoesNotExist:
            return {'error': 'Job not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def close_job(job_id: str) -> dict:
        """
        Close a job posting.

        Args:
            job_id: The UUID of the job to close

        Returns:
            Dictionary with close result
        """
        try:
            from django.utils import timezone

            job = Job.objects.get(id=job_id)

            if job.stage == JobStage.CLOSED:
                return {'error': 'Job is already closed'}

            job.stage = JobStage.CLOSED
            job.closed_at = timezone.now()
            job.save()

            return {
                'success': True,
                'job_id': str(job.id),
                'title': job.title,
                'stage': job.stage,
                'closed_at': job.closed_at.isoformat(),
                'message': f"Closed job posting: {job.title}"
            }
        except Job.DoesNotExist:
            return {'error': 'Job not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def get_job_statistics(job_id: str) -> dict:
        """
        Get interview and candidate statistics for a job.

        Args:
            job_id: The UUID of the job

        Returns:
            Dictionary with job statistics
        """
        try:
            from ..models import InterviewStatus

            job = Job.objects.get(id=job_id)
            interviews = job.interviews.all()

            status_counts = {}
            for status in InterviewStatus:
                status_counts[status.value] = interviews.filter(status=status.value).count()

            return {
                'job_id': str(job.id),
                'title': job.title,
                'total_interviews': interviews.count(),
                'unique_candidates': interviews.values('candidate').distinct().count(),
                'status_breakdown': status_counts,
            }
        except Job.DoesNotExist:
            return {'error': 'Job not found'}
        except Exception as e:
            return {'error': str(e)}

"""
Candidate-related Commands for RecruiterAI
"""

from typing import Any, Dict
from django.db.models import Q

from .base import Command, CommandResult
from ..models import Candidate, Tenant


class CreateCandidateCommand(Command):
    """Create a new candidate"""

    description = "Create a new candidate profile"
    required_params = ['email', 'first_name', 'last_name']
    optional_params = [
        'phone', 'linkedin_url', 'current_company', 'current_role',
        'years_of_experience', 'location', 'resume_url', 'resume_text',
        'source', 'tags', 'notes'
    ]

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            tenant = Tenant.objects.get(id=self.tenant_id)

            # Check if candidate already exists
            existing = Candidate.objects.filter(
                tenant=tenant,
                email=params['email']
            ).first()

            if existing:
                return CommandResult.error(
                    f"Candidate with email {params['email']} already exists",
                    data={'existing_candidate_id': str(existing.id)}
                )

            candidate = Candidate.objects.create(
                tenant=tenant,
                email=params['email'],
                first_name=params['first_name'],
                last_name=params['last_name'],
                phone=params.get('phone', ''),
                linkedin_url=params.get('linkedin_url'),
                current_company=params.get('current_company', ''),
                current_role=params.get('current_role', ''),
                years_of_experience=params.get('years_of_experience'),
                location=params.get('location', ''),
                resume_url=params.get('resume_url'),
                resume_text=params.get('resume_text', ''),
                source=params.get('source', 'direct'),
                tags=params.get('tags', []),
                notes=params.get('notes', ''),
            )

            return CommandResult.success(
                data={
                    'candidate_id': str(candidate.id),
                    'email': candidate.email,
                    'full_name': candidate.full_name,
                },
                message=f"Created candidate: {candidate.full_name}"
            )
        except Exception as e:
            return CommandResult.error(str(e))


class UpdateCandidateCommand(Command):
    """Update an existing candidate"""

    description = "Update candidate profile information"
    required_params = ['candidate_id']
    optional_params = [
        'email', 'first_name', 'last_name', 'phone', 'linkedin_url',
        'current_company', 'current_role', 'years_of_experience', 'location',
        'resume_url', 'resume_text', 'source', 'tags', 'notes'
    ]

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            candidate = Candidate.objects.get(
                id=params['candidate_id'],
                tenant_id=self.tenant_id
            )

            update_fields = [
                'email', 'first_name', 'last_name', 'phone', 'linkedin_url',
                'current_company', 'current_role', 'years_of_experience', 'location',
                'resume_url', 'resume_text', 'source', 'tags', 'notes'
            ]

            for field in update_fields:
                if field in params and params[field] is not None:
                    setattr(candidate, field, params[field])

            candidate.save()

            return CommandResult.success(
                data={
                    'candidate_id': str(candidate.id),
                    'email': candidate.email,
                    'full_name': candidate.full_name,
                    'updated_at': candidate.updated_at.isoformat(),
                },
                message=f"Updated candidate: {candidate.full_name}"
            )
        except Candidate.DoesNotExist:
            return CommandResult.error("Candidate not found")
        except Exception as e:
            return CommandResult.error(str(e))


class ListCandidatesCommand(Command):
    """List all candidates"""

    description = "List candidates with optional filtering"
    required_params = []
    optional_params = ['source', 'limit', 'offset']

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            queryset = Candidate.objects.filter(tenant_id=self.tenant_id)

            if params.get('source'):
                queryset = queryset.filter(source=params['source'])

            limit = params.get('limit', 50)
            offset = params.get('offset', 0)
            queryset = queryset[offset:offset + limit]

            candidates = [
                {
                    'id': str(c.id),
                    'email': c.email,
                    'full_name': c.full_name,
                    'current_company': c.current_company,
                    'current_role': c.current_role,
                    'source': c.source,
                    'created_at': c.created_at.isoformat(),
                }
                for c in queryset
            ]

            return CommandResult.success(
                data={'candidates': candidates, 'count': len(candidates)},
                message=f"Found {len(candidates)} candidates"
            )
        except Exception as e:
            return CommandResult.error(str(e))


class GetCandidateDetailsCommand(Command):
    """Get detailed information about a candidate"""

    description = "Get full details of a candidate including interview history"
    required_params = ['candidate_id']
    optional_params = []

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            candidate = Candidate.objects.get(
                id=params['candidate_id'],
                tenant_id=self.tenant_id
            )

            interviews = candidate.interviews.select_related('job').all()
            interview_history = [
                {
                    'id': str(i.id),
                    'job_title': i.job.title,
                    'status': i.status,
                    'scheduled_at': i.scheduled_at.isoformat() if i.scheduled_at else None,
                    'completed_at': i.completed_at.isoformat() if i.completed_at else None,
                }
                for i in interviews
            ]

            return CommandResult.success(
                data={
                    'id': str(candidate.id),
                    'email': candidate.email,
                    'first_name': candidate.first_name,
                    'last_name': candidate.last_name,
                    'full_name': candidate.full_name,
                    'phone': candidate.phone,
                    'linkedin_url': candidate.linkedin_url,
                    'current_company': candidate.current_company,
                    'current_role': candidate.current_role,
                    'years_of_experience': candidate.years_of_experience,
                    'location': candidate.location,
                    'resume_url': candidate.resume_url,
                    'source': candidate.source,
                    'tags': candidate.tags,
                    'notes': candidate.notes,
                    'created_at': candidate.created_at.isoformat(),
                    'interview_history': interview_history,
                },
                message=f"Candidate details for: {candidate.full_name}"
            )
        except Candidate.DoesNotExist:
            return CommandResult.error("Candidate not found")
        except Exception as e:
            return CommandResult.error(str(e))


class SearchCandidatesCommand(Command):
    """Search candidates by name, email, or skills"""

    description = "Search for candidates matching given criteria"
    required_params = ['query']
    optional_params = ['limit']

    def execute(self, params: Dict[str, Any]) -> CommandResult:
        try:
            query = params['query']
            limit = params.get('limit', 20)

            candidates = Candidate.objects.filter(
                tenant_id=self.tenant_id
            ).filter(
                Q(first_name__icontains=query) |
                Q(last_name__icontains=query) |
                Q(email__icontains=query) |
                Q(current_company__icontains=query) |
                Q(current_role__icontains=query) |
                Q(resume_text__icontains=query)
            )[:limit]

            results = [
                {
                    'id': str(c.id),
                    'email': c.email,
                    'full_name': c.full_name,
                    'current_company': c.current_company,
                    'current_role': c.current_role,
                    'location': c.location,
                }
                for c in candidates
            ]

            return CommandResult.success(
                data={'candidates': results, 'count': len(results)},
                message=f"Found {len(results)} candidates matching '{query}'"
            )
        except Exception as e:
            return CommandResult.error(str(e))

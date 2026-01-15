"""
MCP Tools for Candidate Operations
"""

from typing import Optional, List
from fastmcp import FastMCP
from django.db.models import Q

from ..models import Candidate, Tenant


def register_candidate_tools(mcp: FastMCP):
    """Register candidate-related MCP tools"""

    @mcp.tool()
    def list_candidates(
        source: Optional[str] = None,
        search: Optional[str] = None,
        limit: int = 50
    ) -> dict:
        """
        List all candidates.

        Args:
            source: Filter by source (direct, linkedin, referral, etc.)
            search: Search by name, email, or company
            limit: Maximum number of candidates to return

        Returns:
            Dictionary with list of candidates
        """
        try:
            queryset = Candidate.objects.all()

            if hasattr(mcp, 'tenant_id') and mcp.tenant_id:
                queryset = queryset.filter(tenant_id=mcp.tenant_id)

            if source:
                queryset = queryset.filter(source=source)

            if search:
                queryset = queryset.filter(
                    Q(first_name__icontains=search) |
                    Q(last_name__icontains=search) |
                    Q(email__icontains=search) |
                    Q(current_company__icontains=search)
                )

            candidates = queryset[:limit]

            return {
                'candidates': [
                    {
                        'id': str(c.id),
                        'email': c.email,
                        'full_name': c.full_name,
                        'current_company': c.current_company,
                        'current_role': c.current_role,
                        'location': c.location,
                        'source': c.source,
                        'created_at': c.created_at.isoformat(),
                    }
                    for c in candidates
                ],
                'count': len(candidates)
            }
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def get_candidate(candidate_id: str) -> dict:
        """
        Get detailed information about a specific candidate.

        Args:
            candidate_id: The UUID of the candidate

        Returns:
            Dictionary with candidate details
        """
        try:
            candidate = Candidate.objects.get(id=candidate_id)

            interviews = candidate.interviews.select_related('job').all()

            return {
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
                'interview_history': [
                    {
                        'id': str(i.id),
                        'job_title': i.job.title,
                        'status': i.status,
                        'scheduled_at': i.scheduled_at.isoformat() if i.scheduled_at else None,
                    }
                    for i in interviews
                ]
            }
        except Candidate.DoesNotExist:
            return {'error': 'Candidate not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def create_candidate(
        email: str,
        first_name: str,
        last_name: str,
        phone: Optional[str] = None,
        current_company: Optional[str] = None,
        current_role: Optional[str] = None,
        years_of_experience: Optional[int] = None,
        location: Optional[str] = None,
        linkedin_url: Optional[str] = None,
        source: str = "direct",
        notes: Optional[str] = None
    ) -> dict:
        """
        Create a new candidate.

        Args:
            email: Candidate email (required)
            first_name: First name (required)
            last_name: Last name (required)
            phone: Phone number
            current_company: Current employer
            current_role: Current job title
            years_of_experience: Years of experience
            location: Candidate location
            linkedin_url: LinkedIn profile URL
            source: How the candidate was sourced
            notes: Additional notes

        Returns:
            Dictionary with created candidate details
        """
        try:
            tenant = None
            if hasattr(mcp, 'tenant_id') and mcp.tenant_id:
                tenant = Tenant.objects.get(id=mcp.tenant_id)

                # Check if candidate already exists
                existing = Candidate.objects.filter(tenant=tenant, email=email).first()
                if existing:
                    return {
                        'error': f'Candidate with email {email} already exists',
                        'existing_candidate_id': str(existing.id)
                    }

            candidate = Candidate.objects.create(
                tenant=tenant,
                email=email,
                first_name=first_name,
                last_name=last_name,
                phone=phone or '',
                current_company=current_company or '',
                current_role=current_role or '',
                years_of_experience=years_of_experience,
                location=location or '',
                linkedin_url=linkedin_url,
                source=source,
                notes=notes or '',
            )

            return {
                'success': True,
                'candidate_id': str(candidate.id),
                'email': candidate.email,
                'full_name': candidate.full_name,
                'message': f"Created candidate: {candidate.full_name}"
            }
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def update_candidate(
        candidate_id: str,
        email: Optional[str] = None,
        first_name: Optional[str] = None,
        last_name: Optional[str] = None,
        phone: Optional[str] = None,
        current_company: Optional[str] = None,
        current_role: Optional[str] = None,
        years_of_experience: Optional[int] = None,
        location: Optional[str] = None,
        notes: Optional[str] = None,
        tags: Optional[List[str]] = None
    ) -> dict:
        """
        Update an existing candidate.

        Args:
            candidate_id: The UUID of the candidate to update
            email: New email
            first_name: New first name
            last_name: New last name
            phone: New phone number
            current_company: New company
            current_role: New role
            years_of_experience: Updated years of experience
            location: New location
            notes: Updated notes
            tags: Updated tags list

        Returns:
            Dictionary with updated candidate details
        """
        try:
            candidate = Candidate.objects.get(id=candidate_id)

            if email is not None:
                candidate.email = email
            if first_name is not None:
                candidate.first_name = first_name
            if last_name is not None:
                candidate.last_name = last_name
            if phone is not None:
                candidate.phone = phone
            if current_company is not None:
                candidate.current_company = current_company
            if current_role is not None:
                candidate.current_role = current_role
            if years_of_experience is not None:
                candidate.years_of_experience = years_of_experience
            if location is not None:
                candidate.location = location
            if notes is not None:
                candidate.notes = notes
            if tags is not None:
                candidate.tags = tags

            candidate.save()

            return {
                'success': True,
                'candidate_id': str(candidate.id),
                'full_name': candidate.full_name,
                'message': f"Updated candidate: {candidate.full_name}"
            }
        except Candidate.DoesNotExist:
            return {'error': 'Candidate not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def search_candidates(query: str, limit: int = 20) -> dict:
        """
        Search candidates by name, email, company, role, or resume content.

        Args:
            query: Search query string
            limit: Maximum number of results

        Returns:
            Dictionary with matching candidates
        """
        try:
            queryset = Candidate.objects.all()

            if hasattr(mcp, 'tenant_id') and mcp.tenant_id:
                queryset = queryset.filter(tenant_id=mcp.tenant_id)

            candidates = queryset.filter(
                Q(first_name__icontains=query) |
                Q(last_name__icontains=query) |
                Q(email__icontains=query) |
                Q(current_company__icontains=query) |
                Q(current_role__icontains=query) |
                Q(resume_text__icontains=query)
            )[:limit]

            return {
                'candidates': [
                    {
                        'id': str(c.id),
                        'email': c.email,
                        'full_name': c.full_name,
                        'current_company': c.current_company,
                        'current_role': c.current_role,
                        'location': c.location,
                    }
                    for c in candidates
                ],
                'count': len(candidates),
                'query': query
            }
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def add_candidate_note(candidate_id: str, note: str) -> dict:
        """
        Add a note to a candidate's profile.

        Args:
            candidate_id: The UUID of the candidate
            note: Note to add

        Returns:
            Dictionary with result
        """
        try:
            candidate = Candidate.objects.get(id=candidate_id)

            # Append to existing notes
            if candidate.notes:
                candidate.notes = f"{candidate.notes}\n\n---\n\n{note}"
            else:
                candidate.notes = note

            candidate.save()

            return {
                'success': True,
                'candidate_id': str(candidate.id),
                'full_name': candidate.full_name,
                'message': f"Added note to candidate: {candidate.full_name}"
            }
        except Candidate.DoesNotExist:
            return {'error': 'Candidate not found'}
        except Exception as e:
            return {'error': str(e)}

    @mcp.tool()
    def add_candidate_tag(candidate_id: str, tag: str) -> dict:
        """
        Add a tag to a candidate.

        Args:
            candidate_id: The UUID of the candidate
            tag: Tag to add

        Returns:
            Dictionary with result
        """
        try:
            candidate = Candidate.objects.get(id=candidate_id)

            if tag not in candidate.tags:
                candidate.tags.append(tag)
                candidate.save()

            return {
                'success': True,
                'candidate_id': str(candidate.id),
                'full_name': candidate.full_name,
                'tags': candidate.tags,
                'message': f"Added tag '{tag}' to candidate: {candidate.full_name}"
            }
        except Candidate.DoesNotExist:
            return {'error': 'Candidate not found'}
        except Exception as e:
            return {'error': str(e)}

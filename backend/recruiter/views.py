"""
API Views for RecruiterAI
All data modifications go through the Chat/Conversation endpoint.
Other endpoints are read-only.
"""

import uuid
from django.utils import timezone
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Tenant, User, Job, Candidate, Interview,
    InterviewEvaluation, InterviewTranscript,
    Conversation, ConversationTurn, Action, JobStage, InterviewStatus
)
from .serializers import (
    TenantSerializer, UserSerializer,
    JobListSerializer, JobDetailSerializer,
    CandidateListSerializer, CandidateDetailSerializer,
    InterviewListSerializer, InterviewDetailSerializer,
    InterviewEvaluationSerializer, InterviewTranscriptSerializer,
    ConversationListSerializer, ConversationDetailSerializer, ConversationTurnSerializer,
    ActionSerializer
)

# Import agent service
from claude_agent_service.service import create_agent_service


# ============== Read-Only Job Views ==============

class JobViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only ViewSet for jobs. All modifications go through Chat."""
    queryset = Job.objects.all()
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == 'list':
            return JobListSerializer
        return JobDetailSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated and hasattr(self.request.user, 'tenant'):
            queryset = Job.objects.filter(tenant=self.request.user.tenant)
        else:
            queryset = Job.objects.all()

        # Filter by stage
        stage = self.request.query_params.get('stage')
        if stage:
            queryset = queryset.filter(stage=stage)

        # Filter by department
        department = self.request.query_params.get('department')
        if department:
            queryset = queryset.filter(department__icontains=department)

        return queryset.select_related('created_by')

    @action(detail=True, methods=['get'])
    def candidates(self, request, pk=None):
        """Get candidates for a job"""
        job = self.get_object()
        interviews = job.interviews.select_related('candidate')
        candidates = [interview.candidate for interview in interviews]
        serializer = CandidateListSerializer(candidates, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def interviews(self, request, pk=None):
        """Get interviews for a job"""
        job = self.get_object()
        interviews = job.interviews.select_related('candidate', 'proctor')
        serializer = InterviewListSerializer(interviews, many=True)
        return Response(serializer.data)


# ============== Read-Only Candidate Views ==============

class CandidateViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only ViewSet for candidates. All modifications go through Chat."""
    queryset = Candidate.objects.all()
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == 'list':
            return CandidateListSerializer
        return CandidateDetailSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated and hasattr(self.request.user, 'tenant'):
            queryset = Candidate.objects.filter(tenant=self.request.user.tenant)
        else:
            queryset = Candidate.objects.all()

        # Filter by source
        source = self.request.query_params.get('source')
        if source:
            queryset = queryset.filter(source=source)

        # Search by name or email
        search = self.request.query_params.get('search')
        if search:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(email__icontains=search)
            )

        return queryset

    @action(detail=True, methods=['get'])
    def interviews(self, request, pk=None):
        """Get interviews for a candidate"""
        candidate = self.get_object()
        interviews = candidate.interviews.select_related('job', 'proctor')
        serializer = InterviewListSerializer(interviews, many=True)
        return Response(serializer.data)


# ============== Read-Only Interview Views ==============

class InterviewViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only ViewSet for interviews. All modifications go through Chat."""
    queryset = Interview.objects.all()
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == 'list':
            return InterviewListSerializer
        return InterviewDetailSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated and hasattr(self.request.user, 'tenant'):
            queryset = Interview.objects.filter(tenant=self.request.user.tenant)
        else:
            queryset = Interview.objects.all()

        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        # Filter by job
        job_id = self.request.query_params.get('job')
        if job_id:
            queryset = queryset.filter(job_id=job_id)

        # Filter by candidate
        candidate_id = self.request.query_params.get('candidate')
        if candidate_id:
            queryset = queryset.filter(candidate_id=candidate_id)

        return queryset.select_related('job', 'candidate', 'proctor')

    @action(detail=True, methods=['get'])
    def transcript(self, request, pk=None):
        """Get interview transcript"""
        interview = self.get_object()
        transcripts = interview.transcript_turns.all()
        serializer = InterviewTranscriptSerializer(transcripts, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def evaluation(self, request, pk=None):
        """Get interview evaluation"""
        interview = self.get_object()
        try:
            evaluation = interview.evaluation
            return Response(InterviewEvaluationSerializer(evaluation).data)
        except InterviewEvaluation.DoesNotExist:
            return Response({'detail': 'No evaluation found'}, status=status.HTTP_404_NOT_FOUND)


# ============== Read-Only Conversation Views ==============

class ConversationViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only ViewSet for conversations"""
    queryset = Conversation.objects.all()
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == 'list':
            return ConversationListSerializer
        return ConversationDetailSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated and hasattr(self.request.user, 'tenant'):
            return Conversation.objects.filter(
                tenant=self.request.user.tenant,
                user=self.request.user
            ).prefetch_related('turns')
        return Conversation.objects.all().prefetch_related('turns')


# ============== Read-Only Action Views ==============

class ActionViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for viewing actions (audit log)"""
    queryset = Action.objects.all()
    serializer_class = ActionSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        if self.request.user.is_authenticated and hasattr(self.request.user, 'tenant'):
            queryset = Action.objects.filter(tenant=self.request.user.tenant)
        else:
            queryset = Action.objects.all()

        # Filter by action type
        action_type = self.request.query_params.get('action_type')
        if action_type:
            queryset = queryset.filter(action_type=action_type)

        # Filter by entity
        entity_type = self.request.query_params.get('entity_type')
        entity_id = self.request.query_params.get('entity_id')
        if entity_type:
            queryset = queryset.filter(entity_type=entity_type)
        if entity_id:
            queryset = queryset.filter(entity_id=entity_id)

        return queryset.select_related('user')


# ============== Public Views (Read-only) ==============

class PublicJobView(APIView):
    """Public view for job postings (no auth required)"""
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        try:
            job = Job.objects.get(
                public_vacancy_slug=slug,
                stage=JobStage.ACTIVE,
                is_public_link_active=True
            )
            return Response({
                'id': str(job.id),
                'title': job.title,
                'department': job.department,
                'location': job.location,
                'employment_type': job.employment_type,
                'experience_level': job.experience_level,
                'overview': job.overview,
                'responsibilities': job.responsibilities,
                'required_qualifications': job.required_qualifications,
                'preferred_qualifications': job.preferred_qualifications,
                'benefits': job.benefits,
                'about_company': job.about_company,
                'company_name': job.tenant.name,
            })
        except Job.DoesNotExist:
            return Response(
                {'detail': 'Job not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class PublicInterviewView(APIView):
    """Public view for interview access (candidates use this to start interviews)"""
    permission_classes = [permissions.AllowAny]

    def get(self, request, link):
        """Get interview details by link"""
        try:
            interview = Interview.objects.select_related('job', 'candidate').get(
                interview_link=link
            )
            return Response({
                'id': str(interview.id),
                'job_title': interview.job.title,
                'candidate_name': interview.candidate.full_name,
                'status': interview.status,
                'mode': interview.mode,
                'scheduled_at': interview.scheduled_at,
                'interview_duration_minutes': interview.job.interview_duration_minutes,
            })
        except Interview.DoesNotExist:
            return Response(
                {'detail': 'Interview not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    def post(self, request, link):
        """Start interview - special case for candidates to begin their interview"""
        try:
            interview = Interview.objects.get(interview_link=link)

            # Validate access code if required
            access_code = request.data.get('access_code')
            if interview.access_code and access_code != interview.access_code:
                return Response(
                    {'detail': 'Invalid access code'},
                    status=status.HTTP_403_FORBIDDEN
                )

            # Check if interview can be started
            if interview.status not in [InterviewStatus.PENDING, InterviewStatus.SCHEDULED]:
                return Response(
                    {'detail': f'Interview cannot be started. Current status: {interview.status}'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Start the interview
            interview.status = InterviewStatus.IN_PROGRESS
            interview.started_at = timezone.now()
            interview.save()

            return Response({
                'id': str(interview.id),
                'status': interview.status,
                'started_at': interview.started_at,
                'job_title': interview.job.title,
            })
        except Interview.DoesNotExist:
            return Response(
                {'detail': 'Interview not found'},
                status=status.HTTP_404_NOT_FOUND
            )


# ============== Chat/Conversation Endpoint ==============
# This is the MAIN endpoint for all data modifications

class ChatView(APIView):
    """
    Main conversational endpoint for RecruiterAI.
    All data modifications (create, update, delete) go through this endpoint.
    The AI agent interprets user requests and performs the necessary DB operations.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        """Process a chat message and perform requested actions"""
        message = request.data.get('message')
        conversation_id = request.data.get('conversation_id')
        context_type = request.data.get('context_type', 'general')
        context_id = request.data.get('context_id')

        if not message:
            return Response(
                {'detail': 'Message is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get tenant for operations
        if request.user.is_authenticated and hasattr(request.user, 'tenant'):
            tenant = request.user.tenant
            user = request.user
        else:
            tenant = Tenant.objects.first()
            user = None

        # Get or create conversation
        if conversation_id:
            try:
                conversation = Conversation.objects.get(id=conversation_id)
            except Conversation.DoesNotExist:
                return Response(
                    {'detail': 'Conversation not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        else:
            conversation = Conversation.objects.create(
                tenant=tenant,
                user=user,
                context_type=context_type,
                context_id=uuid.UUID(context_id) if context_id else None,
                title=message[:50] + '...' if len(message) > 50 else message
            )

        # Get conversation history for context
        conversation_history = []
        for turn in conversation.turns.order_by('timestamp')[:20]:
            conversation_history.append({
                'role': 'user' if turn.sender == 'user' else 'assistant',
                'content': turn.content
            })

        # Create user turn
        task_id = uuid.uuid4()
        user_turn = ConversationTurn.objects.create(
            conversation=conversation,
            sender='user',
            content=message,
            task_id=task_id
        )

        # Process through agent service with tools
        agent = create_agent_service(
            tenant_id=str(tenant.id) if tenant else None,
            user_id=str(user.id) if user else None
        )

        # Process the message with tools
        result = self._process_with_tools(
            agent, message, context_type, context_id,
            conversation_history, tenant, user
        )

        # Create assistant turn
        assistant_turn = ConversationTurn.objects.create(
            conversation=conversation,
            sender='assistant',
            content=result['response'],
            task_id=task_id,
            thinking=result.get('thinking', ''),
            tool_calls=result.get('tool_calls', []),
            agents_used=result.get('agents_used', [])
        )

        return Response({
            'conversation_id': str(conversation.id),
            'task_id': str(task_id),
            'user_message': ConversationTurnSerializer(user_turn).data,
            'assistant_message': ConversationTurnSerializer(assistant_turn).data,
            'actions_performed': result.get('actions_performed', []),
        })

    def _process_with_tools(self, agent, message, context_type, context_id,
                           conversation_history, tenant, user):
        """Process message and execute any required DB operations"""

        # Define available tools/actions
        tools_info = """
You have access to the following tools to help users:

1. CREATE_JOB - Create a new job posting
   Required: title
   Optional: department, location, overview, responsibilities, required_qualifications,
             preferred_qualifications, benefits, about_company, employment_type,
             experience_level, interview_mode, interview_duration_minutes

2. UPDATE_JOB - Update an existing job
   Required: job_id
   Optional: Any job field to update

3. DELETE_JOB - Delete a job posting
   Required: job_id

4. PUBLISH_JOB - Publish a draft job (make it active)
   Required: job_id

5. CLOSE_JOB - Close an active job
   Required: job_id

6. CREATE_CANDIDATE - Add a new candidate
   Required: email, first_name, last_name
   Optional: phone, linkedin_url, current_company, current_role, years_of_experience,
             location, resume_text, source, tags, notes

7. UPDATE_CANDIDATE - Update candidate information
   Required: candidate_id
   Optional: Any candidate field to update

8. DELETE_CANDIDATE - Remove a candidate
   Required: candidate_id

9. SCHEDULE_INTERVIEW - Schedule an interview
   Required: job_id, candidate_id
   Optional: mode (SELF_SERVICE/PROCTORED/BOTH), scheduled_at, proctor_id

10. START_INTERVIEW - Start a scheduled interview
    Required: interview_id

11. COMPLETE_INTERVIEW - Mark interview as completed
    Required: interview_id

12. CANCEL_INTERVIEW - Cancel an interview
    Required: interview_id

When the user asks to perform any of these actions, respond with a JSON block like:
```json
{"action": "ACTION_NAME", "params": {...}}
```

After performing actions, provide a natural language response summarizing what was done.
"""

        # Get AI response
        agent_response = agent.process_message(
            message=message,
            context_type=context_type,
            context_id=context_id,
            conversation_history=conversation_history
        )

        response_content = agent_response.content
        actions_performed = []
        tool_calls = []

        # Parse and execute any tool calls from the response
        import re
        import json

        # Look for JSON action blocks in the response
        json_pattern = r'```json\s*(\{[^`]+\})\s*```'
        matches = re.findall(json_pattern, response_content, re.DOTALL)

        for match in matches:
            try:
                action_data = json.loads(match)
                action_name = action_data.get('action')
                params = action_data.get('params', {})

                # Execute the action
                result = self._execute_action(action_name, params, tenant, user)
                actions_performed.append({
                    'action': action_name,
                    'params': params,
                    'result': result
                })
                tool_calls.append({
                    'tool': action_name,
                    'input': params,
                    'output': result
                })
            except (json.JSONDecodeError, Exception) as e:
                actions_performed.append({
                    'action': 'error',
                    'error': str(e)
                })

        # Clean up the response by removing JSON blocks
        clean_response = re.sub(json_pattern, '', response_content).strip()

        # If actions were performed, append a summary
        if actions_performed:
            action_summary = "\n\n**Actions performed:**\n"
            for ap in actions_performed:
                if 'error' in ap:
                    action_summary += f"- Error: {ap['error']}\n"
                else:
                    action_summary += f"- {ap['action']}: {ap['result'].get('status', 'completed')}\n"
            clean_response += action_summary

        return {
            'response': clean_response or response_content,
            'thinking': agent_response.thinking,
            'tool_calls': tool_calls,
            'agents_used': agent_response.agents_used,
            'actions_performed': actions_performed
        }

    def _execute_action(self, action_name, params, tenant, user):
        """Execute a database action"""

        if action_name == 'CREATE_JOB':
            job = Job.objects.create(
                tenant=tenant,
                created_by=user,
                title=params.get('title', 'Untitled Job'),
                department=params.get('department', ''),
                location=params.get('location', ''),
                overview=params.get('overview', ''),
                responsibilities=params.get('responsibilities', ''),
                required_qualifications=params.get('required_qualifications', ''),
                preferred_qualifications=params.get('preferred_qualifications', ''),
                benefits=params.get('benefits', ''),
                about_company=params.get('about_company', ''),
                employment_type=params.get('employment_type', 'full_time'),
                experience_level=params.get('experience_level', ''),
                interview_mode=params.get('interview_mode', 'BOTH'),
                interview_duration_minutes=params.get('interview_duration_minutes', 45),
            )
            return {'status': 'created', 'job_id': str(job.id), 'title': job.title}

        elif action_name == 'UPDATE_JOB':
            job_id = params.pop('job_id', None)
            if not job_id:
                return {'status': 'error', 'message': 'job_id is required'}
            try:
                job = Job.objects.get(id=job_id)
                for key, value in params.items():
                    if hasattr(job, key):
                        setattr(job, key, value)
                job.save()
                return {'status': 'updated', 'job_id': str(job.id)}
            except Job.DoesNotExist:
                return {'status': 'error', 'message': 'Job not found'}

        elif action_name == 'DELETE_JOB':
            job_id = params.get('job_id')
            try:
                job = Job.objects.get(id=job_id)
                job.delete()
                return {'status': 'deleted', 'job_id': job_id}
            except Job.DoesNotExist:
                return {'status': 'error', 'message': 'Job not found'}

        elif action_name == 'PUBLISH_JOB':
            job_id = params.get('job_id')
            try:
                job = Job.objects.get(id=job_id)
                job.stage = JobStage.ACTIVE
                job.published_at = timezone.now()
                job.save()
                return {'status': 'published', 'job_id': str(job.id)}
            except Job.DoesNotExist:
                return {'status': 'error', 'message': 'Job not found'}

        elif action_name == 'CLOSE_JOB':
            job_id = params.get('job_id')
            try:
                job = Job.objects.get(id=job_id)
                job.stage = JobStage.CLOSED
                job.closed_at = timezone.now()
                job.save()
                return {'status': 'closed', 'job_id': str(job.id)}
            except Job.DoesNotExist:
                return {'status': 'error', 'message': 'Job not found'}

        elif action_name == 'CREATE_CANDIDATE':
            candidate = Candidate.objects.create(
                tenant=tenant,
                email=params.get('email'),
                first_name=params.get('first_name'),
                last_name=params.get('last_name'),
                phone=params.get('phone', ''),
                linkedin_url=params.get('linkedin_url'),
                current_company=params.get('current_company', ''),
                current_role=params.get('current_role', ''),
                years_of_experience=params.get('years_of_experience'),
                location=params.get('location', ''),
                resume_text=params.get('resume_text', ''),
                source=params.get('source', 'direct'),
                tags=params.get('tags', []),
                notes=params.get('notes', ''),
            )
            return {'status': 'created', 'candidate_id': str(candidate.id), 'name': candidate.full_name}

        elif action_name == 'UPDATE_CANDIDATE':
            candidate_id = params.pop('candidate_id', None)
            if not candidate_id:
                return {'status': 'error', 'message': 'candidate_id is required'}
            try:
                candidate = Candidate.objects.get(id=candidate_id)
                for key, value in params.items():
                    if hasattr(candidate, key):
                        setattr(candidate, key, value)
                candidate.save()
                return {'status': 'updated', 'candidate_id': str(candidate.id)}
            except Candidate.DoesNotExist:
                return {'status': 'error', 'message': 'Candidate not found'}

        elif action_name == 'DELETE_CANDIDATE':
            candidate_id = params.get('candidate_id')
            try:
                candidate = Candidate.objects.get(id=candidate_id)
                candidate.delete()
                return {'status': 'deleted', 'candidate_id': candidate_id}
            except Candidate.DoesNotExist:
                return {'status': 'error', 'message': 'Candidate not found'}

        elif action_name == 'SCHEDULE_INTERVIEW':
            job_id = params.get('job_id')
            candidate_id = params.get('candidate_id')
            try:
                job = Job.objects.get(id=job_id)
                candidate = Candidate.objects.get(id=candidate_id)
                interview = Interview.objects.create(
                    tenant=tenant,
                    job=job,
                    candidate=candidate,
                    mode=params.get('mode', 'BOTH'),
                    scheduled_at=params.get('scheduled_at'),
                    proctor_id=params.get('proctor_id'),
                )
                return {
                    'status': 'scheduled',
                    'interview_id': str(interview.id),
                    'interview_link': interview.interview_link
                }
            except (Job.DoesNotExist, Candidate.DoesNotExist) as e:
                return {'status': 'error', 'message': str(e)}

        elif action_name == 'START_INTERVIEW':
            interview_id = params.get('interview_id')
            try:
                interview = Interview.objects.get(id=interview_id)
                interview.status = InterviewStatus.IN_PROGRESS
                interview.started_at = timezone.now()
                interview.save()
                return {'status': 'started', 'interview_id': str(interview.id)}
            except Interview.DoesNotExist:
                return {'status': 'error', 'message': 'Interview not found'}

        elif action_name == 'COMPLETE_INTERVIEW':
            interview_id = params.get('interview_id')
            try:
                interview = Interview.objects.get(id=interview_id)
                interview.status = InterviewStatus.COMPLETED
                interview.completed_at = timezone.now()
                if interview.started_at:
                    duration = (interview.completed_at - interview.started_at).total_seconds() / 60
                    interview.duration_minutes = int(duration)
                interview.save()
                return {'status': 'completed', 'interview_id': str(interview.id)}
            except Interview.DoesNotExist:
                return {'status': 'error', 'message': 'Interview not found'}

        elif action_name == 'CANCEL_INTERVIEW':
            interview_id = params.get('interview_id')
            try:
                interview = Interview.objects.get(id=interview_id)
                interview.status = InterviewStatus.CANCELLED
                interview.save()
                return {'status': 'cancelled', 'interview_id': str(interview.id)}
            except Interview.DoesNotExist:
                return {'status': 'error', 'message': 'Interview not found'}

        else:
            return {'status': 'error', 'message': f'Unknown action: {action_name}'}


# ============== Health Check ==============

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    """Health check endpoint"""
    return Response({
        'status': 'healthy',
        'service': 'recruiterai-backend',
        'timestamp': timezone.now().isoformat()
    })

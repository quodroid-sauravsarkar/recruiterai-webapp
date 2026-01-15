"""
REST Framework Serializers for RecruiterAI
"""

from rest_framework import serializers
from .models import (
    Tenant, User, Job, Candidate, Interview,
    InterviewEvaluation, InterviewTranscript,
    Conversation, ConversationTurn, Action
)


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = ['id', 'name', 'subdomain', 'is_active', 'settings', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'avatar_url',
            'role', 'tenant', 'is_active', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
        extra_kwargs = {'password': {'write_only': True}}


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['id', 'email', 'password', 'first_name', 'last_name', 'tenant', 'role']
        read_only_fields = ['id']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


# ============== Job Serializers ==============

class JobListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for job listings"""
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'title', 'department', 'location', 'stage',
            'employment_type', 'experience_level', 'created_at',
            'created_by', 'created_by_name', 'is_public_link_active'
        ]
        read_only_fields = ['id', 'created_at']

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}".strip() or obj.created_by.email
        return None


class JobDetailSerializer(serializers.ModelSerializer):
    """Full serializer for job details"""
    created_by = UserSerializer(read_only=True)
    interviews_count = serializers.SerializerMethodField()
    candidates_count = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'tenant', 'created_by', 'title', 'department', 'location',
            'employment_type', 'experience_level', 'salary_min', 'salary_max',
            'overview', 'responsibilities', 'required_qualifications',
            'preferred_qualifications', 'benefits', 'about_company',
            'stage', 'interview_mode', 'is_public_link_active', 'public_vacancy_slug',
            'interview_duration_minutes', 'interview_questions_count', 'interview_config',
            'created_at', 'updated_at', 'published_at', 'closed_at',
            'interviews_count', 'candidates_count'
        ]
        read_only_fields = ['id', 'tenant', 'created_at', 'updated_at', 'public_vacancy_slug']

    def get_interviews_count(self, obj):
        return obj.interviews.count()

    def get_candidates_count(self, obj):
        return obj.interviews.values('candidate').distinct().count()


class JobCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating jobs"""

    class Meta:
        model = Job
        fields = [
            'title', 'department', 'location', 'employment_type', 'experience_level',
            'salary_min', 'salary_max', 'overview', 'responsibilities',
            'required_qualifications', 'preferred_qualifications', 'benefits', 'about_company',
            'interview_mode', 'interview_duration_minutes', 'interview_questions_count',
            'interview_config'
        ]


# ============== Candidate Serializers ==============

class CandidateListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for candidate listings"""
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = Candidate
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'current_company', 'current_role', 'location', 'source', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class CandidateDetailSerializer(serializers.ModelSerializer):
    """Full serializer for candidate details"""
    full_name = serializers.ReadOnlyField()
    interviews_count = serializers.SerializerMethodField()
    referrer = UserSerializer(read_only=True)

    class Meta:
        model = Candidate
        fields = [
            'id', 'tenant', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'linkedin_url', 'current_company', 'current_role',
            'years_of_experience', 'location', 'resume_url', 'resume_text',
            'source', 'referrer', 'tags', 'notes', 'created_at', 'updated_at',
            'interviews_count'
        ]
        read_only_fields = ['id', 'tenant', 'created_at', 'updated_at']

    def get_interviews_count(self, obj):
        return obj.interviews.count()


class CandidateCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating candidates"""

    class Meta:
        model = Candidate
        fields = [
            'email', 'first_name', 'last_name', 'phone', 'linkedin_url',
            'current_company', 'current_role', 'years_of_experience', 'location',
            'resume_url', 'resume_text', 'source', 'referrer', 'tags', 'notes'
        ]


# ============== Interview Serializers ==============

class InterviewEvaluationSerializer(serializers.ModelSerializer):
    class Meta:
        model = InterviewEvaluation
        fields = [
            'id', 'overall_score', 'technical_skills_score', 'communication_score',
            'problem_solving_score', 'culture_fit_score', 'strengths',
            'areas_for_improvement', 'recommendation', 'summary', 'detailed_feedback',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class InterviewTranscriptSerializer(serializers.ModelSerializer):
    class Meta:
        model = InterviewTranscript
        fields = ['id', 'turn_number', 'speaker', 'content', 'thinking', 'timestamp']
        read_only_fields = ['id', 'timestamp']


class InterviewListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for interview listings"""
    candidate_name = serializers.SerializerMethodField()
    job_title = serializers.SerializerMethodField()

    class Meta:
        model = Interview
        fields = [
            'id', 'candidate', 'candidate_name', 'job', 'job_title',
            'status', 'mode', 'scheduled_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def get_candidate_name(self, obj):
        return obj.candidate.full_name

    def get_job_title(self, obj):
        return obj.job.title


class InterviewDetailSerializer(serializers.ModelSerializer):
    """Full serializer for interview details"""
    candidate = CandidateListSerializer(read_only=True)
    job = JobListSerializer(read_only=True)
    evaluation = InterviewEvaluationSerializer(read_only=True)
    proctor = UserSerializer(read_only=True)

    class Meta:
        model = Interview
        fields = [
            'id', 'tenant', 'job', 'candidate', 'status', 'mode',
            'scheduled_at', 'started_at', 'completed_at', 'duration_minutes',
            'interview_link', 'access_code', 'proctor', 'evaluation',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'tenant', 'interview_link', 'created_at', 'updated_at']


class InterviewCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating interviews"""

    class Meta:
        model = Interview
        fields = ['job', 'candidate', 'mode', 'scheduled_at', 'proctor']


# ============== Conversation Serializers ==============

class ConversationTurnSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConversationTurn
        fields = [
            'id', 'sender', 'content', 'task_id', 'thinking',
            'tool_calls', 'agents_used', 'timestamp'
        ]
        read_only_fields = ['id', 'timestamp']


class ConversationListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for conversation listings"""
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            'id', 'title', 'context_type', 'context_id',
            'is_active', 'updated_at', 'last_message'
        ]
        read_only_fields = ['id', 'updated_at']

    def get_last_message(self, obj):
        last_turn = obj.turns.last()
        if last_turn:
            return {
                'sender': last_turn.sender,
                'content': last_turn.content[:100] + '...' if len(last_turn.content) > 100 else last_turn.content,
                'timestamp': last_turn.timestamp
            }
        return None


class ConversationDetailSerializer(serializers.ModelSerializer):
    """Full serializer for conversation details"""
    turns = ConversationTurnSerializer(many=True, read_only=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = Conversation
        fields = [
            'id', 'tenant', 'user', 'context_type', 'context_id',
            'title', 'is_active', 'turns', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'tenant', 'user', 'created_at', 'updated_at']


# ============== Action Serializers ==============

class ActionSerializer(serializers.ModelSerializer):
    user_email = serializers.SerializerMethodField()

    class Meta:
        model = Action
        fields = [
            'id', 'user', 'user_email', 'action_type', 'action_name', 'task_id',
            'input_params', 'result', 'status', 'error_message',
            'entity_type', 'entity_id', 'created_at', 'completed_at'
        ]
        read_only_fields = ['id', 'created_at']

    def get_user_email(self, obj):
        return obj.user.email if obj.user else None

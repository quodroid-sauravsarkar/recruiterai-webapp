"""
RecruiterAI Database Models
Multi-tenant recruitment platform models
"""

import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager


class UserManager(BaseUserManager):
    """Custom user manager for email-based authentication"""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class Tenant(models.Model):
    """Organization/Company - top-level entity for multi-tenancy"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    subdomain = models.CharField(max_length=63, unique=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Settings
    settings = models.JSONField(default=dict, blank=True)

    class Meta:
        db_table = 'tenants'

    def __str__(self):
        return self.name


class User(AbstractUser):
    """Custom user model with email authentication"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    username = None  # Remove username field
    email = models.EmailField(unique=True)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, null=True, blank=True, related_name='users')

    # Profile fields
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    avatar_url = models.URLField(blank=True, null=True)
    role = models.CharField(max_length=50, default='recruiter')  # admin, recruiter, hiring_manager

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        db_table = 'users'

    def __str__(self):
        return self.email


# ============== Recruitment Domain Models ==============

class JobStage(models.TextChoices):
    DRAFT = 'DRAFT', 'Draft'
    ACTIVE = 'ACTIVE', 'Active'
    PAUSED = 'PAUSED', 'Paused'
    CLOSED = 'CLOSED', 'Closed'


class InterviewMode(models.TextChoices):
    PROCTORED = 'PROCTORED', 'Proctored'
    SELF_SERVICE = 'SELF_SERVICE', 'Self-Service'
    BOTH = 'BOTH', 'Both'


class InterviewStatus(models.TextChoices):
    PENDING = 'PENDING', 'Pending'
    SCHEDULED = 'SCHEDULED', 'Scheduled'
    IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
    COMPLETED = 'COMPLETED', 'Completed'
    CANCELLED = 'CANCELLED', 'Cancelled'
    NO_SHOW = 'NO_SHOW', 'No Show'


class Job(models.Model):
    """Job posting/requisition"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='jobs')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_jobs')

    # Basic Info
    title = models.CharField(max_length=255)
    department = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=255, blank=True)
    employment_type = models.CharField(max_length=50, default='full_time')  # full_time, part_time, contract
    experience_level = models.CharField(max_length=50, blank=True)  # entry, mid, senior, lead
    salary_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    salary_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    # Job Description Sections
    overview = models.TextField(blank=True)
    responsibilities = models.TextField(blank=True)
    required_qualifications = models.TextField(blank=True)
    preferred_qualifications = models.TextField(blank=True)
    benefits = models.TextField(blank=True)
    about_company = models.TextField(blank=True)

    # Status & Settings
    stage = models.CharField(max_length=20, choices=JobStage.choices, default=JobStage.DRAFT)
    interview_mode = models.CharField(max_length=20, choices=InterviewMode.choices, default=InterviewMode.BOTH)
    is_public_link_active = models.BooleanField(default=True)
    public_vacancy_slug = models.CharField(max_length=255, unique=True, blank=True)

    # AI Interview Settings
    interview_duration_minutes = models.IntegerField(default=45)
    interview_questions_count = models.IntegerField(default=10)
    interview_config = models.JSONField(default=dict, blank=True)  # Custom AI config

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)
    closed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'jobs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['tenant', 'stage']),
            models.Index(fields=['public_vacancy_slug']),
        ]

    def __str__(self):
        return f"{self.title} ({self.stage})"

    def save(self, *args, **kwargs):
        if not self.public_vacancy_slug:
            self.public_vacancy_slug = f"{self.title.lower().replace(' ', '-')}-{str(self.id)[:8]}"
        super().save(*args, **kwargs)


class Candidate(models.Model):
    """Job applicant/candidate"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='candidates')

    # Contact Info
    email = models.EmailField()
    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30, blank=True)
    linkedin_url = models.URLField(blank=True, null=True)

    # Professional Info
    current_company = models.CharField(max_length=255, blank=True)
    current_role = models.CharField(max_length=255, blank=True)
    years_of_experience = models.IntegerField(null=True, blank=True)
    location = models.CharField(max_length=255, blank=True)

    # Resume & Documents
    resume_url = models.URLField(blank=True, null=True)
    resume_text = models.TextField(blank=True)  # Extracted text from resume

    # Source tracking
    source = models.CharField(max_length=50, default='direct')  # direct, linkedin, referral, etc.
    referrer = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='referred_candidates')

    # Tags and notes
    tags = models.JSONField(default=list, blank=True)
    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'candidates'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['tenant', 'email']),
        ]
        unique_together = [['tenant', 'email']]

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class Interview(models.Model):
    """Interview session between candidate and AI/recruiter"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='interviews')
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='interviews')
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name='interviews')

    # Interview details
    status = models.CharField(max_length=20, choices=InterviewStatus.choices, default=InterviewStatus.PENDING)
    mode = models.CharField(max_length=20, choices=InterviewMode.choices, default=InterviewMode.SELF_SERVICE)

    # Scheduling
    scheduled_at = models.DateTimeField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.IntegerField(null=True, blank=True)

    # Interview access
    interview_link = models.CharField(max_length=255, unique=True, blank=True)
    access_code = models.CharField(max_length=20, blank=True)

    # Proctor (for proctored interviews)
    proctor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='proctored_interviews')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'interviews'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['tenant', 'status']),
            models.Index(fields=['job', 'status']),
            models.Index(fields=['candidate']),
            models.Index(fields=['interview_link']),
        ]

    def __str__(self):
        return f"Interview: {self.candidate} for {self.job.title}"

    def save(self, *args, **kwargs):
        if not self.interview_link:
            self.interview_link = f"int-{str(self.id)[:8]}-{str(uuid.uuid4())[:8]}"
        super().save(*args, **kwargs)


class InterviewEvaluation(models.Model):
    """AI-generated evaluation of an interview"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    interview = models.OneToOneField(Interview, on_delete=models.CASCADE, related_name='evaluation')

    # Overall score (0-100)
    overall_score = models.IntegerField(null=True, blank=True)

    # Category scores (0-100)
    technical_skills_score = models.IntegerField(null=True, blank=True)
    communication_score = models.IntegerField(null=True, blank=True)
    problem_solving_score = models.IntegerField(null=True, blank=True)
    culture_fit_score = models.IntegerField(null=True, blank=True)

    # AI Analysis
    strengths = models.JSONField(default=list, blank=True)
    areas_for_improvement = models.JSONField(default=list, blank=True)
    recommendation = models.CharField(max_length=20, blank=True)  # STRONG_HIRE, HIRE, MAYBE, NO_HIRE
    summary = models.TextField(blank=True)
    detailed_feedback = models.TextField(blank=True)

    # Raw AI response
    raw_evaluation = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'interview_evaluations'

    def __str__(self):
        return f"Evaluation for {self.interview}"


class InterviewTranscript(models.Model):
    """Interview conversation transcript"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    interview = models.ForeignKey(Interview, on_delete=models.CASCADE, related_name='transcript_turns')

    # Turn details
    turn_number = models.IntegerField()
    speaker = models.CharField(max_length=20)  # ai, candidate
    content = models.TextField()

    # AI metadata (for AI turns)
    thinking = models.TextField(blank=True)

    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'interview_transcripts'
        ordering = ['interview', 'turn_number']
        indexes = [
            models.Index(fields=['interview', 'turn_number']),
        ]

    def __str__(self):
        return f"{self.speaker}: {self.content[:50]}..."


# ============== Conversation & Audit Models ==============

class Conversation(models.Model):
    """Chat conversation between recruiter and AI assistant"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='conversations')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='conversations', null=True, blank=True)

    # Context
    context_type = models.CharField(max_length=50, default='general')  # general, job, candidate
    context_id = models.UUIDField(null=True, blank=True)  # ID of related job/candidate

    title = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'conversations'
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['tenant', 'user']),
        ]

    def __str__(self):
        return f"Conversation: {self.title or self.id}"


class ConversationTurn(models.Model):
    """Individual turn in a conversation"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='turns')

    sender = models.CharField(max_length=20)  # user, assistant
    content = models.TextField()
    task_id = models.UUIDField(null=True, blank=True)  # For correlating with AI execution

    # AI metadata
    thinking = models.TextField(blank=True)
    tool_calls = models.JSONField(default=list, blank=True)
    agents_used = models.JSONField(default=list, blank=True)

    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'conversation_turns'
        ordering = ['conversation', 'timestamp']
        indexes = [
            models.Index(fields=['conversation', 'timestamp']),
            models.Index(fields=['task_id']),
        ]

    def __str__(self):
        return f"{self.sender}: {self.content[:50]}..."


class Action(models.Model):
    """Audit trail for all actions in the system"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='actions')
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='actions')

    # Action details
    action_type = models.CharField(max_length=50)  # message, command, api_call
    action_name = models.CharField(max_length=100)  # create_job, schedule_interview, etc.
    task_id = models.UUIDField(null=True, blank=True)

    # Input/Output
    input_params = models.JSONField(default=dict, blank=True)
    result = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, default='started')  # started, completed, error
    error_message = models.TextField(blank=True)

    # Context
    entity_type = models.CharField(max_length=50, blank=True)  # job, candidate, interview
    entity_id = models.UUIDField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'actions'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['tenant', 'action_type']),
            models.Index(fields=['task_id']),
            models.Index(fields=['entity_type', 'entity_id']),
        ]

    def __str__(self):
        return f"{self.action_name} ({self.status})"

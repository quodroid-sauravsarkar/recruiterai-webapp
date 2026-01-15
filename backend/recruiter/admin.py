"""
Django Admin Configuration for RecruiterAI
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    Tenant, User, Job, Candidate, Interview,
    InterviewEvaluation, InterviewTranscript,
    Conversation, ConversationTurn, Action
)


@admin.register(Tenant)
class TenantAdmin(admin.ModelAdmin):
    list_display = ['name', 'subdomain', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['name', 'subdomain']
    readonly_fields = ['id', 'created_at', 'updated_at']


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'first_name', 'last_name', 'tenant', 'role', 'is_active']
    list_filter = ['is_active', 'role', 'tenant']
    search_fields = ['email', 'first_name', 'last_name']
    ordering = ['email']
    readonly_fields = ['id', 'created_at', 'updated_at']

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('first_name', 'last_name', 'avatar_url')}),
        ('Organization', {'fields': ('tenant', 'role')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'password1', 'password2', 'tenant', 'role'),
        }),
    )


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ['title', 'tenant', 'department', 'stage', 'created_by', 'created_at']
    list_filter = ['stage', 'interview_mode', 'employment_type', 'tenant']
    search_fields = ['title', 'department', 'overview']
    readonly_fields = ['id', 'created_at', 'updated_at', 'public_vacancy_slug']
    date_hierarchy = 'created_at'


@admin.register(Candidate)
class CandidateAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'email', 'tenant', 'current_company', 'source', 'created_at']
    list_filter = ['source', 'tenant']
    search_fields = ['first_name', 'last_name', 'email', 'current_company']
    readonly_fields = ['id', 'created_at', 'updated_at']


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    list_display = ['candidate', 'job', 'status', 'mode', 'scheduled_at', 'created_at']
    list_filter = ['status', 'mode', 'tenant']
    search_fields = ['candidate__email', 'candidate__first_name', 'job__title']
    readonly_fields = ['id', 'interview_link', 'created_at', 'updated_at']
    date_hierarchy = 'created_at'


@admin.register(InterviewEvaluation)
class InterviewEvaluationAdmin(admin.ModelAdmin):
    list_display = ['interview', 'overall_score', 'recommendation', 'created_at']
    list_filter = ['recommendation']
    readonly_fields = ['id', 'created_at', 'updated_at']


@admin.register(InterviewTranscript)
class InterviewTranscriptAdmin(admin.ModelAdmin):
    list_display = ['interview', 'turn_number', 'speaker', 'timestamp']
    list_filter = ['speaker']
    readonly_fields = ['id', 'timestamp']


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ['title', 'user', 'tenant', 'context_type', 'is_active', 'updated_at']
    list_filter = ['context_type', 'is_active', 'tenant']
    search_fields = ['title', 'user__email']
    readonly_fields = ['id', 'created_at', 'updated_at']


@admin.register(ConversationTurn)
class ConversationTurnAdmin(admin.ModelAdmin):
    list_display = ['conversation', 'sender', 'timestamp']
    list_filter = ['sender']
    readonly_fields = ['id', 'timestamp']


@admin.register(Action)
class ActionAdmin(admin.ModelAdmin):
    list_display = ['action_name', 'action_type', 'user', 'status', 'created_at']
    list_filter = ['action_type', 'status', 'tenant']
    search_fields = ['action_name', 'user__email']
    readonly_fields = ['id', 'created_at', 'completed_at']
    date_hierarchy = 'created_at'

"""
URL Configuration for RecruiterAI API

All endpoints are read-only except:
- /chat/ - Main conversational endpoint for all data modifications
- /public/interviews/<link>/ POST - For candidates to start interviews
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    JobViewSet, CandidateViewSet, InterviewViewSet,
    ConversationViewSet, ActionViewSet,
    PublicJobView, PublicInterviewView, ChatView,
    health_check
)

router = DefaultRouter()
router.register(r'jobs', JobViewSet, basename='job')
router.register(r'candidates', CandidateViewSet, basename='candidate')
router.register(r'interviews', InterviewViewSet, basename='interview')
router.register(r'conversations', ConversationViewSet, basename='conversation')
router.register(r'actions', ActionViewSet, basename='action')

urlpatterns = [
    # Health check
    path('health/', health_check, name='health-check'),

    # Router URLs (read-only)
    path('', include(router.urls)),

    # Chat endpoint - MAIN endpoint for all data modifications
    path('chat/', ChatView.as_view(), name='chat'),

    # Public endpoints
    path('public/jobs/<str:slug>/', PublicJobView.as_view(), name='public-job'),
    path('public/interviews/<str:link>/', PublicInterviewView.as_view(), name='public-interview'),
]

"""
WebSocket URL routing for RecruiterAI
"""

from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # Interview WebSocket - for real-time AI interviews
    re_path(r'ws/interview/(?P<interview_id>[^/]+)/$', consumers.InterviewConsumer.as_asgi()),

    # Chat WebSocket - for recruiter AI assistant
    re_path(r'ws/chat/(?P<conversation_id>[^/]+)/$', consumers.ChatConsumer.as_asgi()),
]

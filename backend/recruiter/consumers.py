"""
WebSocket Consumers for RecruiterAI
Handles real-time communication for interviews and chat
"""

import json
import uuid
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone

from .models import (
    Interview, InterviewTranscript, InterviewStatus,
    Conversation, ConversationTurn, User
)


class InterviewConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for real-time AI interviews"""

    async def connect(self):
        self.interview_id = self.scope['url_route']['kwargs']['interview_id']
        self.room_group_name = f'interview_{self.interview_id}'

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        # Send connection confirmation
        await self.send(text_data=json.dumps({
            'type': 'connection_established',
            'interview_id': self.interview_id,
            'message': 'Connected to interview session'
        }))

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        """Handle incoming messages from the candidate"""
        data = json.loads(text_data)
        message_type = data.get('type')

        if message_type == 'candidate_message':
            await self.handle_candidate_message(data)
        elif message_type == 'start_interview':
            await self.handle_start_interview(data)
        elif message_type == 'end_interview':
            await self.handle_end_interview(data)

    async def handle_candidate_message(self, data):
        """Process candidate message and get AI response"""
        content = data.get('content', '')
        interview_id = self.interview_id

        # Save candidate turn to database
        turn_number = await self.save_transcript_turn(
            interview_id, 'candidate', content
        )

        # Broadcast candidate message to room
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'interview_message',
                'speaker': 'candidate',
                'content': content,
                'turn_number': turn_number,
                'timestamp': timezone.now().isoformat()
            }
        )

        # TODO: Send to AI agent service and get response
        # For now, send a placeholder response
        ai_response = "Thank you for your response. Let me process that and ask my next question."
        ai_thinking = "Processing candidate response and formulating follow-up question."

        # Save AI turn
        ai_turn_number = await self.save_transcript_turn(
            interview_id, 'ai', ai_response, ai_thinking
        )

        # Broadcast AI response
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'interview_message',
                'speaker': 'ai',
                'content': ai_response,
                'thinking': ai_thinking,
                'turn_number': ai_turn_number,
                'timestamp': timezone.now().isoformat()
            }
        )

    async def handle_start_interview(self, data):
        """Handle interview start"""
        await self.update_interview_status(self.interview_id, InterviewStatus.IN_PROGRESS)

        # Send opening message
        opening = "Hello! I'm your AI interviewer today. I'll be asking you questions about your experience and skills. Let's begin with: Can you tell me a bit about yourself and your background?"

        await self.save_transcript_turn(self.interview_id, 'ai', opening)

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'interview_message',
                'speaker': 'ai',
                'content': opening,
                'turn_number': 1,
                'timestamp': timezone.now().isoformat()
            }
        )

    async def handle_end_interview(self, data):
        """Handle interview end"""
        await self.update_interview_status(self.interview_id, InterviewStatus.COMPLETED)

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'interview_ended',
                'message': 'Interview completed successfully',
                'timestamp': timezone.now().isoformat()
            }
        )

    async def interview_message(self, event):
        """Send interview message to WebSocket"""
        await self.send(text_data=json.dumps(event))

    async def interview_ended(self, event):
        """Send interview ended notification"""
        await self.send(text_data=json.dumps(event))

    @database_sync_to_async
    def save_transcript_turn(self, interview_id, speaker, content, thinking=''):
        """Save a transcript turn to the database"""
        interview = Interview.objects.get(id=interview_id)
        last_turn = interview.transcript_turns.last()
        turn_number = (last_turn.turn_number + 1) if last_turn else 1

        InterviewTranscript.objects.create(
            interview=interview,
            turn_number=turn_number,
            speaker=speaker,
            content=content,
            thinking=thinking
        )
        return turn_number

    @database_sync_to_async
    def update_interview_status(self, interview_id, status):
        """Update interview status"""
        interview = Interview.objects.get(id=interview_id)
        interview.status = status
        if status == InterviewStatus.IN_PROGRESS:
            interview.started_at = timezone.now()
        elif status == InterviewStatus.COMPLETED:
            interview.completed_at = timezone.now()
            if interview.started_at:
                duration = (interview.completed_at - interview.started_at).total_seconds() / 60
                interview.duration_minutes = int(duration)
        interview.save()


class ChatConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for recruiter AI assistant chat"""

    async def connect(self):
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.room_group_name = f'chat_{self.conversation_id}'

        # Get user from scope (set by auth middleware)
        self.user = self.scope.get('user')

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        await self.send(text_data=json.dumps({
            'type': 'connection_established',
            'conversation_id': self.conversation_id,
            'message': 'Connected to chat session'
        }))

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        """Handle incoming chat messages"""
        data = json.loads(text_data)
        message_type = data.get('type')

        if message_type == 'user_message':
            await self.handle_user_message(data)

    async def handle_user_message(self, data):
        """Process user message and get AI response"""
        content = data.get('content', '')
        task_id = str(uuid.uuid4())

        # Save user turn
        await self.save_conversation_turn(
            self.conversation_id, 'user', content, task_id
        )

        # Broadcast user message
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'sender': 'user',
                'content': content,
                'task_id': task_id,
                'timestamp': timezone.now().isoformat()
            }
        )

        # Send typing indicator
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'typing_indicator',
                'is_typing': True
            }
        )

        # TODO: Send to AI agent service via gRPC
        # For now, send placeholder response
        ai_response = f"I understand you said: '{content[:100]}'. I'm the RecruiterAI assistant. How can I help you with your recruitment tasks today?"

        # Save assistant turn
        await self.save_conversation_turn(
            self.conversation_id, 'assistant', ai_response, task_id
        )

        # Send typing indicator off
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'typing_indicator',
                'is_typing': False
            }
        )

        # Broadcast AI response
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'sender': 'assistant',
                'content': ai_response,
                'task_id': task_id,
                'timestamp': timezone.now().isoformat()
            }
        )

    async def chat_message(self, event):
        """Send chat message to WebSocket"""
        await self.send(text_data=json.dumps(event))

    async def typing_indicator(self, event):
        """Send typing indicator to WebSocket"""
        await self.send(text_data=json.dumps(event))

    @database_sync_to_async
    def save_conversation_turn(self, conversation_id, sender, content, task_id):
        """Save a conversation turn to the database"""
        conversation = Conversation.objects.get(id=conversation_id)
        ConversationTurn.objects.create(
            conversation=conversation,
            sender=sender,
            content=content,
            task_id=task_id
        )
        # Update conversation timestamp
        conversation.save()

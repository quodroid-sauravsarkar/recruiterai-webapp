"""
Claude Agent Service Implementation
Processes messages using Claude AI with MCP tools
"""

import os
import uuid
from typing import Optional, Dict, Any, Generator
from dataclasses import dataclass

# Import Claude SDK when available
try:
    import anthropic
    CLAUDE_AVAILABLE = True
except ImportError:
    CLAUDE_AVAILABLE = False


@dataclass
class AgentResponse:
    """Response from the agent service"""
    task_id: str
    content: str
    thinking: str = ''
    tool_calls: list = None
    agents_used: list = None
    success: bool = True
    error: str = ''

    def __post_init__(self):
        if self.tool_calls is None:
            self.tool_calls = []
        if self.agents_used is None:
            self.agents_used = []


class AgentService:
    """Main agent service for processing AI requests"""

    def __init__(self, tenant_id: str = None, user_id: str = None):
        self.tenant_id = tenant_id
        self.user_id = user_id
        self.api_key = os.getenv('ANTHROPIC_API_KEY')
        self.client = None

        if CLAUDE_AVAILABLE and self.api_key:
            self.client = anthropic.Anthropic(api_key=self.api_key)

    def process_message(
        self,
        message: str,
        context_type: str = 'general',
        context_id: str = None,
        conversation_history: list = None
    ) -> AgentResponse:
        """
        Process a message and return AI response.

        Args:
            message: User message to process
            context_type: Type of context (general, job, candidate)
            context_id: ID of related entity
            conversation_history: Previous conversation turns

        Returns:
            AgentResponse with AI response
        """
        task_id = str(uuid.uuid4())

        if not self.client:
            # Return placeholder response if Claude not available
            return AgentResponse(
                task_id=task_id,
                content=self._get_placeholder_response(message, context_type),
                thinking="AI service not configured. Using placeholder response.",
                success=True
            )

        try:
            # Build system prompt based on context
            system_prompt = self._build_system_prompt(context_type, context_id)

            # Build messages
            messages = []
            if conversation_history:
                messages.extend(conversation_history)
            messages.append({"role": "user", "content": message})

            # Call Claude API
            response = self.client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=4096,
                system=system_prompt,
                messages=messages
            )

            # Extract content
            content = ""
            for block in response.content:
                if hasattr(block, 'text'):
                    content += block.text

            return AgentResponse(
                task_id=task_id,
                content=content,
                success=True
            )

        except Exception as e:
            return AgentResponse(
                task_id=task_id,
                content="",
                success=False,
                error=str(e)
            )

    def stream_message(
        self,
        message: str,
        context_type: str = 'general',
        context_id: str = None,
        conversation_history: list = None
    ) -> Generator[Dict[str, Any], None, None]:
        """
        Stream AI response for real-time updates.

        Yields dictionaries with event_type and content.
        """
        task_id = str(uuid.uuid4())

        if not self.client:
            yield {
                'event_type': 'content',
                'content': self._get_placeholder_response(message, context_type)
            }
            yield {'event_type': 'complete', 'task_id': task_id}
            return

        try:
            system_prompt = self._build_system_prompt(context_type, context_id)

            messages = []
            if conversation_history:
                messages.extend(conversation_history)
            messages.append({"role": "user", "content": message})

            # Stream response
            with self.client.messages.stream(
                model="claude-sonnet-4-20250514",
                max_tokens=4096,
                system=system_prompt,
                messages=messages
            ) as stream:
                for text in stream.text_stream:
                    yield {'event_type': 'content', 'content': text}

            yield {'event_type': 'complete', 'task_id': task_id}

        except Exception as e:
            yield {'event_type': 'error', 'error': str(e)}

    def _build_system_prompt(self, context_type: str, context_id: str = None) -> str:
        """Build system prompt based on context"""
        base_prompt = """You are RecruiterAI, an intelligent recruitment assistant.
You help recruiters manage jobs, candidates, and interviews efficiently.

You can help with:
- Creating and managing job postings
- Finding and evaluating candidates
- Scheduling and conducting interviews
- Providing insights and recommendations

Be helpful, professional, and concise in your responses."""

        if context_type == 'job':
            base_prompt += f"\n\nYou are currently focused on a specific job posting (ID: {context_id}). Help the user with tasks related to this job."
        elif context_type == 'candidate':
            base_prompt += f"\n\nYou are currently focused on a specific candidate (ID: {context_id}). Help the user with tasks related to this candidate."

        return base_prompt

    def _get_placeholder_response(self, message: str, context_type: str) -> str:
        """Get a placeholder response when Claude is not available"""
        if 'job' in message.lower() or context_type == 'job':
            return "I understand you're asking about jobs. To enable full AI functionality, please configure your ANTHROPIC_API_KEY in the environment. For now, you can use the Jobs page to manage your job postings."

        if 'candidate' in message.lower() or context_type == 'candidate':
            return "I understand you're asking about candidates. To enable full AI functionality, please configure your ANTHROPIC_API_KEY in the environment. For now, you can use the Candidates page to manage your candidates."

        if 'interview' in message.lower():
            return "I understand you're asking about interviews. To enable full AI functionality, please configure your ANTHROPIC_API_KEY in the environment. For now, you can schedule and manage interviews through the Jobs or Candidates pages."

        return f"I received your message: '{message[:100]}...'. To enable full AI functionality, please configure your ANTHROPIC_API_KEY in the environment. I'm RecruiterAI, here to help with all your recruitment needs!"


# Convenience function
def create_agent_service(tenant_id: str = None, user_id: str = None) -> AgentService:
    """Create an agent service instance"""
    return AgentService(tenant_id=tenant_id, user_id=user_id)

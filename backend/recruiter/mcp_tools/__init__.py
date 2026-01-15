"""
MCP (Model Context Protocol) Tools for RecruiterAI
Database access tools that can be used by AI agents
"""

from .server import create_mcp_server
from .job_tools import register_job_tools
from .candidate_tools import register_candidate_tools
from .interview_tools import register_interview_tools

__all__ = [
    'create_mcp_server',
    'register_job_tools',
    'register_candidate_tools',
    'register_interview_tools',
]

"""
MCP Server Setup for RecruiterAI
"""

import os
import django

# Setup Django before importing models
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'recruiterai_backend.settings')
django.setup()

from fastmcp import FastMCP

from .job_tools import register_job_tools
from .candidate_tools import register_candidate_tools
from .interview_tools import register_interview_tools


def create_mcp_server(tenant_id: str = None) -> FastMCP:
    """Create and configure the MCP server with all tools"""

    mcp = FastMCP("RecruiterAI Database Tools")

    # Store tenant_id in context for tools to access
    mcp.tenant_id = tenant_id

    # Register all tool categories
    register_job_tools(mcp)
    register_candidate_tools(mcp)
    register_interview_tools(mcp)

    return mcp


if __name__ == "__main__":
    # Run as standalone MCP server
    mcp = create_mcp_server()
    mcp.run()

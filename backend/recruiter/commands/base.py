"""
Base Command Infrastructure for RecruiterAI
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, Optional, Type
from enum import Enum
import uuid
from django.utils import timezone


class CommandStatus(Enum):
    SUCCESS = 'success'
    ERROR = 'error'
    PENDING = 'pending'


@dataclass
class CommandResult:
    """Result of a command execution"""
    status: CommandStatus
    data: Dict[str, Any] = field(default_factory=dict)
    message: str = ''
    error: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            'status': self.status.value,
            'data': self.data,
            'message': self.message,
            'error': self.error
        }

    @classmethod
    def success(cls, data: Dict[str, Any] = None, message: str = '') -> 'CommandResult':
        return cls(
            status=CommandStatus.SUCCESS,
            data=data or {},
            message=message
        )

    @classmethod
    def error(cls, error: str, data: Dict[str, Any] = None) -> 'CommandResult':
        return cls(
            status=CommandStatus.ERROR,
            data=data or {},
            error=error
        )


class Command(ABC):
    """Base class for all commands"""

    # Command metadata
    name: str = ''
    description: str = ''
    required_params: list = []
    optional_params: list = []

    def __init__(self, tenant_id: uuid.UUID, user_id: uuid.UUID = None):
        self.tenant_id = tenant_id
        self.user_id = user_id
        self.execution_id = uuid.uuid4()
        self.started_at = None
        self.completed_at = None

    @abstractmethod
    def execute(self, params: Dict[str, Any]) -> CommandResult:
        """Execute the command with given parameters"""
        pass

    def validate_params(self, params: Dict[str, Any]) -> Optional[str]:
        """Validate required parameters are present"""
        for param in self.required_params:
            if param not in params or params[param] is None:
                return f"Missing required parameter: {param}"
        return None

    def run(self, params: Dict[str, Any]) -> CommandResult:
        """Run the command with validation and timing"""
        self.started_at = timezone.now()

        # Validate parameters
        validation_error = self.validate_params(params)
        if validation_error:
            return CommandResult.error(validation_error)

        try:
            result = self.execute(params)
        except Exception as e:
            result = CommandResult.error(str(e))

        self.completed_at = timezone.now()
        return result


class CommandRegistry:
    """Registry for all available commands"""

    def __init__(self):
        self._commands: Dict[str, Type[Command]] = {}

    def register(self, name: str, command_class: Type[Command]):
        """Register a command"""
        self._commands[name] = command_class
        command_class.name = name

    def get(self, name: str) -> Optional[Type[Command]]:
        """Get a command class by name"""
        return self._commands.get(name)

    def list_commands(self) -> Dict[str, Dict[str, Any]]:
        """List all registered commands with their metadata"""
        return {
            name: {
                'description': cmd.description,
                'required_params': cmd.required_params,
                'optional_params': cmd.optional_params,
            }
            for name, cmd in self._commands.items()
        }

    def execute(
        self,
        name: str,
        params: Dict[str, Any],
        tenant_id: uuid.UUID,
        user_id: uuid.UUID = None
    ) -> CommandResult:
        """Execute a command by name"""
        command_class = self.get(name)
        if not command_class:
            return CommandResult.error(f"Unknown command: {name}")

        command = command_class(tenant_id, user_id)
        return command.run(params)

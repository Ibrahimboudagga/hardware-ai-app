"""
Shared test fixtures for the AI service.
"""

import pytest
from httpx import AsyncClient, ASGITransport
from unittest.mock import AsyncMock, MagicMock


@pytest.fixture
def mock_openai_client():
    """Mock OpenAI client for unit tests."""
    client = MagicMock()
    client.chat = MagicMock()
    client.chat.completions = MagicMock()
    client.chat.completions.create = AsyncMock()
    return client


@pytest.fixture
def mock_redis_client():
    """Mock Redis client for unit tests."""
    client = AsyncMock()
    client.get = AsyncMock(return_value=None)
    client.set = AsyncMock(return_value=True)
    client.delete = AsyncMock(return_value=1)
    client.expire = AsyncMock(return_value=True)
    return client


@pytest.fixture
async def test_client():
    """
    Create an async test client for the FastAPI application.
    Import is deferred to allow mocking of dependencies.
    """
    from src import create_app

    app = create_app()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest.fixture
def sample_product():
    """Sample product data for testing."""
    return {
        "id": "prod-001",
        "sku": "HW-DRILL-001",
        "name": "Cordless Drill 20V",
        "category": "Power Tools",
        "price": 89.99,
        "aisle_location": "A3",
    }


@pytest.fixture
def sample_chat_context():
    """Sample chat context for testing AI assistant."""
    return {
        "user_id": "user-001",
        "language": "en",
        "store_id": "store-001",
        "conversation_history": [],
    }

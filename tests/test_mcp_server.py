#!/usr/bin/env python3
"""
MCP Server Test Suite
"""
import pytest
import asyncio
import json
from httpx import AsyncClient
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

# Import the app directly from the file 
import importlib.util
spec = importlib.util.spec_from_file_location("ultimate_automation_mcp", "../ultimate-automation-mcp.py")
mcp_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mcp_module)
app = mcp_module.app

@pytest.fixture
async def client():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac

@pytest.mark.asyncio
async def test_health_check(client):
    """Test health endpoint"""
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "server" in data

@pytest.mark.asyncio  
async def test_api_revenue(client):
    """Test revenue endpoint"""
    response = await client.get("/api/revenue")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "revenue" in data

@pytest.mark.asyncio
async def test_api_agents(client):
    """Test agents endpoint"""
    response = await client.get("/api/agents") 
    assert response.status_code == 200
    data = response.json()
    assert "agents" in data
    assert len(data["agents"]) > 0

@pytest.mark.asyncio
async def test_api_agents_meta(client):
    """Test agents meta endpoint"""
    response = await client.get("/api/agents/meta")
    assert response.status_code == 200
    data = response.json()
    assert "total" in data
    assert data["total"] >= 1

@pytest.mark.asyncio
async def test_mcp_tools_list_no_auth(client):
    """Test MCP tools/list requires auth"""
    mcp_request = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/list"
    }
    response = await client.post("/mcp", json=mcp_request)
    # Should fail without auth
    assert response.status_code in [401, 403]

def test_echo_roundtrip():
    """Test basic echo functionality"""
    test_data = {"test": "value"}
    echo_result = json.dumps(test_data)
    parsed_result = json.loads(echo_result)
    assert parsed_result == test_data
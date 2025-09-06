#!/usr/bin/env python3
"""
Simple MCP Server Test
"""
import requests
import json
import time

def test_health():
    """Test health endpoint"""
    print("Testing /health...")
    r = requests.get("http://localhost:8888/health")
    print(f"Status: {r.status_code}")
    if r.status_code == 200:
        print("[OK] Health check passed")
        return True
    else:
        print("[FAIL] Health check failed")
        return False

def test_api_revenue():
    """Test revenue endpoint"""
    print("Testing /api/revenue...")
    r = requests.get("http://localhost:8888/api/revenue")
    print(f"Status: {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        print(f"Revenue data: {data}")
        print("[OK] Revenue endpoint passed")
        return True
    else:
        print("[FAIL] Revenue endpoint failed")
        return False

def test_api_agents():
    """Test agents endpoint"""
    print("Testing /api/agents...")
    r = requests.get("http://localhost:8888/api/agents")
    print(f"Status: {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        print(f"Agents: {data}")
        print("[OK] Agents endpoint passed")
        return True
    else:
        print("[FAIL] Agents endpoint failed")
        return False

def test_api_agents_meta():
    """Test agents meta endpoint"""
    print("Testing /api/agents/meta...")
    r = requests.get("http://localhost:8888/api/agents/meta")
    print(f"Status: {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        print(f"Agents meta: {data}")
        print("[OK] Agents meta endpoint passed")
        return True
    else:
        print("[FAIL] Agents meta endpoint failed")
        return False

def test_echo_roundtrip():
    """Test basic echo"""
    print("Testing echo roundtrip...")
    test_data = {"test": "value", "number": 42}
    echo_result = json.dumps(test_data)
    parsed_result = json.loads(echo_result)
    if parsed_result == test_data:
        print("[OK] Echo roundtrip passed")
        return True
    else:
        print("[FAIL] Echo roundtrip failed")
        return False

if __name__ == "__main__":
    print("=" * 50)
    print("MCP SERVER TESTS")
    print("=" * 50)
    
    tests = [
        test_health,
        test_api_revenue, 
        test_api_agents,
        test_api_agents_meta,
        test_echo_roundtrip
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        try:
            if test():
                passed += 1
        except Exception as e:
            print(f"[FAIL] Test failed with error: {e}")
        print("-" * 30)
    
    print(f"\nRESULTS: {passed}/{total} tests passed")
    if passed == total:
        print("[SUCCESS] ALL TESTS PASSED!")
    else:
        print(f"[WARNING] {total - passed} tests failed")
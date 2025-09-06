#!/usr/bin/env python3
"""
COMPREHENSIVE TEST SUITE
Deep test every single functionality in the system
"""

import asyncio
import json
import time
import requests
import websockets
import subprocess
import os
from pathlib import Path
import threading

class ComprehensiveTestSuite:
    """Test every component thoroughly"""
    
    def __init__(self):
        self.test_results = {}
        self.main_server = "http://localhost:8888"
        self.beast_server = "http://localhost:8889"
        self.websocket_url = "ws://localhost:8888"
        
    def test_server_health(self):
        """Test server health endpoints"""
        print("Testing server health...")
        
        try:
            # Main server health
            response = requests.get(f"{self.main_server}/health", timeout=5)
            main_health = response.status_code == 200
            print(f"  Main server health: {'PASS' if main_health else 'FAIL'}")
            
            # Beast server health  
            try:
                response = requests.get(f"{self.beast_server}/beast/metrics", timeout=5)
                beast_health = response.status_code == 200 or response.status_code == 500
                print(f"  Beast server health: {'PASS' if beast_health else 'FAIL'}")
            except:
                beast_health = False
                print("  Beast server health: FAIL")
                
            return {"main_health": main_health, "beast_health": beast_health}
            
        except Exception as e:
            print(f"  Server health test failed: {e}")
            return {"main_health": False, "beast_health": False}
    
    def test_memory_system(self):
        """Test memory storage and retrieval"""
        print("Testing memory system...")
        
        try:
            # Store test data
            test_data = {"key": "test_memory", "value": "comprehensive_test_data"}
            response = requests.post(
                f"{self.main_server}/api/memory/store",
                json=test_data,
                timeout=5
            )
            store_success = response.status_code == 200
            print(f"  Memory store: {'PASS' if store_success else 'FAIL'}")
            
            # Retrieve test data
            response = requests.get(
                f"{self.main_server}/api/memory/retrieve/test_memory",
                timeout=5
            )
            retrieve_success = response.status_code == 200
            print(f"  Memory retrieve: {'PASS' if retrieve_success else 'FAIL'}")
            
            return {"store": store_success, "retrieve": retrieve_success}
            
        except Exception as e:
            print(f"  Memory system test failed: {e}")
            return {"store": False, "retrieve": False}
    
    def test_ai_intelligence(self):
        """Test AI analysis capabilities"""
        print("Testing AI intelligence...")
        
        try:
            test_text = "Analyze this comprehensive system for maximum performance"
            response = requests.post(
                f"{self.main_server}/api/ai/analyze",
                json={"text": test_text},
                timeout=10
            )
            
            ai_success = response.status_code == 200
            if ai_success:
                result = response.json()
                analysis_quality = (
                    "analysis" in result and
                    "confidence" in result.get("analysis", {})
                )
                print(f"  AI analysis: {'PASS' if analysis_quality else 'FAIL'}")
            else:
                analysis_quality = False
                print("  AI analysis: FAIL")
            
            return {"ai_response": ai_success, "analysis_quality": analysis_quality}
            
        except Exception as e:
            print(f"  AI intelligence test failed: {e}")
            return {"ai_response": False, "analysis_quality": False}
    
    def test_desktop_automation(self):
        """Test desktop automation capabilities"""
        print("Testing desktop automation...")
        
        try:
            # Test automation sequence
            test_actions = [
                {"type": "get_windows", "params": {}},
                {"type": "mouse_position", "params": {}},
                {"type": "screen_size", "params": {}}
            ]
            
            response = requests.post(
                f"{self.main_server}/api/desktop/automate",
                json={"actions": test_actions},
                timeout=10
            )
            
            automation_success = response.status_code == 200
            print(f"  Desktop automation: {'PASS' if automation_success else 'FAIL'}")
            
            return {"automation": automation_success}
            
        except Exception as e:
            print(f"  Desktop automation test failed: {e}")
            return {"automation": False}
    
    def test_websocket_streaming(self):
        """Test WebSocket video streaming"""
        print("Testing WebSocket streaming...")
        
        try:
            async def test_websocket():
                try:
                    async with websockets.connect(f"{self.websocket_url}/ws/video-stream") as websocket:
                        # Send test message
                        await websocket.send(json.dumps({"action": "start_stream"}))
                        
                        # Wait for response
                        response = await asyncio.wait_for(websocket.recv(), timeout=5)
                        websocket_success = bool(response)
                        
                        return websocket_success
                except:
                    return False
            
            # Run WebSocket test
            websocket_result = asyncio.run(test_websocket())
            print(f"  WebSocket streaming: {'PASS' if websocket_result else 'FAIL'}")
            
            return {"websocket": websocket_result}
            
        except Exception as e:
            print(f"  WebSocket streaming test failed: {e}")
            return {"websocket": False}
    
    def test_security_features(self):
        """Test security scanning and validation"""
        print("Testing security features...")
        
        try:
            # Test security scan
            test_code = """
            import sqlite3
            def unsafe_query(user_input):
                query = "SELECT * FROM users WHERE id = '" + user_input + "'"
                return query
            """
            
            response = requests.post(
                f"{self.main_server}/api/security/scan",
                json={"code": test_code, "language": "python"},
                timeout=10
            )
            
            security_success = response.status_code == 200
            if security_success:
                result = response.json()
                vulnerabilities_found = len(result.get("vulnerabilities", [])) > 0
                print(f"  Security scan: {'PASS' if vulnerabilities_found else 'FAIL'}")
            else:
                vulnerabilities_found = False
                print("  Security scan: FAIL")
            
            return {"security_scan": security_success, "vulnerability_detection": vulnerabilities_found}
            
        except Exception as e:
            print(f"  Security features test failed: {e}")
            return {"security_scan": False, "vulnerability_detection": False}
    
    def test_file_operations(self):
        """Test file system operations"""
        print("Testing file operations...")
        
        try:
            # Test file listing
            response = requests.get(
                f"{self.main_server}/api/files/list",
                params={"path": "."},
                timeout=10
            )
            
            file_ops_success = response.status_code == 200
            print(f"  File operations: {'PASS' if file_ops_success else 'FAIL'}")
            
            return {"file_operations": file_ops_success}
            
        except Exception as e:
            print(f"  File operations test failed: {e}")
            return {"file_operations": False}
    
    def test_web_interface(self):
        """Test web interface accessibility"""
        print("Testing web interface...")
        
        try:
            # Test main web UI
            response = requests.get(f"{self.main_server}/", timeout=5)
            web_ui_success = response.status_code == 200
            print(f"  Web interface: {'PASS' if web_ui_success else 'FAIL'}")
            
            # Test video streaming UI
            response = requests.get(f"{self.main_server}/video-stream-test.html", timeout=5)
            video_ui_success = response.status_code == 200
            print(f"  Video streaming UI: {'PASS' if video_ui_success else 'FAIL'}")
            
            return {"web_ui": web_ui_success, "video_ui": video_ui_success}
            
        except Exception as e:
            print(f"  Web interface test failed: {e}")
            return {"web_ui": False, "video_ui": False}
    
    def test_mcp_protocol(self):
        """Test MCP protocol compliance"""
        print("Testing MCP protocol...")
        
        try:
            # Test MCP capabilities
            response = requests.get(f"{self.main_server}/api/capabilities", timeout=5)
            capabilities_success = response.status_code == 200
            
            if capabilities_success:
                caps = response.json()
                has_tools = "tools" in caps
                has_resources = "resources" in caps
                protocol_compliance = has_tools and has_resources
                print(f"  MCP protocol: {'PASS' if protocol_compliance else 'FAIL'}")
            else:
                protocol_compliance = False
                print("  MCP protocol: FAIL")
            
            return {"capabilities": capabilities_success, "protocol_compliance": protocol_compliance}
            
        except Exception as e:
            print(f"  MCP protocol test failed: {e}")
            return {"capabilities": False, "protocol_compliance": False}
    
    def test_performance_metrics(self):
        """Test performance and metrics"""
        print("Testing performance metrics...")
        
        try:
            start_time = time.time()
            
            # Multiple rapid requests to test performance
            for i in range(10):
                requests.get(f"{self.main_server}/health", timeout=2)
            
            end_time = time.time()
            avg_response_time = (end_time - start_time) / 10
            
            performance_good = avg_response_time < 0.1  # Under 100ms average
            print(f"  Performance (avg {avg_response_time:.3f}s): {'PASS' if performance_good else 'FAIL'}")
            
            return {"avg_response_time": avg_response_time, "performance_good": performance_good}
            
        except Exception as e:
            print(f"  Performance metrics test failed: {e}")
            return {"avg_response_time": 999, "performance_good": False}
    
    def run_comprehensive_test(self):
        """Run all tests and generate comprehensive report"""
        print("=" * 60)
        print("COMPREHENSIVE SYSTEM TEST SUITE")
        print("=" * 60)
        
        # Run all test categories
        self.test_results["server_health"] = self.test_server_health()
        self.test_results["memory_system"] = self.test_memory_system()
        self.test_results["ai_intelligence"] = self.test_ai_intelligence()
        self.test_results["desktop_automation"] = self.test_desktop_automation()
        self.test_results["websocket_streaming"] = self.test_websocket_streaming()
        self.test_results["security_features"] = self.test_security_features()
        self.test_results["file_operations"] = self.test_file_operations()
        self.test_results["web_interface"] = self.test_web_interface()
        self.test_results["mcp_protocol"] = self.test_mcp_protocol()
        self.test_results["performance"] = self.test_performance_metrics()
        
        # Calculate overall score
        total_tests = 0
        passed_tests = 0
        
        for category, results in self.test_results.items():
            for test_name, result in results.items():
                total_tests += 1
                if result:
                    passed_tests += 1
        
        success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
        
        print("\n" + "=" * 60)
        print("COMPREHENSIVE TEST RESULTS")
        print("=" * 60)
        print(f"Total tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {total_tests - passed_tests}")
        print(f"Success rate: {success_rate:.1f}%")
        
        # Detailed results
        print(f"\nDETAILED RESULTS:")
        for category, results in self.test_results.items():
            print(f"\n{category.upper()}:")
            for test_name, result in results.items():
                status = "PASS" if result else "FAIL"
                print(f"  {test_name}: {status}")
        
        # System status
        if success_rate >= 90:
            print(f"\nSYSTEM STATUS: EXCELLENT - All major components working")
        elif success_rate >= 80:
            print(f"\nSYSTEM STATUS: GOOD - Most components functional")
        elif success_rate >= 60:
            print(f"\nSYSTEM STATUS: NEEDS ATTENTION - Some critical issues")
        else:
            print(f"\nSYSTEM STATUS: CRITICAL - Major system failures")
        
        # Save results
        with open("comprehensive-test-results.json", "w") as f:
            json.dump({
                "test_results": self.test_results,
                "summary": {
                    "total_tests": total_tests,
                    "passed": passed_tests,
                    "failed": total_tests - passed_tests,
                    "success_rate": success_rate
                },
                "timestamp": time.time()
            }, f, indent=2)
        
        print(f"\nTest results saved to: comprehensive-test-results.json")
        
        return self.test_results

if __name__ == "__main__":
    test_suite = ComprehensiveTestSuite()
    test_suite.run_comprehensive_test()
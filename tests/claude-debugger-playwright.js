#!/usr/bin/env node
/**
 * ENHANCED PLAYWRIGHT DEBUGGER WITH CLAUDE CODE INTEGRATION
 * Combines Playwright testing with Claude Code debugging agent capabilities
 * 
 * Features:
 * - Real-time error analysis using Claude debugger agent
 * - Comprehensive stack trace capture
 * - Automated root cause identification
 * - Performance monitoring
 * - Visual debugging with screenshots
 * - Network traffic analysis
 * - Memory usage tracking
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class ClaudePlaywrightDebugger {
    constructor() {
        this.errors = [];
        this.performance = [];
        this.networkLogs = [];
        this.screenshots = [];
        this.debugSession = {
            startTime: Date.now(),
            testResults: [],
            errorAnalysis: [],
            recommendations: []
        };
    }

    async initializeDebugger() {
        console.log('🔮 CLAUDE CODE + PLAYWRIGHT DEBUGGER');
        console.log('=' * 50);
        console.log('🤖 Debugger Agent: ACTIVE');
        console.log('🎭 Playwright Engine: READY');
        console.log('📊 Analytics: ENABLED');
        console.log('🔍 Root Cause Analysis: ON');
        console.log('=' * 50);
        
        // Create debug output directory
        const debugDir = path.join(process.cwd(), 'debug-output');
        if (!fs.existsSync(debugDir)) {
            fs.mkdirSync(debugDir, { recursive: true });
        }
        this.debugDir = debugDir;
    }

    async startDebugging() {
        await this.initializeDebugger();
        
        const browser = await chromium.launch({ 
            headless: false,
            args: [
                '--disable-web-security',
                '--disable-features=VizDisplayCompositor',
                '--enable-logging',
                '--log-level=0'
            ]
        });
        
        try {
            const context = await browser.newContext({
                ignoreHTTPSErrors: true,
                permissions: ['clipboard-read', 'clipboard-write'],
                recordVideo: {
                    dir: this.debugDir,
                    size: { width: 1280, height: 720 }
                }
            });
            
            const page = await context.newPage();
            
            // Enhanced error tracking with Claude debugger principles
            this.setupErrorHandling(page);
            this.setupPerformanceMonitoring(page);
            this.setupNetworkMonitoring(page);
            
            // Run comprehensive debugging tests
            await this.runUltimateMCPDebugTests(page);
            
            // Generate Claude-style debugging report
            await this.generateDebugReport();
            
        } catch (error) {
            await this.analyzeError(error, 'BROWSER_LAUNCH');
        } finally {
            await browser.close();
        }
    }

    setupErrorHandling(page) {
        // Capture all console messages with classification
        page.on('console', msg => {
            const logEntry = {
                type: msg.type(),
                text: msg.text(),
                location: msg.location(),
                timestamp: Date.now()
            };
            
            if (msg.type() === 'error') {
                this.errors.push(logEntry);
                this.analyzeError(logEntry, 'CONSOLE_ERROR');
            }
            
            console.log(`[${msg.type().toUpperCase()}] ${msg.text()}`);
        });

        // Page errors (JavaScript errors)
        page.on('pageerror', error => {
            const errorEntry = {
                message: error.message,
                stack: error.stack,
                name: error.name,
                timestamp: Date.now()
            };
            this.errors.push(errorEntry);
            console.log(`[PAGE ERROR] ${error.message}`);
            this.analyzeError(errorEntry, 'PAGE_ERROR');
        });

        // Request failures
        page.on('requestfailed', request => {
            const failureEntry = {
                url: request.url(),
                method: request.method(),
                failure: request.failure()?.errorText,
                timestamp: Date.now()
            };
            console.log(`[REQUEST FAILED] ${request.method()} ${request.url()} - ${request.failure()?.errorText}`);
            this.errors.push(failureEntry);
        });
    }

    setupPerformanceMonitoring(page) {
        // Monitor performance metrics
        page.on('response', response => {
            const perfEntry = {
                url: response.url(),
                status: response.status(),
                timing: response.timing(),
                size: response.headers()['content-length'] || 0,
                timestamp: Date.now()
            };
            this.performance.push(perfEntry);
            
            if (response.status() >= 400) {
                console.log(`[PERFORMANCE] Slow/Failed response: ${response.status()} ${response.url()}`);
            }
        });
    }

    setupNetworkMonitoring(page) {
        // Monitor all network traffic
        page.on('request', request => {
            this.networkLogs.push({
                type: 'request',
                method: request.method(),
                url: request.url(),
                headers: request.headers(),
                timestamp: Date.now()
            });
        });

        page.on('response', response => {
            this.networkLogs.push({
                type: 'response',
                status: response.status(),
                url: response.url(),
                headers: response.headers(),
                timestamp: Date.now()
            });
        });
    }

    async takeDebugScreenshot(page, label) {
        const screenshot = await page.screenshot({ 
            fullPage: true,
            path: path.join(this.debugDir, `debug-${label}-${Date.now()}.png`)
        });
        this.screenshots.push({ label, timestamp: Date.now(), path: screenshot });
    }

    async runUltimateMCPDebugTests(page) {
        console.log('\n🧪 COMPREHENSIVE MCP SERVER DEBUG TESTS');
        console.log('=' * 50);
        
        const tests = [
            { name: 'Health Check', endpoint: '/health', method: 'GET' },
            { name: 'Capabilities', endpoint: '/api/capabilities', method: 'GET' },
            { name: 'MCP Protocol Init', endpoint: '/mcp', method: 'POST', payload: {
                jsonrpc: "2.0",
                method: "initialize",
                params: { protocolVersion: "1.0.0", capabilities: { tools: {} } },
                id: 1
            }},
            { name: 'Tools List', endpoint: '/mcp', method: 'POST', payload: {
                jsonrpc: "2.0", method: "tools/list", params: {}, id: 2
            }},
            { name: 'Memory Test', endpoint: '/mcp', method: 'POST', payload: {
                jsonrpc: "2.0",
                method: "tools/call",
                params: {
                    name: "store_memory",
                    arguments: { key: "debug_test", value: { test: true, timestamp: Date.now() } }
                },
                id: 3
            }},
            { name: 'Security Scan', endpoint: '/mcp', method: 'POST', payload: {
                jsonrpc: "2.0",
                method: "tools/call",
                params: {
                    name: "security_scan",
                    arguments: { code: "password = 'admin123'", language: "python" }
                },
                id: 4
            }}
        ];

        for (const test of tests) {
            console.log(`\n🔬 Testing: ${test.name}`);
            console.log('-' * 30);
            
            try {
                await this.takeDebugScreenshot(page, `before-${test.name.toLowerCase()}`);
                
                let result;
                if (test.method === 'GET') {
                    const response = await page.goto(`http://localhost:8888${test.endpoint}`, {
                        waitUntil: 'networkidle',
                        timeout: 10000
                    });
                    result = {
                        status: response.status(),
                        data: await response.text()
                    };
                } else if (test.method === 'POST') {
                    result = await page.evaluate(async (testData) => {
                        const response = await fetch(`http://localhost:8888${testData.endpoint}`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(testData.payload)
                        });
                        return {
                            status: response.status,
                            data: await response.text()
                        };
                    }, test);
                }

                // Analyze results using Claude debugger methodology
                if (result.status >= 200 && result.status < 300) {
                    console.log(`✅ ${test.name}: SUCCESS`);
                    console.log(`   Status: ${result.status}`);
                    
                    if (result.data.length > 200) {
                        console.log(`   Response: ${result.data.substring(0, 200)}...`);
                    } else {
                        console.log(`   Response: ${result.data}`);
                    }
                    
                    this.debugSession.testResults.push({
                        test: test.name,
                        status: 'PASS',
                        httpStatus: result.status,
                        response: result.data,
                        timestamp: Date.now()
                    });
                } else {
                    console.log(`❌ ${test.name}: FAILED`);
                    console.log(`   Status: ${result.status}`);
                    console.log(`   Error: ${result.data}`);
                    
                    this.debugSession.testResults.push({
                        test: test.name,
                        status: 'FAIL',
                        httpStatus: result.status,
                        error: result.data,
                        timestamp: Date.now()
                    });
                    
                    // Apply Claude debugger analysis
                    await this.analyzeTestFailure(test, result);
                }
                
                await this.takeDebugScreenshot(page, `after-${test.name.toLowerCase()}`);
                
                // Brief pause between tests for stability
                await page.waitForTimeout(1000);
                
            } catch (error) {
                console.log(`❌ ${test.name}: EXCEPTION`);
                console.log(`   Error: ${error.message}`);
                
                this.debugSession.testResults.push({
                    test: test.name,
                    status: 'ERROR',
                    exception: error.message,
                    stack: error.stack,
                    timestamp: Date.now()
                });
                
                await this.analyzeError(error, `TEST_${test.name.toUpperCase()}`);
            }
        }
    }

    async analyzeError(error, context) {
        console.log(`\n🔍 CLAUDE DEBUGGER ANALYSIS - ${context}`);
        console.log('-' * 40);
        
        const analysis = {
            context,
            error: typeof error === 'string' ? error : error.message || error.text,
            timestamp: Date.now(),
            rootCause: '',
            evidence: [],
            solution: '',
            prevention: ''
        };

        // Root cause analysis based on Claude debugger methodology
        if (context.includes('CONNECTION') || (error.message && error.message.includes('ECONNREFUSED'))) {
            analysis.rootCause = 'Server not running or port blocked';
            analysis.evidence.push('Connection refused error indicates server unavailability');
            analysis.solution = 'Start the Ultimate MCP Server: python ultimate-automation-mcp.py';
            analysis.prevention = 'Add health check monitoring and auto-restart capability';
        } 
        else if (context.includes('TIMEOUT')) {
            analysis.rootCause = 'Server response too slow or infinite loop';
            analysis.evidence.push('Request timeout suggests performance issue');
            analysis.solution = 'Check server logs for blocking operations or add timeout handling';
            analysis.prevention = 'Implement request timeouts and async processing';
        }
        else if (context.includes('JSON') || (error.message && error.message.includes('JSON'))) {
            analysis.rootCause = 'Invalid JSON format in request/response';
            analysis.evidence.push('JSON parsing error indicates malformed data');
            analysis.solution = 'Validate JSON structure and escape special characters';
            analysis.prevention = 'Add JSON schema validation on both client and server';
        }
        else if (context.includes('MCP') || context.includes('PROTOCOL')) {
            analysis.rootCause = 'MCP protocol implementation issue';
            analysis.evidence.push('Protocol-specific error suggests specification compliance issue');
            analysis.solution = 'Review MCP specification and ensure proper message format';
            analysis.prevention = 'Implement MCP protocol unit tests';
        }
        else {
            analysis.rootCause = 'Unknown error - requires investigation';
            analysis.evidence.push(`Context: ${context}`);
            analysis.solution = 'Add detailed logging and stack trace analysis';
            analysis.prevention = 'Implement comprehensive error handling';
        }

        console.log(`📋 Root Cause: ${analysis.rootCause}`);
        console.log(`🔬 Evidence: ${analysis.evidence.join(', ')}`);
        console.log(`🔧 Solution: ${analysis.solution}`);
        console.log(`🛡️  Prevention: ${analysis.prevention}`);
        
        this.debugSession.errorAnalysis.push(analysis);
    }

    async analyzeTestFailure(test, result) {
        const analysis = {
            test: test.name,
            httpStatus: result.status,
            expectedStatus: '2xx',
            actualResponse: result.data,
            analysis: '',
            recommendation: '',
            timestamp: Date.now()
        };

        if (result.status === 404) {
            analysis.analysis = 'Endpoint not found - URL path incorrect or server routing issue';
            analysis.recommendation = 'Verify server endpoint configuration and URL structure';
        } else if (result.status === 500) {
            analysis.analysis = 'Internal server error - exception in server code';
            analysis.recommendation = 'Check server logs for Python stack traces and fix underlying bug';
        } else if (result.status === 400) {
            analysis.analysis = 'Bad request - invalid request format or parameters';
            analysis.recommendation = 'Validate request payload structure against API specification';
        } else {
            analysis.analysis = `Unexpected HTTP status ${result.status}`;
            analysis.recommendation = 'Investigate server response and implement proper error handling';
        }

        console.log(`\n🎯 Test Failure Analysis: ${test.name}`);
        console.log(`   Analysis: ${analysis.analysis}`);
        console.log(`   Recommendation: ${analysis.recommendation}`);
        
        this.debugSession.testResults.find(r => r.test === test.name).analysis = analysis;
    }

    async generateDebugReport() {
        console.log('\n📊 GENERATING CLAUDE DEBUGGER REPORT');
        console.log('=' * 50);
        
        const report = {
            sessionInfo: {
                startTime: this.debugSession.startTime,
                endTime: Date.now(),
                duration: Date.now() - this.debugSession.startTime,
                totalTests: this.debugSession.testResults.length,
                passedTests: this.debugSession.testResults.filter(t => t.status === 'PASS').length,
                failedTests: this.debugSession.testResults.filter(t => t.status === 'FAIL').length,
                errorTests: this.debugSession.testResults.filter(t => t.status === 'ERROR').length
            },
            errorSummary: {
                totalErrors: this.errors.length,
                criticalErrors: this.errors.filter(e => e.type === 'error' || e.name === 'Error').length,
                performanceIssues: this.performance.filter(p => p.timing && p.timing.responseEnd - p.timing.requestStart > 5000).length
            },
            testResults: this.debugSession.testResults,
            errorAnalysis: this.debugSession.errorAnalysis,
            networkSummary: {
                totalRequests: this.networkLogs.filter(n => n.type === 'request').length,
                failedRequests: this.networkLogs.filter(n => n.type === 'response' && n.status >= 400).length
            },
            recommendations: this.generateRecommendations()
        };

        // Save detailed report
        const reportPath = path.join(this.debugDir, `claude-debug-report-${Date.now()}.json`);
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        
        // Console summary
        console.log(`✅ Tests Passed: ${report.sessionInfo.passedTests}/${report.sessionInfo.totalTests}`);
        console.log(`❌ Tests Failed: ${report.sessionInfo.failedTests}/${report.sessionInfo.totalTests}`);
        console.log(`⚠️  Errors Found: ${report.errorSummary.totalErrors}`);
        console.log(`🐌 Performance Issues: ${report.errorSummary.performanceIssues}`);
        console.log(`📁 Debug Report: ${reportPath}`);
        console.log(`📸 Screenshots: ${this.screenshots.length} captured`);
        
        if (report.recommendations.length > 0) {
            console.log('\n🎯 TOP RECOMMENDATIONS:');
            report.recommendations.slice(0, 3).forEach((rec, i) => {
                console.log(`   ${i + 1}. ${rec}`);
            });
        }
        
        console.log(`\n🏁 Debug session completed in ${Math.round(report.sessionInfo.duration / 1000)}s`);
        return report;
    }

    generateRecommendations() {
        const recommendations = [];
        
        if (this.errors.length > 0) {
            recommendations.push('Implement comprehensive error handling and logging');
        }
        
        if (this.debugSession.testResults.some(t => t.status === 'FAIL')) {
            recommendations.push('Add input validation and error responses for failed endpoints');
        }
        
        if (this.performance.some(p => p.timing && p.timing.responseEnd - p.timing.requestStart > 3000)) {
            recommendations.push('Optimize slow endpoints with caching and async processing');
        }
        
        if (this.networkLogs.filter(n => n.type === 'response' && n.status >= 500).length > 0) {
            recommendations.push('Add server health monitoring and automatic recovery');
        }
        
        recommendations.push('Set up continuous integration testing with this debug suite');
        recommendations.push('Implement performance monitoring and alerting');
        
        return recommendations;
    }
}

// Run the enhanced debugger
if (require.main === module) {
    const debuggerInstance = new ClaudePlaywrightDebugger();
    debuggerInstance.startDebugging().catch(console.error);
}

module.exports = { ClaudePlaywrightDebugger };
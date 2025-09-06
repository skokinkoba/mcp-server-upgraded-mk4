/**
 * Performance Test Runner for Ultimate MCP Server Web Interface
 * Tests specific functionality and measures performance metrics
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

class WebInterfacePerformanceTester {
    constructor() {
        this.browser = null;
        this.page = null;
        this.results = {
            timestamp: new Date().toISOString(),
            loadTime: {},
            mcpTabPerformance: {},
            realTimeUpdates: {},
            memoryUsage: [],
            networkRequests: [],
            userInteractions: {}
        };
    }

    async initialize() {
        console.log('🚀 Starting Performance Test for Ultimate MCP Server Web Interface');
        
        this.browser = await puppeteer.launch({
            headless: false, // Show browser for visual verification
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            devtools: false
        });
        
        this.page = await this.browser.newPage();
        
        // Enable request interception for network monitoring
        await this.page.setRequestInterception(true);
        
        // Monitor network requests
        this.page.on('request', (request) => {
            this.results.networkRequests.push({
                url: request.url(),
                method: request.method(),
                startTime: Date.now(),
                type: 'request'
            });
            request.continue();
        });
        
        this.page.on('response', (response) => {
            const request = this.results.networkRequests.find(req => 
                req.url === response.url() && req.type === 'request'
            );
            if (request) {
                request.endTime = Date.now();
                request.duration = request.endTime - request.startTime;
                request.status = response.status();
                request.type = 'completed';
            }
        });
        
        // Inject performance profiler
        await this.page.addScriptTag({
            path: path.join(__dirname, 'performance-profiler.js')
        });
    }

    async testInitialPageLoad() {
        console.log('📊 Testing initial page load performance...');
        
        const startTime = Date.now();
        
        // Navigate to the web interface
        await this.page.goto('http://localhost:8888', {
            waitUntil: 'networkidle0',
            timeout: 30000
        });
        
        const endTime = Date.now();
        
        // Get navigation timing
        const navigationTiming = await this.page.evaluate(() => {
            const timing = performance.timing;
            return {
                totalLoadTime: timing.loadEventEnd - timing.navigationStart,
                domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
                domInteractive: timing.domInteractive - timing.navigationStart,
                firstByte: timing.responseStart - timing.requestStart,
                domProcessing: timing.domComplete - timing.domLoading
            };
        });
        
        // Get resource timing
        const resourceTiming = await this.page.evaluate(() => {
            return performance.getEntriesByType('resource').map(resource => ({
                name: resource.name,
                duration: resource.duration,
                size: resource.transferSize || 0,
                type: resource.initiatorType
            }));
        });
        
        this.results.loadTime = {
            navigationTiming,
            resourceTiming,
            totalTime: endTime - startTime,
            resourceCount: resourceTiming.length
        };
        
        console.log(`✅ Page loaded in ${endTime - startTime}ms`);
        console.log(`📦 Loaded ${resourceTiming.length} resources`);
    }

    async testMCPTabFunctionality() {
        console.log('🔧 Testing MCP tab performance...');
        
        // Wait for MCP tab to be visible and click it
        await this.page.waitForSelector('.nav-item[onclick*="mcp"]', { timeout: 10000 });
        
        const mcpTabStartTime = Date.now();
        await this.page.click('.nav-item[onclick*="mcp"]');
        
        // Wait for MCP panel to be visible
        await this.page.waitForSelector('#mcpPanel', { visible: true, timeout: 10000 });
        
        const mcpTabSwitchTime = Date.now() - mcpTabStartTime;
        
        // Wait for tools to load
        await this.page.waitForSelector('#toolsGrid .tool-item', { timeout: 15000 });
        
        // Count loaded tools
        const toolsCount = await this.page.evaluate(() => {
            return document.querySelectorAll('#toolsGrid .tool-item').length;
        });
        
        // Test refresh functionality
        const refreshStartTime = Date.now();
        await this.page.click('[onclick="refreshServerData()"]');
        
        // Wait for refresh to complete (look for log entry)
        await this.page.waitForFunction(() => {
            const logs = document.querySelectorAll('#serverLog .log-entry');
            return Array.from(logs).some(log => 
                log.textContent.includes('Server data refreshed')
            );
        }, { timeout: 10000 });
        
        const refreshTime = Date.now() - refreshStartTime;
        
        this.results.mcpTabPerformance = {
            tabSwitchTime: mcpTabSwitchTime,
            toolsLoaded: toolsCount,
            refreshTime: refreshTime
        };
        
        console.log(`🔧 MCP tab switch: ${mcpTabSwitchTime}ms`);
        console.log(`🛠️  Tools loaded: ${toolsCount}`);
        console.log(`🔄 Refresh time: ${refreshTime}ms`);
    }

    async testRealTimeUpdates() {
        console.log('⏱️ Testing real-time updates performance...');
        
        // Monitor uptime counter updates
        const uptimeUpdates = [];
        let previousUptime = '';
        
        for (let i = 0; i < 10; i++) { // Monitor for 10 seconds
            const currentUptime = await this.page.evaluate(() => {
                const uptimeEl = document.getElementById('serverUptime');
                return uptimeEl ? uptimeEl.textContent : '';
            });
            
            if (currentUptime !== previousUptime && previousUptime !== '') {
                uptimeUpdates.push({
                    timestamp: Date.now(),
                    value: currentUptime
                });
            }
            
            previousUptime = currentUptime;
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // Test tab switching responsiveness
        const tabSwitchTimes = [];
        const tabs = ['monitor', 'mcp', 'business', 'tools'];
        
        for (const tab of tabs) {
            const startTime = Date.now();
            await this.page.click(`.nav-item[onclick*="${tab}"]`);
            await this.page.waitForSelector(`#${tab}Panel`, { visible: true, timeout: 5000 });
            const switchTime = Date.now() - startTime;
            tabSwitchTimes.push({ tab, time: switchTime });
        }
        
        this.results.realTimeUpdates = {
            uptimeUpdates: uptimeUpdates.length,
            tabSwitchTimes: tabSwitchTimes,
            averageTabSwitchTime: tabSwitchTimes.reduce((sum, item) => sum + item.time, 0) / tabSwitchTimes.length
        };
        
        console.log(`⏱️ Uptime updates: ${uptimeUpdates.length} in 10 seconds`);
        console.log(`🔄 Average tab switch: ${this.results.realTimeUpdates.averageTabSwitchTime.toFixed(2)}ms`);
    }

    async testMemoryUsage() {
        console.log('🧠 Testing memory usage patterns...');
        
        // Monitor memory usage over time
        for (let i = 0; i < 10; i++) {
            const memoryInfo = await this.page.evaluate(() => {
                if (performance.memory) {
                    return {
                        timestamp: Date.now(),
                        usedJSHeapSize: performance.memory.usedJSHeapSize,
                        totalJSHeapSize: performance.memory.totalJSHeapSize,
                        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
                    };
                }
                return null;
            });
            
            if (memoryInfo) {
                this.results.memoryUsage.push(memoryInfo);
            }
            
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
        
        const memoryGrowth = this.results.memoryUsage.length > 1 ? 
            this.results.memoryUsage[this.results.memoryUsage.length - 1].usedJSHeapSize - 
            this.results.memoryUsage[0].usedJSHeapSize : 0;
        
        console.log(`🧠 Memory growth: ${(memoryGrowth / 1024 / 1024).toFixed(2)} MB over 20 seconds`);
    }

    async testNetworkOptimization() {
        console.log('🌐 Testing network request optimization...');
        
        // Trigger various network requests
        await this.page.click('[onclick="refreshServerData()"]');
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        await this.page.click('[onclick="runHealthCheck()"]');
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Switch to monitor tab to trigger more requests
        await this.page.click('.nav-item[onclick*="monitor"]');
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Analyze network requests
        const completedRequests = this.results.networkRequests.filter(req => req.type === 'completed');
        const apiRequests = completedRequests.filter(req => 
            req.url.includes('/mcp') || req.url.includes('/health')
        );
        
        const avgResponseTime = apiRequests.length > 0 ? 
            apiRequests.reduce((sum, req) => sum + req.duration, 0) / apiRequests.length : 0;
        
        const failedRequests = apiRequests.filter(req => req.status >= 400);
        
        this.results.networkRequests = {
            total: completedRequests.length,
            apiRequests: apiRequests.length,
            averageResponseTime: avgResponseTime,
            failedRequests: failedRequests.length,
            successRate: apiRequests.length > 0 ? 
                ((apiRequests.length - failedRequests.length) / apiRequests.length) * 100 : 100
        };
        
        console.log(`🌐 API requests: ${apiRequests.length}`);
        console.log(`⚡ Average response time: ${avgResponseTime.toFixed(2)}ms`);
        console.log(`✅ Success rate: ${this.results.networkRequests.successRate.toFixed(1)}%`);
    }

    async testUserInteractionPerformance() {
        console.log('👆 Testing user interaction responsiveness...');
        
        const interactions = [];
        
        // Test button clicks
        const buttons = await this.page.$$('button, [onclick]');
        const testButtons = buttons.slice(0, 5); // Test first 5 interactive elements
        
        for (const button of testButtons) {
            const startTime = Date.now();
            try {
                await button.click();
                const responseTime = Date.now() - startTime;
                interactions.push({ type: 'click', responseTime });
            } catch (error) {
                // Skip if element is not clickable
            }
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        this.results.userInteractions = {
            interactions: interactions.length,
            averageResponseTime: interactions.length > 0 ? 
                interactions.reduce((sum, int) => sum + int.responseTime, 0) / interactions.length : 0
        };
        
        console.log(`👆 Tested ${interactions.length} interactions`);
        console.log(`⚡ Average response time: ${this.results.userInteractions.averageResponseTime.toFixed(2)}ms`);
    }

    generateOptimizationRecommendations() {
        const recommendations = [];
        
        // Load time recommendations
        if (this.results.loadTime.totalTime > 3000) {
            recommendations.push({
                category: 'Load Performance',
                severity: 'High',
                issue: `Slow initial load time (${this.results.loadTime.totalTime}ms)`,
                solution: 'Optimize resource loading, minimize blocking resources',
                files: ['web-ui.html']
            });
        }
        
        // MCP tab recommendations
        if (this.results.mcpTabPerformance.tabSwitchTime > 300) {
            recommendations.push({
                category: 'UI Responsiveness',
                severity: 'Medium',
                issue: `Slow MCP tab switching (${this.results.mcpTabPerformance.tabSwitchTime}ms)`,
                solution: 'Pre-load tab content or optimize DOM manipulation',
                files: ['web-ui.html (showPanel function)']
            });
        }
        
        // Memory recommendations
        const memoryGrowth = this.results.memoryUsage.length > 1 ? 
            this.results.memoryUsage[this.results.memoryUsage.length - 1].usedJSHeapSize - 
            this.results.memoryUsage[0].usedJSHeapSize : 0;
        
        if (memoryGrowth > 5 * 1024 * 1024) { // 5MB growth
            recommendations.push({
                category: 'Memory Management',
                severity: 'High',
                issue: `Significant memory growth (${(memoryGrowth / 1024 / 1024).toFixed(2)}MB)`,
                solution: 'Clear intervals on tab switch, implement proper cleanup',
                files: ['web-ui.html (interval management)']
            });
        }
        
        // Network recommendations
        if (this.results.networkRequests.averageResponseTime > 500) {
            recommendations.push({
                category: 'Network Performance',
                severity: 'Medium',
                issue: `Slow API responses (${this.results.networkRequests.averageResponseTime.toFixed(2)}ms avg)`,
                solution: 'Implement request caching and optimize API endpoints',
                files: ['Server-side optimization needed']
            });
        }
        
        // Real-time update recommendations
        if (this.results.realTimeUpdates.averageTabSwitchTime > 200) {
            recommendations.push({
                category: 'UI Performance',
                severity: 'Medium',
                issue: `Slow tab switching (${this.results.realTimeUpdates.averageTabSwitchTime.toFixed(2)}ms avg)`,
                solution: 'Use CSS transforms for smoother animations, reduce DOM queries',
                files: ['web-ui.html (tab switching logic)']
            });
        }
        
        return recommendations;
    }

    async generateComprehensiveReport() {
        const recommendations = this.generateOptimizationRecommendations();
        
        // Calculate performance score
        let performanceScore = 100;
        
        // Deduct for slow loading
        if (this.results.loadTime.totalTime > 3000) performanceScore -= 20;
        else if (this.results.loadTime.totalTime > 2000) performanceScore -= 10;
        
        // Deduct for slow tab switching
        if (this.results.realTimeUpdates.averageTabSwitchTime > 300) performanceScore -= 15;
        else if (this.results.realTimeUpdates.averageTabSwitchTime > 200) performanceScore -= 8;
        
        // Deduct for network issues
        if (this.results.networkRequests.successRate < 90) performanceScore -= 25;
        else if (this.results.networkRequests.averageResponseTime > 500) performanceScore -= 10;
        
        // Deduct for memory growth
        const memoryGrowth = this.results.memoryUsage.length > 1 ? 
            this.results.memoryUsage[this.results.memoryUsage.length - 1].usedJSHeapSize - 
            this.results.memoryUsage[0].usedJSHeapSize : 0;
        if (memoryGrowth > 10 * 1024 * 1024) performanceScore -= 20;
        else if (memoryGrowth > 5 * 1024 * 1024) performanceScore -= 10;
        
        performanceScore = Math.max(0, performanceScore);
        
        const report = {
            timestamp: this.results.timestamp,
            performanceScore: performanceScore,
            summary: {
                loadTime: `${this.results.loadTime.totalTime}ms`,
                mcpTabSwitch: `${this.results.mcpTabPerformance.tabSwitchTime}ms`,
                toolsLoaded: this.results.mcpTabPerformance.toolsLoaded,
                averageTabSwitch: `${this.results.realTimeUpdates.averageTabSwitchTime.toFixed(2)}ms`,
                networkSuccessRate: `${this.results.networkRequests.successRate.toFixed(1)}%`,
                memoryGrowth: `${(memoryGrowth / 1024 / 1024).toFixed(2)}MB`
            },
            detailedResults: this.results,
            recommendations: recommendations,
            criticalIssues: recommendations.filter(r => r.severity === 'High').length,
            optimizationPriority: this.generateOptimizationPriority(recommendations)
        };
        
        return report;
    }
    
    generateOptimizationPriority(recommendations) {
        const priority = [];
        
        // High severity issues first
        const highSeverity = recommendations.filter(r => r.severity === 'High');
        if (highSeverity.length > 0) {
            priority.push({
                priority: 1,
                focus: 'Critical Performance Issues',
                actions: highSeverity.map(r => r.solution)
            });
        }
        
        // UI responsiveness
        const uiIssues = recommendations.filter(r => 
            r.category.includes('UI') || r.category.includes('Responsiveness')
        );
        if (uiIssues.length > 0) {
            priority.push({
                priority: 2,
                focus: 'User Experience Optimization',
                actions: uiIssues.map(r => r.solution)
            });
        }
        
        // Network and loading
        const networkIssues = recommendations.filter(r => 
            r.category.includes('Network') || r.category.includes('Load')
        );
        if (networkIssues.length > 0) {
            priority.push({
                priority: 3,
                focus: 'Loading and Network Optimization',
                actions: networkIssues.map(r => r.solution)
            });
        }
        
        return priority;
    }

    async cleanup() {
        if (this.browser) {
            await this.browser.close();
        }
    }

    async run() {
        try {
            await this.initialize();
            
            await this.testInitialPageLoad();
            await this.testMCPTabFunctionality();
            await this.testRealTimeUpdates();
            await this.testMemoryUsage();
            await this.testNetworkOptimization();
            await this.testUserInteractionPerformance();
            
            const report = await this.generateComprehensiveReport();
            
            // Save report
            const reportPath = path.join(__dirname, `performance-test-report-${Date.now()}.json`);
            fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
            
            console.log('\n🎯 PERFORMANCE TEST COMPLETED');
            console.log('===============================');
            console.log(`📊 Performance Score: ${report.performanceScore}/100`);
            console.log(`⚠️  Critical Issues: ${report.criticalIssues}`);
            console.log(`📄 Report saved to: ${reportPath}`);
            
            // Log summary
            console.log('\n📈 PERFORMANCE SUMMARY:');
            Object.entries(report.summary).forEach(([key, value]) => {
                console.log(`  ${key}: ${value}`);
            });
            
            if (report.recommendations.length > 0) {
                console.log('\n🔧 TOP RECOMMENDATIONS:');
                report.recommendations.slice(0, 3).forEach((rec, index) => {
                    console.log(`  ${index + 1}. [${rec.severity}] ${rec.issue}`);
                    console.log(`     Solution: ${rec.solution}`);
                });
            }
            
            return report;
            
        } catch (error) {
            console.error('❌ Performance test failed:', error);
            throw error;
        } finally {
            await this.cleanup();
        }
    }
}

// Run the test if this script is executed directly
if (require.main === module) {
    const tester = new WebInterfacePerformanceTester();
    tester.run().catch(console.error);
}

module.exports = WebInterfacePerformanceTester;
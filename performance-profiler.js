/**
 * Comprehensive Performance Profiler for Ultimate MCP Server Web Interface
 * Analyzes load time, JavaScript performance, memory usage, and real-time updates
 */

class WebInterfacePerformanceProfiler {
    constructor() {
        this.metrics = {
            loadTime: {},
            memoryUsage: [],
            networkRequests: [],
            domUpdates: [],
            realTimeUpdates: [],
            intervals: [],
            coreWebVitals: {}
        };
        
        this.startTime = performance.now();
        this.intervalCount = 0;
        this.domUpdateCount = 0;
        
        this.initialize();
    }

    initialize() {
        console.log('🔍 Starting Performance Analysis of Ultimate MCP Server Web Interface');
        
        // Measure initial page load
        this.measurePageLoad();
        
        // Monitor memory usage
        this.startMemoryMonitoring();
        
        // Track network requests
        this.trackNetworkRequests();
        
        // Monitor DOM updates
        this.observeDOMUpdates();
        
        // Track intervals and real-time updates
        this.trackIntervals();
        
        // Measure Core Web Vitals
        this.measureCoreWebVitals();
        
        // Start comprehensive monitoring
        this.startPerformanceMonitoring();
    }

    measurePageLoad() {
        const navigation = performance.getEntriesByType('navigation')[0];
        
        if (navigation) {
            this.metrics.loadTime = {
                totalLoadTime: navigation.loadEventEnd - navigation.fetchStart,
                domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
                domInteractive: navigation.domInteractive - navigation.fetchStart,
                firstByte: navigation.responseStart - navigation.requestStart,
                serverResponse: navigation.responseEnd - navigation.requestStart,
                domProcessing: navigation.domComplete - navigation.domLoading,
                networkLatency: navigation.responseStart - navigation.fetchStart,
                resourceLoadTime: navigation.loadEventEnd - navigation.domContentLoadedEventEnd
            };
        }

        // Measure resource loading
        const resources = performance.getEntriesByType('resource');
        const lucideScript = resources.find(r => r.name.includes('lucide'));
        
        if (lucideScript) {
            this.metrics.loadTime.externalScripts = {
                lucideLoadTime: lucideScript.responseEnd - lucideScript.startTime,
                lucideSize: lucideScript.transferSize || 0,
                lucideDomainLookup: lucideScript.domainLookupEnd - lucideScript.domainLookupStart
            };
        }
    }

    startMemoryMonitoring() {
        const measureMemory = () => {
            if (performance.memory) {
                const memoryInfo = {
                    timestamp: performance.now(),
                    usedJSHeapSize: performance.memory.usedJSHeapSize,
                    totalJSHeapSize: performance.memory.totalJSHeapSize,
                    jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
                    usedPercentage: (performance.memory.usedJSHeapSize / performance.memory.totalJSHeapSize) * 100
                };
                
                this.metrics.memoryUsage.push(memoryInfo);
                
                // Check for potential memory leaks
                if (this.metrics.memoryUsage.length > 10) {
                    const recent = this.metrics.memoryUsage.slice(-10);
                    const growth = recent[recent.length - 1].usedJSHeapSize - recent[0].usedJSHeapSize;
                    if (growth > 5 * 1024 * 1024) { // 5MB growth
                        console.warn('⚠️ Potential memory leak detected - Memory grew by', (growth / 1024 / 1024).toFixed(2), 'MB');
                    }
                }
            }
        };
        
        measureMemory();
        setInterval(measureMemory, 2000); // Every 2 seconds
    }

    trackNetworkRequests() {
        // Override fetch to monitor API calls
        const originalFetch = window.fetch;
        const profiler = this;
        
        window.fetch = async function(url, options) {
            const startTime = performance.now();
            const requestStart = Date.now();
            
            try {
                const response = await originalFetch.call(this, url, options);
                const endTime = performance.now();
                
                profiler.metrics.networkRequests.push({
                    url: url,
                    method: options?.method || 'GET',
                    duration: endTime - startTime,
                    status: response.status,
                    timestamp: requestStart,
                    success: response.ok
                });
                
                return response;
            } catch (error) {
                const endTime = performance.now();
                
                profiler.metrics.networkRequests.push({
                    url: url,
                    method: options?.method || 'GET',
                    duration: endTime - startTime,
                    status: 0,
                    timestamp: requestStart,
                    success: false,
                    error: error.message
                });
                
                throw error;
            }
        };
    }

    observeDOMUpdates() {
        // Track DOM mutations for performance impact
        const observer = new MutationObserver((mutations) => {
            this.domUpdateCount += mutations.length;
            
            mutations.forEach(mutation => {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    this.metrics.domUpdates.push({
                        type: 'addition',
                        nodesAdded: mutation.addedNodes.length,
                        target: mutation.target.tagName || 'unknown',
                        timestamp: performance.now()
                    });
                }
                
                if (mutation.type === 'attributes') {
                    this.metrics.domUpdates.push({
                        type: 'attribute',
                        attribute: mutation.attributeName,
                        target: mutation.target.tagName || 'unknown',
                        timestamp: performance.now()
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'style', 'innerHTML']
        });
    }

    trackIntervals() {
        // Monitor setInterval usage for performance impact
        const originalSetInterval = window.setInterval;
        const profiler = this;
        
        window.setInterval = function(callback, delay) {
            profiler.intervalCount++;
            
            const wrappedCallback = function() {
                const start = performance.now();
                callback();
                const end = performance.now();
                
                profiler.metrics.realTimeUpdates.push({
                    type: 'interval',
                    duration: end - start,
                    delay: delay,
                    timestamp: performance.now()
                });
            };
            
            return originalSetInterval.call(this, wrappedCallback, delay);
        };
    }

    measureCoreWebVitals() {
        // Largest Contentful Paint (LCP)
        new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            this.metrics.coreWebVitals.lcp = {
                value: lastEntry.startTime,
                element: lastEntry.element?.tagName || 'unknown',
                timestamp: performance.now()
            };
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay (FID)
        new PerformanceObserver((list) => {
            const firstInput = list.getEntries()[0];
            this.metrics.coreWebVitals.fid = {
                value: firstInput.processingStart - firstInput.startTime,
                timestamp: performance.now()
            };
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift (CLS)
        let clsValue = 0;
        new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                }
            }
            this.metrics.coreWebVitals.cls = {
                value: clsValue,
                timestamp: performance.now()
            };
        }).observe({ entryTypes: ['layout-shift'] });
    }

    startPerformanceMonitoring() {
        // Comprehensive performance monitoring every 10 seconds
        setInterval(() => {
            this.analyzePerformance();
        }, 10000);
        
        // Generate final report after 30 seconds
        setTimeout(() => {
            this.generateComprehensiveReport();
        }, 30000);
    }

    analyzePerformance() {
        const currentTime = performance.now();
        const runtime = currentTime - this.startTime;
        
        // Analyze intervals performance
        const recentUpdates = this.metrics.realTimeUpdates.filter(
            update => currentTime - update.timestamp < 10000
        );
        
        const avgUpdateDuration = recentUpdates.length > 0 
            ? recentUpdates.reduce((sum, update) => sum + update.duration, 0) / recentUpdates.length
            : 0;
        
        // Check for performance issues
        if (avgUpdateDuration > 16.67) { // > 60fps threshold
            console.warn(`⚠️ Real-time updates are impacting performance: ${avgUpdateDuration.toFixed(2)}ms avg`);
        }
        
        // Check DOM update frequency
        const recentDOMUpdates = this.metrics.domUpdates.filter(
            update => currentTime - update.timestamp < 10000
        );
        
        if (recentDOMUpdates.length > 100) {
            console.warn(`⚠️ High DOM update frequency: ${recentDOMUpdates.length} updates in 10s`);
        }
        
        console.log(`📊 Performance Check (${(runtime/1000).toFixed(1)}s): ${this.intervalCount} intervals, ${this.domUpdateCount} DOM updates, ${this.metrics.networkRequests.length} API calls`);
    }

    analyzeMCPTabPerformance() {
        // Specific analysis for MCP tab functionality
        const mcpRequests = this.metrics.networkRequests.filter(req => 
            req.url.includes('/mcp') || req.url.includes('/health')
        );
        
        const toolLoadingTime = mcpRequests.reduce((sum, req) => sum + req.duration, 0);
        const failedRequests = mcpRequests.filter(req => !req.success);
        
        const uptimeUpdates = this.metrics.realTimeUpdates.filter(update => 
            update.delay === 1000 // Uptime counter updates every 1000ms
        );
        
        const realTimeUpdates = this.metrics.realTimeUpdates.filter(update => 
            update.delay === 5000 // Real-time metrics every 5000ms
        );
        
        return {
            toolLoadingPerformance: {
                totalRequests: mcpRequests.length,
                totalLoadTime: toolLoadingTime,
                averageLoadTime: mcpRequests.length > 0 ? toolLoadingTime / mcpRequests.length : 0,
                failedRequests: failedRequests.length,
                successRate: mcpRequests.length > 0 ? ((mcpRequests.length - failedRequests.length) / mcpRequests.length) * 100 : 0
            },
            realTimeUpdates: {
                uptimeUpdates: uptimeUpdates.length,
                avgUptimeUpdateDuration: uptimeUpdates.length > 0 ? 
                    uptimeUpdates.reduce((sum, u) => sum + u.duration, 0) / uptimeUpdates.length : 0,
                realTimeMetricUpdates: realTimeUpdates.length,
                avgRealTimeUpdateDuration: realTimeUpdates.length > 0 ? 
                    realTimeUpdates.reduce((sum, u) => sum + u.duration, 0) / realTimeUpdates.length : 0
            }
        };
    }

    analyzeTabSwitchingPerformance() {
        // Analyze DOM updates related to tab switching
        const tabSwitchUpdates = this.metrics.domUpdates.filter(update => 
            update.type === 'attribute' && update.attribute === 'style'
        );
        
        return {
            tabSwitchOperations: tabSwitchUpdates.length,
            avgTabSwitchTime: tabSwitchUpdates.length > 0 ? 
                tabSwitchUpdates.reduce((sum, update) => {
                    // Estimate tab switch time based on consecutive DOM updates
                    return sum + 1; // Placeholder - would need more sophisticated tracking
                }, 0) / tabSwitchUpdates.length : 0
        };
    }

    generateOptimizationRecommendations() {
        const recommendations = [];
        const mcpAnalysis = this.analyzeMCPTabPerformance();
        const currentMemory = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1];
        
        // Memory recommendations
        if (currentMemory && currentMemory.usedPercentage > 80) {
            recommendations.push({
                category: 'Memory',
                severity: 'High',
                issue: `High memory usage (${currentMemory.usedPercentage.toFixed(1)}%)`,
                solution: 'Implement memory cleanup for unused DOM elements and reduce interval frequency',
                impact: 'Critical for long-running sessions'
            });
        }
        
        // Interval optimization
        if (this.intervalCount > 5) {
            recommendations.push({
                category: 'Performance',
                severity: 'Medium',
                issue: `High number of active intervals (${this.intervalCount})`,
                solution: 'Consolidate intervals and use requestAnimationFrame for animations',
                impact: 'Reduces CPU usage and improves battery life'
            });
        }
        
        // Real-time update optimization
        const avgRealTimeUpdate = mcpAnalysis.realTimeUpdates.avgRealTimeUpdateDuration;
        if (avgRealTimeUpdate > 10) {
            recommendations.push({
                category: 'Real-time Updates',
                severity: 'Medium',
                issue: `Slow real-time updates (${avgRealTimeUpdate.toFixed(2)}ms avg)`,
                solution: 'Cache DOM queries and batch DOM updates',
                impact: 'Improves UI responsiveness'
            });
        }
        
        // Network optimization
        const failedRequests = this.metrics.networkRequests.filter(req => !req.success).length;
        if (failedRequests > 0) {
            recommendations.push({
                category: 'Network',
                severity: 'High',
                issue: `${failedRequests} failed network requests`,
                solution: 'Implement retry logic and better error handling',
                impact: 'Improves reliability and user experience'
            });
        }
        
        // DOM update optimization
        if (this.domUpdateCount > 500) {
            recommendations.push({
                category: 'DOM Performance',
                severity: 'Medium',
                issue: `High DOM update frequency (${this.domUpdateCount} updates)`,
                solution: 'Use virtual DOM or DocumentFragment for batch updates',
                impact: 'Reduces layout thrashing and improves rendering performance'
            });
        }
        
        return recommendations;
    }

    generateComprehensiveReport() {
        const runtime = (performance.now() - this.startTime) / 1000;
        const mcpAnalysis = this.analyzeMCPTabPerformance();
        const tabAnalysis = this.analyzeTabSwitchingPerformance();
        const recommendations = this.generateOptimizationRecommendations();
        const currentMemory = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1];
        
        const report = {
            timestamp: new Date().toISOString(),
            runtime: `${runtime.toFixed(1)} seconds`,
            
            // Load Performance
            loadPerformance: {
                totalLoadTime: `${this.metrics.loadTime.totalLoadTime?.toFixed(2) || 'N/A'}ms`,
                domContentLoaded: `${this.metrics.loadTime.domContentLoaded?.toFixed(2) || 'N/A'}ms`,
                firstByte: `${this.metrics.loadTime.firstByte?.toFixed(2) || 'N/A'}ms`,
                externalScripts: this.metrics.loadTime.externalScripts
            },
            
            // Memory Analysis
            memoryAnalysis: {
                currentUsage: currentMemory ? `${(currentMemory.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB` : 'N/A',
                heapUtilization: currentMemory ? `${currentMemory.usedPercentage.toFixed(1)}%` : 'N/A',
                peakUsage: this.metrics.memoryUsage.length > 0 ? 
                    `${Math.max(...this.metrics.memoryUsage.map(m => m.usedJSHeapSize)) / 1024 / 1024}MB` : 'N/A',
                memoryGrowth: this.analyzeMemoryGrowth()
            },
            
            // MCP Tab Performance
            mcpTabPerformance: {
                toolLoadingAverage: `${mcpAnalysis.toolLoadingPerformance.averageLoadTime.toFixed(2)}ms`,
                successRate: `${mcpAnalysis.toolLoadingPerformance.successRate.toFixed(1)}%`,
                uptimeUpdatePerformance: `${mcpAnalysis.realTimeUpdates.avgUptimeUpdateDuration.toFixed(2)}ms`,
                realTimeUpdatePerformance: `${mcpAnalysis.realTimeUpdates.avgRealTimeUpdateDuration.toFixed(2)}ms`
            },
            
            // Network Performance
            networkPerformance: {
                totalRequests: this.metrics.networkRequests.length,
                averageResponseTime: this.metrics.networkRequests.length > 0 ? 
                    `${(this.metrics.networkRequests.reduce((sum, req) => sum + req.duration, 0) / this.metrics.networkRequests.length).toFixed(2)}ms` : 'N/A',
                failureRate: this.metrics.networkRequests.length > 0 ? 
                    `${(this.metrics.networkRequests.filter(req => !req.success).length / this.metrics.networkRequests.length * 100).toFixed(1)}%` : '0%'
            },
            
            // Real-time Performance
            realTimePerformance: {
                activeIntervals: this.intervalCount,
                domUpdates: this.domUpdateCount,
                averageUpdateDuration: this.metrics.realTimeUpdates.length > 0 ? 
                    `${(this.metrics.realTimeUpdates.reduce((sum, u) => sum + u.duration, 0) / this.metrics.realTimeUpdates.length).toFixed(2)}ms` : 'N/A'
            },
            
            // Core Web Vitals
            coreWebVitals: {
                lcp: this.metrics.coreWebVitals.lcp ? `${this.metrics.coreWebVitals.lcp.value.toFixed(2)}ms` : 'Measuring...',
                fid: this.metrics.coreWebVitals.fid ? `${this.metrics.coreWebVitals.fid.value.toFixed(2)}ms` : 'No interaction yet',
                cls: this.metrics.coreWebVitals.cls ? this.metrics.coreWebVitals.cls.value.toFixed(3) : 'Measuring...'
            },
            
            // Optimization Recommendations
            recommendations: recommendations,
            
            // Performance Score
            performanceScore: this.calculatePerformanceScore()
        };
        
        console.log('🎯 COMPREHENSIVE PERFORMANCE REPORT:');
        console.log('=====================================');
        console.log(JSON.stringify(report, null, 2));
        
        // Log critical issues
        const criticalIssues = recommendations.filter(r => r.severity === 'High');
        if (criticalIssues.length > 0) {
            console.warn('🚨 CRITICAL PERFORMANCE ISSUES DETECTED:');
            criticalIssues.forEach(issue => {
                console.warn(`- ${issue.issue}: ${issue.solution}`);
            });
        }
        
        return report;
    }
    
    analyzeMemoryGrowth() {
        if (this.metrics.memoryUsage.length < 2) return 'Insufficient data';
        
        const first = this.metrics.memoryUsage[0].usedJSHeapSize;
        const last = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1].usedJSHeapSize;
        const growth = ((last - first) / first) * 100;
        
        return `${growth.toFixed(1)}% ${growth > 0 ? 'growth' : 'reduction'}`;
    }
    
    calculatePerformanceScore() {
        let score = 100;
        const currentMemory = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1];
        
        // Deduct for high memory usage
        if (currentMemory && currentMemory.usedPercentage > 80) score -= 20;
        else if (currentMemory && currentMemory.usedPercentage > 60) score -= 10;
        
        // Deduct for too many intervals
        if (this.intervalCount > 8) score -= 15;
        else if (this.intervalCount > 5) score -= 8;
        
        // Deduct for slow network requests
        const avgNetworkTime = this.metrics.networkRequests.length > 0 ? 
            this.metrics.networkRequests.reduce((sum, req) => sum + req.duration, 0) / this.metrics.networkRequests.length : 0;
        if (avgNetworkTime > 1000) score -= 20;
        else if (avgNetworkTime > 500) score -= 10;
        
        // Deduct for failed requests
        const failureRate = this.metrics.networkRequests.length > 0 ? 
            this.metrics.networkRequests.filter(req => !req.success).length / this.metrics.networkRequests.length : 0;
        if (failureRate > 0.1) score -= 25;
        
        // Deduct for excessive DOM updates
        if (this.domUpdateCount > 1000) score -= 15;
        else if (this.domUpdateCount > 500) score -= 8;
        
        return Math.max(0, score);
    }
}

// Auto-start performance profiling when script loads
window.addEventListener('load', () => {
    // Small delay to ensure everything is initialized
    setTimeout(() => {
        window.performanceProfiler = new WebInterfacePerformanceProfiler();
    }, 1000);
});

// Export for manual usage
window.WebInterfacePerformanceProfiler = WebInterfacePerformanceProfiler;
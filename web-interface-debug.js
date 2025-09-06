const puppeteer = require('puppeteer');
const fs = require('fs');

class WebInterfaceDebugger {
    constructor() {
        this.browser = null;
        this.page = null;
        this.errors = [];
        this.warnings = [];
        this.issues = [];
        this.url = 'http://localhost:8888';
    }

    async init() {
        console.log('🔍 Starting comprehensive web interface debugging...\n');
        
        this.browser = await puppeteer.launch({
            headless: false,
            devtools: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        this.page = await this.browser.newPage();
        
        // Listen for console messages and errors
        this.page.on('console', msg => {
            const type = msg.type();
            const text = msg.text();
            
            if (type === 'error') {
                this.errors.push({
                    type: 'JavaScript Error',
                    message: text,
                    timestamp: new Date().toISOString()
                });
                console.log(`❌ JS Error: ${text}`);
            } else if (type === 'warn') {
                this.warnings.push({
                    type: 'JavaScript Warning',
                    message: text,
                    timestamp: new Date().toISOString()
                });
                console.log(`⚠️ JS Warning: ${text}`);
            }
        });
        
        this.page.on('pageerror', error => {
            this.errors.push({
                type: 'Page Error',
                message: error.message,
                stack: error.stack,
                timestamp: new Date().toISOString()
            });
            console.log(`💥 Page Error: ${error.message}`);
        });
    }

    async loadPage() {
        console.log('📄 Loading web interface...');
        try {
            await this.page.goto(this.url, { waitUntil: 'networkidle2', timeout: 30000 });
            console.log('✅ Page loaded successfully');
        } catch (error) {
            this.errors.push({
                type: 'Page Load Error',
                message: error.message,
                timestamp: new Date().toISOString()
            });
            console.log(`❌ Failed to load page: ${error.message}`);
            throw error;
        }
    }

    async checkPanelStructure() {
        console.log('\n🏗️ Checking panel structure...');
        
        const panelInfo = await this.page.evaluate(() => {
            const panels = [
                'mcpPanel', 'dashboardPanel', 'authPanel', 'toolsPanel', 
                'monitorPanel', 'businessPanel', 'strategyPanel', 'marketPanel'
            ];
            
            const result = {};
            
            panels.forEach(panelId => {
                const panel = document.getElementById(panelId);
                if (panel) {
                    const style = window.getComputedStyle(panel);
                    result[panelId] = {
                        exists: true,
                        display: style.display,
                        visibility: style.visibility,
                        opacity: style.opacity,
                        innerHTML: panel.innerHTML.length,
                        hasContent: panel.innerHTML.trim().length > 0
                    };
                } else {
                    result[panelId] = { exists: false };
                }
            });
            
            return result;
        });
        
        // Analyze panel structure
        Object.entries(panelInfo).forEach(([panelId, info]) => {
            if (!info.exists) {
                this.issues.push({
                    type: 'Missing Panel',
                    message: `Panel ${panelId} does not exist in DOM`,
                    severity: 'high'
                });
                console.log(`❌ Missing: ${panelId}`);
            } else {
                console.log(`✅ ${panelId}: display=${info.display}, content=${info.hasContent ? 'yes' : 'no'} (${info.innerHTML} chars)`);
                
                if (panelId === 'dashboardPanel' && info.display !== 'none') {
                    this.issues.push({
                        type: 'Layout Conflict',
                        message: 'dashboardPanel should be hidden (display: none) to prevent conflicts',
                        severity: 'medium'
                    });
                }
                
                if (panelId === 'mcpPanel' && !info.hasContent) {
                    this.issues.push({
                        type: 'Empty Content',
                        message: 'mcpPanel appears to be empty',
                        severity: 'high'
                    });
                }
            }
        });
        
        return panelInfo;
    }

    async testNavigation() {
        console.log('\n🧭 Testing navigation functionality...');
        
        const tabs = [
            { name: 'mcp', label: 'MCP' },
            { name: 'auth', label: 'AUTH' },
            { name: 'tools', label: 'TOOLS' },
            { name: 'monitor', label: 'MONITOR' },
            { name: 'business', label: 'REVENUE' },
            { name: 'strategy', label: 'STRATEGY' },
            { name: 'market', label: 'MARKET' }
        ];
        
        for (const tab of tabs) {
            try {
                console.log(`  Testing ${tab.label} tab...`);
                
                // Click the tab
                await this.page.evaluate((tabName) => {
                    const navItem = document.querySelector(`[onclick*="showPanel('${tabName}')"]`);
                    if (navItem) {
                        navItem.click();
                        return true;
                    }
                    return false;
                }, tab.name);
                
                // Wait for panel to show
                await this.page.waitForTimeout(500);
                
                // Check if correct panel is visible
                const panelVisibility = await this.page.evaluate((tabName) => {
                    const panelMap = {
                        'mcp': 'mcpPanel',
                        'auth': 'authPanel',
                        'tools': 'toolsPanel',
                        'monitor': 'monitorPanel',
                        'business': 'businessPanel',
                        'strategy': 'strategyPanel',
                        'market': 'marketPanel'
                    };
                    
                    const expectedPanel = panelMap[tabName];
                    const panel = document.getElementById(expectedPanel);
                    
                    if (!panel) return { error: `Panel ${expectedPanel} not found` };
                    
                    const style = window.getComputedStyle(panel);
                    return {
                        display: style.display,
                        visibility: style.visibility,
                        isVisible: style.display !== 'none' && style.visibility !== 'hidden'
                    };
                }, tab.name);
                
                if (panelVisibility.error) {
                    this.issues.push({
                        type: 'Navigation Error',
                        message: `${tab.label} tab: ${panelVisibility.error}`,
                        severity: 'high'
                    });
                    console.log(`    ❌ ${panelVisibility.error}`);
                } else if (!panelVisibility.isVisible) {
                    this.issues.push({
                        type: 'Navigation Issue',
                        message: `${tab.label} tab clicked but panel not visible (display: ${panelVisibility.display})`,
                        severity: 'medium'
                    });
                    console.log(`    ⚠️ Panel not visible after click`);
                } else {
                    console.log(`    ✅ Navigation works correctly`);
                }
                
            } catch (error) {
                this.issues.push({
                    type: 'Navigation Exception',
                    message: `Error testing ${tab.label} tab: ${error.message}`,
                    severity: 'high'
                });
                console.log(`    ❌ Exception: ${error.message}`);
            }
        }
    }

    async checkAuthPanel() {
        console.log('\n🔐 Checking authentication panel...');
        
        // Navigate to auth panel
        await this.page.evaluate(() => {
            const authTab = document.querySelector(`[onclick*="showPanel('auth')"]`);
            if (authTab) authTab.click();
        });
        
        await this.page.waitForTimeout(500);
        
        const authAnalysis = await this.page.evaluate(() => {
            const authPanel = document.getElementById('authPanel');
            if (!authPanel) return { error: 'Auth panel not found' };
            
            // Check for connection overview section
            const connectionOverview = authPanel.querySelector('.connection-overview') || 
                                     authPanel.querySelector('[class*="connection"]') ||
                                     authPanel.querySelector('[class*="overview"]');
            
            return {
                panelExists: true,
                hasConnectionOverview: !!connectionOverview,
                innerHTML: authPanel.innerHTML.substring(0, 500) + '...',
                sections: Array.from(authPanel.querySelectorAll('[class*="section"], [class*="container"], [class*="overview"]'))
                    .map(el => el.className)
            };
        });
        
        if (authAnalysis.error) {
            this.issues.push({
                type: 'Missing Panel',
                message: authAnalysis.error,
                severity: 'high'
            });
        } else if (!authAnalysis.hasConnectionOverview) {
            this.issues.push({
                type: 'Missing Feature',
                message: 'Authentication panel missing connection overview section',
                severity: 'medium'
            });
            console.log('⚠️ Connection overview section not found in auth panel');
        } else {
            console.log('✅ Authentication panel has connection overview');
        }
        
        console.log(`Auth panel sections found: ${authAnalysis.sections?.join(', ')}`);
        
        return authAnalysis;
    }

    async checkCSSIssues() {
        console.log('\n🎨 Checking CSS layout issues...');
        
        const cssIssues = await this.page.evaluate(() => {
            const issues = [];
            
            // Check for overlapping elements
            const panels = document.querySelectorAll('[id$="Panel"]');
            const visiblePanels = Array.from(panels).filter(panel => {
                const style = window.getComputedStyle(panel);
                return style.display !== 'none' && style.visibility !== 'hidden';
            });
            
            if (visiblePanels.length > 1) {
                issues.push({
                    type: 'Layout Overlap',
                    message: `Multiple panels visible simultaneously: ${visiblePanels.map(p => p.id).join(', ')}`,
                    severity: 'medium'
                });
            }
            
            // Check for duplicate IDs
            const allIds = Array.from(document.querySelectorAll('[id]')).map(el => el.id);
            const duplicateIds = allIds.filter((id, index) => allIds.indexOf(id) !== index);
            
            if (duplicateIds.length > 0) {
                issues.push({
                    type: 'HTML Validation',
                    message: `Duplicate IDs found: ${[...new Set(duplicateIds)].join(', ')}`,
                    severity: 'high'
                });
            }
            
            // Check for broken CSS (elements with 0 dimensions that should have content)
            const contentElements = document.querySelectorAll('.mcp-container, .auth-container, .tools-container');
            contentElements.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.width === 0 || rect.height === 0) {
                    issues.push({
                        type: 'CSS Layout',
                        message: `Element ${el.className} has zero dimensions`,
                        severity: 'medium'
                    });
                }
            });
            
            return issues;
        });
        
        cssIssues.forEach(issue => {
            this.issues.push(issue);
            console.log(`${issue.severity === 'high' ? '❌' : '⚠️'} ${issue.message}`);
        });
        
        if (cssIssues.length === 0) {
            console.log('✅ No major CSS layout issues detected');
        }
        
        return cssIssues;
    }

    async checkMCPContent() {
        console.log('\n⚡ Checking MCP panel content...');
        
        // Ensure MCP panel is active
        await this.page.evaluate(() => {
            const mcpTab = document.querySelector(`[onclick*="showPanel('mcp')"]`);
            if (mcpTab) mcpTab.click();
        });
        
        await this.page.waitForTimeout(500);
        
        const mcpAnalysis = await this.page.evaluate(() => {
            const mcpPanel = document.getElementById('mcpPanel');
            if (!mcpPanel) return { error: 'MCP panel not found' };
            
            const sections = {
                overview: mcpPanel.querySelector('.mcp-overview'),
                serverStatus: mcpPanel.querySelector('.server-status'),
                tools: mcpPanel.querySelector('.tools-section'),
                capabilities: mcpPanel.querySelector('.capabilities-section'),
                connections: mcpPanel.querySelector('.connections-section')
            };
            
            const sectionAnalysis = {};
            Object.entries(sections).forEach(([key, element]) => {
                sectionAnalysis[key] = {
                    exists: !!element,
                    visible: element ? window.getComputedStyle(element).display !== 'none' : false,
                    hasContent: element ? element.textContent.trim().length > 0 : false
                };
            });
            
            return {
                panelVisible: window.getComputedStyle(mcpPanel).display !== 'none',
                sections: sectionAnalysis,
                totalContent: mcpPanel.textContent.trim().length
            };
        });
        
        if (mcpAnalysis.error) {
            this.issues.push({
                type: 'Critical Error',
                message: mcpAnalysis.error,
                severity: 'high'
            });
        } else {
            console.log(`MCP panel visible: ${mcpAnalysis.panelVisible}`);
            console.log(`Total content length: ${mcpAnalysis.totalContent} characters`);
            
            Object.entries(mcpAnalysis.sections).forEach(([section, info]) => {
                const status = info.exists && info.visible && info.hasContent ? '✅' : 
                              info.exists && info.visible ? '⚠️' : '❌';
                console.log(`  ${status} ${section}: exists=${info.exists}, visible=${info.visible}, content=${info.hasContent}`);
                
                if (!info.exists) {
                    this.issues.push({
                        type: 'Missing Content',
                        message: `MCP panel missing ${section} section`,
                        severity: 'medium'
                    });
                }
            });
            
            if (mcpAnalysis.totalContent < 100) {
                this.issues.push({
                    type: 'Insufficient Content',
                    message: 'MCP panel appears to have very little content',
                    severity: 'medium'
                });
            }
        }
        
        return mcpAnalysis;
    }

    async generateReport() {
        console.log('\n📊 Generating comprehensive debugging report...');
        
        const report = {
            timestamp: new Date().toISOString(),
            url: this.url,
            summary: {
                totalErrors: this.errors.length,
                totalWarnings: this.warnings.length,
                totalIssues: this.issues.length,
                criticalIssues: this.issues.filter(i => i.severity === 'high').length
            },
            errors: this.errors,
            warnings: this.warnings,
            issues: this.issues.map(issue => ({
                ...issue,
                priority: this.getPriority(issue)
            })).sort((a, b) => b.priority - a.priority),
            recommendations: this.generateRecommendations()
        };
        
        // Save report to file
        const reportPath = 'D:\\Ultimate-MCP-Server\\web-interface-debug-report.json';
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`📋 Report saved to: ${reportPath}`);
        
        return report;
    }

    getPriority(issue) {
        const priorityMap = {
            'Critical Error': 10,
            'Missing Panel': 9,
            'Navigation Error': 8,
            'HTML Validation': 7,
            'Layout Conflict': 6,
            'Navigation Issue': 5,
            'Missing Feature': 4,
            'CSS Layout': 3,
            'Missing Content': 2,
            'Insufficient Content': 1
        };
        return priorityMap[issue.type] || 0;
    }

    generateRecommendations() {
        const recommendations = [];
        
        // Analyze issues and generate specific recommendations
        const criticalIssues = this.issues.filter(i => i.severity === 'high');
        const layoutIssues = this.issues.filter(i => i.type.includes('Layout'));
        const navigationIssues = this.issues.filter(i => i.type.includes('Navigation'));
        const contentIssues = this.issues.filter(i => i.type.includes('Content') || i.type.includes('Feature'));
        
        if (criticalIssues.length > 0) {
            recommendations.push({
                priority: 'HIGH',
                category: 'Critical Fixes',
                action: 'Address all critical errors immediately',
                details: criticalIssues.map(i => i.message)
            });
        }
        
        if (layoutIssues.length > 0) {
            recommendations.push({
                priority: 'MEDIUM',
                category: 'Layout Fixes',
                action: 'Resolve CSS and panel visibility conflicts',
                details: layoutIssues.map(i => i.message)
            });
        }
        
        if (navigationIssues.length > 0) {
            recommendations.push({
                priority: 'MEDIUM',
                category: 'Navigation Fixes',
                action: 'Fix tab switching and panel visibility',
                details: navigationIssues.map(i => i.message)
            });
        }
        
        if (contentIssues.length > 0) {
            recommendations.push({
                priority: 'LOW',
                category: 'Content Enhancement',
                action: 'Add missing sections and improve content',
                details: contentIssues.map(i => i.message)
            });
        }
        
        return recommendations;
    }

    async cleanup() {
        if (this.browser) {
            await this.browser.close();
        }
    }

    async run() {
        try {
            await this.init();
            await this.loadPage();
            
            // Run all debugging checks
            await this.checkPanelStructure();
            await this.testNavigation();
            await this.checkAuthPanel();
            await this.checkCSSIssues();
            await this.checkMCPContent();
            
            // Generate comprehensive report
            const report = await this.generateReport();
            
            console.log('\n🎯 DEBUGGING SUMMARY:');
            console.log(`Total Errors: ${report.summary.totalErrors}`);
            console.log(`Total Warnings: ${report.summary.totalWarnings}`);
            console.log(`Total Issues: ${report.summary.totalIssues}`);
            console.log(`Critical Issues: ${report.summary.criticalIssues}`);
            
            return report;
            
        } catch (error) {
            console.error('💥 Debugging failed:', error);
            throw error;
        } finally {
            await this.cleanup();
        }
    }
}

// Export for use
module.exports = WebInterfaceDebugger;

// If run directly
if (require.main === module) {
    const webDebugger = new WebInterfaceDebugger();
    webDebugger.run().catch(console.error);
}
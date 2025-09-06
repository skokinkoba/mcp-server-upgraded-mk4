const fs = require('fs');

class StaticWebAnalyzer {
    constructor() {
        this.filePath = 'D:\\Ultimate-MCP-Server\\web-ui.html';
        this.content = '';
        this.issues = [];
        this.warnings = [];
        this.analysis = {};
    }

    loadFile() {
        try {
            this.content = fs.readFileSync(this.filePath, 'utf8');
            console.log('✅ Loaded web-ui.html successfully');
        } catch (error) {
            console.error('❌ Failed to load web-ui.html:', error.message);
            throw error;
        }
    }

    analyzePanelStructure() {
        console.log('\n🏗️ Analyzing panel structure...');
        
        // Find all panel definitions
        const panelRegex = /<div\s+id="(\w+Panel)"/g;
        const panels = [];
        let match;
        while ((match = panelRegex.exec(this.content)) !== null) {
            panels.push(match[1]);
        }
        
        console.log(`Found panels: ${panels.join(', ')}`);
        
        // Check for required panels
        const expectedPanels = ['mcpPanel', 'authPanel', 'toolsPanel', 'monitorPanel', 'businessPanel', 'strategyPanel', 'marketPanel'];
        const missingPanels = expectedPanels.filter(panel => !panels.includes(panel));
        
        if (missingPanels.length > 0) {
            this.issues.push({
                type: 'Missing Panels',
                message: `Missing panels: ${missingPanels.join(', ')}`,
                severity: 'high'
            });
        }
        
        // Check dashboardPanel visibility
        const dashboardPanelMatch = this.content.match(/<div\s+id="dashboardPanel"[^>]*style="([^"]*)"[^>]*>/);
        if (dashboardPanelMatch) {
            const style = dashboardPanelMatch[1];
            if (!style.includes('display: none')) {
                this.issues.push({
                    type: 'Layout Conflict',
                    message: 'dashboardPanel should have display: none to prevent conflicts',
                    severity: 'medium'
                });
            } else {
                console.log('✅ dashboardPanel correctly hidden');
            }
        }
        
        this.analysis.panels = panels;
        return panels;
    }

    analyzeNavigation() {
        console.log('\n🧭 Analyzing navigation structure...');
        
        // Find navigation items
        const navRegex = /onclick="showPanel\('(\w+)'[^>]*>/g;
        const navItems = [];
        let match;
        while ((match = navRegex.exec(this.content)) !== null) {
            navItems.push(match[1]);
        }
        
        console.log(`Navigation items: ${navItems.join(', ')}`);
        
        // Check if navigation matches panels
        const panels = this.analysis.panels || [];
        const expectedNavItems = panels.map(panel => panel.replace('Panel', ''));
        const missingNavigation = expectedNavItems.filter(nav => !navItems.includes(nav));
        
        if (missingNavigation.length > 0) {
            this.issues.push({
                type: 'Navigation Mismatch',
                message: `Panels without navigation: ${missingNavigation.join(', ')}`,
                severity: 'medium'
            });
        }
        
        // Check for old 'dashboard' references
        if (navItems.includes('dashboard')) {
            this.warnings.push({
                type: 'Deprecated Navigation',
                message: 'Found reference to deprecated "dashboard" navigation - should be "mcp"'
            });
        }
        
        this.analysis.navigation = navItems;
        return navItems;
    }

    analyzeShowPanelFunction() {
        console.log('\n⚙️ Analyzing showPanel function...');
        
        // Extract showPanel function
        const functionMatch = this.content.match(/function showPanel\([\s\S]*?\n\s*}/);
        if (!functionMatch) {
            this.issues.push({
                type: 'Missing Function',
                message: 'showPanel function not found',
                severity: 'high'
            });
            return;
        }
        
        const functionCode = functionMatch[0];
        
        // Check for proper panel ID construction
        if (!functionCode.includes('panelName + \'Panel\'')) {
            this.issues.push({
                type: 'Function Logic',
                message: 'showPanel function may not be constructing panel IDs correctly',
                severity: 'medium'
            });
        }
        
        // Check for title updates
        if (!functionCode.includes('panelTitle')) {
            this.warnings.push({
                type: 'Missing Feature',
                message: 'showPanel function does not update panel title'
            });
        }
        
        console.log('✅ showPanel function found and analyzed');
    }

    analyzeAuthPanel() {
        console.log('\n🔐 Analyzing authentication panel...');
        
        // Find auth panel content
        const authPanelMatch = this.content.match(/<div\s+id="authPanel"[\s\S]*?(?=<div\s+id="\w+Panel"|$)/);
        if (!authPanelMatch) {
            this.issues.push({
                type: 'Missing Panel',
                message: 'authPanel not found',
                severity: 'high'
            });
            return;
        }
        
        const authContent = authPanelMatch[0];
        
        // Check for connection overview section
        const hasConnectionOverview = authContent.includes('connection-overview');
        if (!hasConnectionOverview) {
            this.issues.push({
                type: 'Missing Feature',
                message: 'Authentication panel missing connection overview section',
                severity: 'medium'
            });
            console.log('⚠️ Connection overview section not found in auth panel');
        } else {
            console.log('✅ Connection overview section found');
        }
        
        // Check for essential auth sections
        const authSections = {
            'connections-container': authContent.includes('connections-container'),
            'connections-header': authContent.includes('connections-header'),
            'connection-status': authContent.includes('connection-status')
        };
        
        Object.entries(authSections).forEach(([section, exists]) => {
            if (exists) {
                console.log(`✅ ${section} section found`);
            } else {
                this.warnings.push({
                    type: 'Missing Section',
                    message: `Auth panel missing ${section} section`
                });
                console.log(`⚠️ ${section} section not found`);
            }
        });
    }

    analyzeMCPPanel() {
        console.log('\n⚡ Analyzing MCP panel...');
        
        // Find MCP panel content
        const mcpPanelMatch = this.content.match(/<div\s+id="mcpPanel"[\s\S]*?(?=<div\s+id="\w+Panel"|$)/);
        if (!mcpPanelMatch) {
            this.issues.push({
                type: 'Missing Panel',
                message: 'mcpPanel not found',
                severity: 'high'
            });
            return;
        }
        
        const mcpContent = mcpPanelMatch[0];
        
        // Check for essential MCP sections
        const mcpSections = {
            'mcp-container': mcpContent.includes('mcp-container'),
            'mcp-overview': mcpContent.includes('mcp-overview'),
            'server-status': mcpContent.includes('server-status'),
            'tools-section': mcpContent.includes('tools-section'),
            'capabilities-section': mcpContent.includes('capabilities-section')
        };
        
        let hasContent = false;
        Object.entries(mcpSections).forEach(([section, exists]) => {
            if (exists) {
                console.log(`✅ ${section} section found`);
                hasContent = true;
            } else {
                this.warnings.push({
                    type: 'Missing Section',
                    message: `MCP panel missing ${section} section`
                });
                console.log(`⚠️ ${section} section not found`);
            }
        });
        
        if (!hasContent) {
            this.issues.push({
                type: 'Empty Panel',
                message: 'MCP panel appears to have no content',
                severity: 'high'
            });
        }
        
        // Check for proper display style
        const mcpDisplayMatch = mcpContent.match(/style="([^"]*)"/);
        if (mcpDisplayMatch && mcpDisplayMatch[1].includes('display: none')) {
            this.issues.push({
                type: 'Initial Visibility',
                message: 'MCP panel is initially hidden - should be visible by default',
                severity: 'medium'
            });
        }
    }

    analyzeCSSIssues() {
        console.log('\n🎨 Analyzing CSS issues...');
        
        // Check for duplicate CSS classes
        const cssClassRegex = /\.([a-zA-Z-_]+)\s*\{/g;
        const cssClasses = [];
        let match;
        while ((match = cssClassRegex.exec(this.content)) !== null) {
            cssClasses.push(match[1]);
        }
        
        // Find duplicates
        const duplicateClasses = cssClasses.filter((cls, index) => 
            cssClasses.indexOf(cls) !== index && cssClasses.indexOf(cls) !== cssClasses.lastIndexOf(cls)
        );
        
        if (duplicateClasses.length > 0) {
            this.warnings.push({
                type: 'Duplicate CSS',
                message: `Duplicate CSS classes found: ${[...new Set(duplicateClasses)].join(', ')}`
            });
        }
        
        // Check for unused CSS classes
        const htmlContent = this.content;
        const unusedClasses = cssClasses.filter(cls => {
            const classUsage = new RegExp(`class="[^"]*\\b${cls}\\b[^"]*"`);
            return !classUsage.test(htmlContent);
        });
        
        if (unusedClasses.length > 0) {
            console.log(`⚠️ Potentially unused CSS classes: ${unusedClasses.slice(0, 5).join(', ')}${unusedClasses.length > 5 ? '...' : ''}`);
        }
        
        console.log(`✅ Found ${cssClasses.length} CSS classes`);
    }

    generateReport() {
        console.log('\n📊 Generating static analysis report...');
        
        const report = {
            timestamp: new Date().toISOString(),
            analysis: 'Static Analysis of web-ui.html',
            summary: {
                totalIssues: this.issues.length,
                totalWarnings: this.warnings.length,
                criticalIssues: this.issues.filter(i => i.severity === 'high').length,
                mediumIssues: this.issues.filter(i => i.severity === 'medium').length
            },
            issues: this.issues.sort((a, b) => {
                const severityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
                return (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
            }),
            warnings: this.warnings,
            analysis: this.analysis,
            recommendations: this.generateRecommendations()
        };
        
        // Save report
        const reportPath = 'D:\\Ultimate-MCP-Server\\static-analysis-report.json';
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`📋 Report saved to: ${reportPath}`);
        
        return report;
    }

    generateRecommendations() {
        const recommendations = [];
        
        const criticalIssues = this.issues.filter(i => i.severity === 'high');
        const mediumIssues = this.issues.filter(i => i.severity === 'medium');
        
        if (criticalIssues.length > 0) {
            recommendations.push({
                priority: 'CRITICAL',
                title: 'Fix Critical Issues Immediately',
                actions: criticalIssues.map(issue => ({
                    problem: issue.message,
                    action: this.getRecommendedAction(issue)
                }))
            });
        }
        
        if (mediumIssues.length > 0) {
            recommendations.push({
                priority: 'HIGH',
                title: 'Address Medium Priority Issues',
                actions: mediumIssues.map(issue => ({
                    problem: issue.message,
                    action: this.getRecommendedAction(issue)
                }))
            });
        }
        
        // General recommendations based on analysis
        recommendations.push({
            priority: 'MEDIUM',
            title: 'Testing Recommendations',
            actions: [
                {
                    problem: 'Need to verify functionality in browser',
                    action: 'Test navigation between all tabs: MCP, AUTH, TOOLS, MONITOR, REVENUE, STRATEGY, MARKET'
                },
                {
                    problem: 'Layout consolidation effects unknown',
                    action: 'Verify MCP tab shows comprehensive content instead of scattered layout'
                },
                {
                    problem: 'Authentication integration needs verification',
                    action: 'Test authentication panel connection overview section'
                }
            ]
        });
        
        return recommendations;
    }

    getRecommendedAction(issue) {
        const actionMap = {
            'Missing Panels': 'Add missing panel definitions to HTML structure',
            'Layout Conflict': 'Set dashboardPanel style to "display: none"',
            'Navigation Mismatch': 'Add navigation items for panels without navigation',
            'Missing Function': 'Implement showPanel function with proper panel switching logic',
            'Function Logic': 'Fix panel ID construction in showPanel function',
            'Missing Panel': 'Add the missing panel with proper ID and structure',
            'Missing Feature': 'Implement the missing feature or section',
            'Empty Panel': 'Add content to the empty panel',
            'Initial Visibility': 'Set proper initial display state for panels'
        };
        
        return actionMap[issue.type] || 'Review and fix the identified issue';
    }

    run() {
        console.log('🔍 Starting static analysis of web interface...\n');
        
        this.loadFile();
        this.analyzePanelStructure();
        this.analyzeNavigation();
        this.analyzeShowPanelFunction();
        this.analyzeAuthPanel();
        this.analyzeMCPPanel();
        this.analyzeCSSIssues();
        
        const report = this.generateReport();
        
        console.log('\n🎯 STATIC ANALYSIS SUMMARY:');
        console.log(`Total Issues: ${report.summary.totalIssues}`);
        console.log(`Total Warnings: ${report.summary.totalWarnings}`);
        console.log(`Critical Issues: ${report.summary.criticalIssues}`);
        console.log(`Medium Issues: ${report.summary.mediumIssues}`);
        
        return report;
    }
}

// Export for use
module.exports = StaticWebAnalyzer;

// If run directly
if (require.main === module) {
    const analyzer = new StaticWebAnalyzer();
    analyzer.run();
}
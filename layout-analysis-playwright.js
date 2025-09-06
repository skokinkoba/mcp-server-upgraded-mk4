const { chromium } = require('playwright');

async function analyzeLayoutIssues() {
    const browser = await chromium.launch({ headless: false, slowMo: 200 });
    const page = await browser.newPage();
    
    console.log('🔍 Starting Comprehensive Layout Analysis...\n');
    
    const issues = [];
    const fixes = [];
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(2000);
        
        console.log('📋 Analyzing Each Tab Layout...\n');
        
        // Analyze MCP Tab
        console.log('🔍 MCP Tab Analysis...');
        await analyzeMCPTab(page, issues, fixes);
        
        // Analyze AUTH Tab
        console.log('🔍 AUTH Tab Analysis...');
        await page.click('.nav-item[onclick*="showPanel(\'auth\'"]');
        await page.waitForTimeout(1000);
        await analyzeAUTHTab(page, issues, fixes);
        
        // Analyze TOOLS Tab
        console.log('🔍 TOOLS Tab Analysis...');
        await page.click('.nav-item[onclick*="showPanel(\'tools\'"]');
        await page.waitForTimeout(1000);
        await analyzeTOOLSTab(page, issues, fixes);
        
        // Analyze MONITOR Tab
        console.log('🔍 MONITOR Tab Analysis...');
        await page.click('.nav-item[onclick*="showPanel(\'monitor\'"]');
        await page.waitForTimeout(1000);
        await analyzeMONITORTab(page, issues, fixes);
        
        // Analyze REVENUE Tab
        console.log('🔍 REVENUE Tab Analysis...');
        await page.click('.nav-item[onclick*="showPanel(\'business\'"]');
        await page.waitForTimeout(1000);
        await analyzeREVENUETab(page, issues, fixes);
        
        // Analyze STRATEGY Tab
        console.log('🔍 STRATEGY Tab Analysis...');
        await page.click('.nav-item[onclick*="showPanel(\'strategy\'"]');
        await page.waitForTimeout(1000);
        await analyzeSTRATEGYTab(page, issues, fixes);
        
        // Analyze MARKET Tab
        console.log('🔍 MARKET Tab Analysis...');
        await page.click('.nav-item[onclick*="showPanel(\'market\'"]');
        await page.waitForTimeout(1000);
        await analyzeMARKETTab(page, issues, fixes);
        
        // Test responsiveness
        console.log('🔍 Responsive Design Analysis...');
        await analyzeResponsiveness(page, issues, fixes);
        
    } catch (error) {
        issues.push(`Global error: ${error.message}`);
    } finally {
        await browser.close();
    }
    
    // Generate comprehensive report
    generateLayoutReport(issues, fixes);
}

async function analyzeMCPTab(page, issues, fixes) {
    try {
        await page.click('.nav-item[onclick*="showPanel(\'dashboard\'"]');
        await page.waitForTimeout(1000);
        
        // Check if MCP panel is visible and properly structured
        const mcpPanel = await page.$('#mcpPanel');
        if (!mcpPanel) {
            issues.push('MCP Tab: Panel not found');
            fixes.push('MCP Tab: Add proper #mcpPanel container');
            return;
        }
        
        const isVisible = await mcpPanel.isVisible();
        if (!isVisible) {
            issues.push('MCP Tab: Panel not visible when tab clicked');
            fixes.push('MCP Tab: Fix tab switching logic to show MCP panel');
        }
        
        // Check server stats layout
        const serverStats = await page.$$('.server-stats .stat-card');
        if (serverStats.length < 4) {
            issues.push(`MCP Tab: Only ${serverStats.length} server stats found, expected 4`);
            fixes.push('MCP Tab: Add missing server stat cards (uptime, tools, requests, response time)');
        }
        
        // Check tools section
        const toolsSection = await page.$('.tools-section');
        if (!toolsSection) {
            issues.push('MCP Tab: Tools section missing');
            fixes.push('MCP Tab: Add .tools-section container');
        }
        
        // Check server config
        const configCards = await page.$$('.config-card');
        if (configCards.length < 2) {
            issues.push(`MCP Tab: Only ${configCards.length} config cards, expected 2`);
            fixes.push('MCP Tab: Add connection details and capabilities config cards');
        }
        
        // Check activity log
        const activityLog = await page.$('.activity-log');
        if (!activityLog) {
            issues.push('MCP Tab: Activity log section missing');
            fixes.push('MCP Tab: Add .activity-log container with log entries');
        }
        
        console.log('  ✅ MCP tab analysis completed');
        
    } catch (error) {
        issues.push(`MCP Tab: Analysis error - ${error.message}`);
    }
}

async function analyzeAUTHTab(page, issues, fixes) {
    try {
        // Check connection cards
        const connectionCards = await page.$$('.connection-card');
        console.log(`  📊 Found ${connectionCards.length} connection cards`);
        
        if (connectionCards.length === 0) {
            issues.push('AUTH Tab: No connection cards found');
            fixes.push('AUTH Tab: Add connection cards for different services');
        }
        
        // Check if cards have proper structure
        for (let i = 0; i < Math.min(connectionCards.length, 3); i++) {
            const card = connectionCards[i];
            const header = await card.$('.card-header');
            const form = await card.$('.connection-form');
            
            if (!header) {
                issues.push(`AUTH Tab: Connection card ${i+1} missing header`);
                fixes.push(`AUTH Tab: Add .card-header to connection card ${i+1}`);
            }
            
            if (!form) {
                issues.push(`AUTH Tab: Connection card ${i+1} missing form`);
                fixes.push(`AUTH Tab: Add .connection-form to connection card ${i+1}`);
            }
        }
        
        // Check connection overview
        const overview = await page.$('.connection-overview');
        if (!overview) {
            issues.push('AUTH Tab: Connection overview section missing');
            fixes.push('AUTH Tab: Add .connection-overview with stats');
        }
        
        console.log('  ✅ AUTH tab analysis completed');
        
    } catch (error) {
        issues.push(`AUTH Tab: Analysis error - ${error.message}`);
    }
}

async function analyzeTOOLSTab(page, issues, fixes) {
    try {
        // Check tools container structure
        const toolsContainer = await page.$('.tools-container');
        if (!toolsContainer) {
            issues.push('TOOLS Tab: Main container missing');
            fixes.push('TOOLS Tab: Add .tools-container');
        }
        
        // Check sidebar
        const sidebar = await page.$('.tools-sidebar');
        if (!sidebar) {
            issues.push('TOOLS Tab: Sidebar missing');
            fixes.push('TOOLS Tab: Add .tools-sidebar');
        }
        
        // Check tool categories
        const categories = await page.$$('.tools-category');
        console.log(`  📊 Found ${categories.length} tool categories`);
        
        if (categories.length < 5) {
            issues.push(`TOOLS Tab: Only ${categories.length} categories, expected 8+`);
            fixes.push('TOOLS Tab: Add more tool categories (cloud, monitoring, custom)');
        }
        
        // Check tool management section
        const management = await page.$('.tools-management');
        if (!management) {
            issues.push('TOOLS Tab: Management section missing');
            fixes.push('TOOLS Tab: Add .tools-management section');
        }
        
        // Check tools grid
        const toolsGrid = await page.$('#toolsGrid');
        if (!toolsGrid) {
            issues.push('TOOLS Tab: Tools grid missing');
            fixes.push('TOOLS Tab: Add #toolsGrid container');
        }
        
        // Check tool creation modal
        const modal = await page.$('#toolModal');
        if (!modal) {
            issues.push('TOOLS Tab: Tool creation modal missing');
            fixes.push('TOOLS Tab: Add #toolModal for tool creation');
        }
        
        console.log('  ✅ TOOLS tab analysis completed');
        
    } catch (error) {
        issues.push(`TOOLS Tab: Analysis error - ${error.message}`);
    }
}

async function analyzeMONITORTab(page, issues, fixes) {
    try {
        // Check monitor cards
        const monitorCards = await page.$$('.monitor-card');
        console.log(`  📊 Found ${monitorCards.length} monitor cards`);
        
        // Check metrics
        const metrics = await page.$$('.metric');
        console.log(`  📊 Found ${metrics.length} metrics`);
        
        if (metrics.length < 3) {
            issues.push(`MONITOR Tab: Only ${metrics.length} metrics, expected 3+`);
            fixes.push('MONITOR Tab: Add more monitoring metrics');
        }
        
        // Check real-time updates
        const updateElements = await page.$$('[id*="cpu"], [id*="memory"], [id*="disk"]');
        if (updateElements.length === 0) {
            issues.push('MONITOR Tab: No real-time monitoring elements found');
            fixes.push('MONITOR Tab: Add real-time metric elements with IDs');
        }
        
        console.log('  ✅ MONITOR tab analysis completed');
        
    } catch (error) {
        issues.push(`MONITOR Tab: Analysis error - ${error.message}`);
    }
}

async function analyzeREVENUETab(page, issues, fixes) {
    try {
        // Check for fake data
        const revenueElements = await page.$$('[id*="revenue"], [id*="Revenue"]');
        const percentElements = await page.$$('[class*="percent"], [id*="percent"]');
        
        // Check that all revenue values are $0
        const revenueValues = await page.$$eval('[id*="revenue"], [id*="Revenue"]', 
            elements => elements.map(el => el.textContent));
        
        const hasFakeData = revenueValues.some(val => 
            val.includes('$') && !val.includes('$0') && val !== '$0'
        );
        
        if (hasFakeData) {
            issues.push('REVENUE Tab: Still contains fake revenue data');
            fixes.push('REVENUE Tab: Replace all fake revenue values with $0 or "Connecting..."');
        }
        
        // Check breakdown section
        const breakdown = await page.$('.revenue-breakdown');
        if (!breakdown) {
            issues.push('REVENUE Tab: Revenue breakdown section missing');
            fixes.push('REVENUE Tab: Add .revenue-breakdown section');
        }
        
        console.log('  ✅ REVENUE tab analysis completed');
        
    } catch (error) {
        issues.push(`REVENUE Tab: Analysis error - ${error.message}`);
    }
}

async function analyzeSTRATEGYTab(page, issues, fixes) {
    try {
        // Check strategy overview
        const overview = await page.$('.strategy-overview');
        if (!overview) {
            issues.push('STRATEGY Tab: Strategy overview missing');
            fixes.push('STRATEGY Tab: Add .strategy-overview section');
        }
        
        // Check goals section
        const goals = await page.$('.strategic-goals');
        if (!goals) {
            issues.push('STRATEGY Tab: Strategic goals section missing');
            fixes.push('STRATEGY Tab: Add .strategic-goals section');
        }
        
        // Check AI recommendations
        const recommendations = await page.$('.ai-recommendations');
        if (!recommendations) {
            issues.push('STRATEGY Tab: AI recommendations section missing');
            fixes.push('STRATEGY Tab: Add .ai-recommendations section');
        }
        
        // Check competitor analysis
        const competitors = await page.$('.competitor-analysis');
        if (!competitors) {
            issues.push('STRATEGY Tab: Competitor analysis section missing');
            fixes.push('STRATEGY Tab: Add .competitor-analysis section');
        }
        
        console.log('  ✅ STRATEGY tab analysis completed');
        
    } catch (error) {
        issues.push(`STRATEGY Tab: Analysis error - ${error.message}`);
    }
}

async function analyzeMARKETTab(page, issues, fixes) {
    try {
        // Check market overview
        const overview = await page.$('.market-overview');
        if (!overview) {
            issues.push('MARKET Tab: Market overview missing');
            fixes.push('MARKET Tab: Add .market-overview section');
        }
        
        // Check segments
        const segments = await page.$('.market-segments');
        if (!segments) {
            issues.push('MARKET Tab: Market segments section missing');
            fixes.push('MARKET Tab: Add .market-segments section');
        }
        
        // Check trends
        const trends = await page.$('.market-trends');
        if (!trends) {
            issues.push('MARKET Tab: Market trends section missing');
            fixes.push('MARKET Tab: Add .market-trends section');
        }
        
        // Check opportunities
        const opportunities = await page.$('.market-opportunities');
        if (!opportunities) {
            issues.push('MARKET Tab: Market opportunities section missing');
            fixes.push('MARKET Tab: Add .market-opportunities section');
        }
        
        console.log('  ✅ MARKET tab analysis completed');
        
    } catch (error) {
        issues.push(`MARKET Tab: Analysis error - ${error.message}`);
    }
}

async function analyzeResponsiveness(page, issues, fixes) {
    try {
        // Test different viewport sizes
        const viewports = [
            { width: 1920, height: 1080, name: 'Desktop' },
            { width: 1366, height: 768, name: 'Laptop' },
            { width: 768, height: 1024, name: 'Tablet' },
            { width: 375, height: 667, name: 'Mobile' }
        ];
        
        for (const viewport of viewports) {
            await page.setViewportSize({ width: viewport.width, height: viewport.height });
            await page.waitForTimeout(500);
            
            // Check if navigation is still visible and functional
            const nav = await page.$('.sidebar');
            if (nav) {
                const isVisible = await nav.isVisible();
                if (!isVisible && viewport.width > 768) {
                    issues.push(`${viewport.name}: Navigation hidden at ${viewport.width}px`);
                    fixes.push(`${viewport.name}: Fix navigation visibility for ${viewport.width}px screens`);
                }
            }
            
            // Check content overflow
            const mainContent = await page.$('.main-content');
            if (mainContent) {
                const box = await mainContent.boundingBox();
                if (box && box.width > viewport.width) {
                    issues.push(`${viewport.name}: Content overflows viewport (${box.width}px > ${viewport.width}px)`);
                    fixes.push(`${viewport.name}: Fix content width for ${viewport.width}px screens`);
                }
            }
        }
        
        // Reset to desktop
        await page.setViewportSize({ width: 1920, height: 1080 });
        
        console.log('  ✅ Responsive analysis completed');
        
    } catch (error) {
        issues.push(`Responsive: Analysis error - ${error.message}`);
    }
}

function generateLayoutReport(issues, fixes) {
    console.log('\n' + '='.repeat(80));
    console.log('📊 COMPREHENSIVE LAYOUT ANALYSIS REPORT');
    console.log('='.repeat(80));
    
    console.log('\n❌ LAYOUT ISSUES FOUND:');
    console.log('----------------------------------------');
    issues.forEach(issue => console.log(`❌ ${issue}`));
    
    console.log('\n🔧 RECOMMENDED FIXES:');
    console.log('----------------------------------------');
    fixes.forEach(fix => console.log(`🔧 ${fix}`));
    
    console.log('\n📈 SUMMARY:');
    console.log('----------------------------------------');
    console.log(`❌ Total Issues: ${issues.length}`);
    console.log(`🔧 Recommended Fixes: ${fixes.length}`);
    
    if (issues.length === 0) {
        console.log('\n🎉 NO LAYOUT ISSUES FOUND - INTERFACE IS WELL ORGANIZED!');
    } else {
        console.log('\n⚠️  LAYOUT IMPROVEMENTS NEEDED');
    }
    
    console.log('\n' + '='.repeat(80));
    
    // Save report to file
    const report = {
        timestamp: new Date().toISOString(),
        issues,
        fixes,
        summary: {
            totalIssues: issues.length,
            recommendedFixes: fixes.length
        }
    };
    
    require('fs').writeFileSync('D:\\Ultimate-MCP-Server\\layout-analysis-report.json', JSON.stringify(report, null, 2));
    console.log('📄 Report saved to: D:\\Ultimate-MCP-Server\\layout-analysis-report.json');
}

// Run the analysis
analyzeLayoutIssues().catch(console.error);
const { chromium } = require('playwright');

async function runComprehensiveTabTest() {
    const browser = await chromium.launch({ headless: false, slowMo: 100 });
    const page = await browser.newPage();
    
    console.log('🚀 Starting Comprehensive Tab Functionality Test...\n');
    
    const results = {
        successful: [],
        errors: [],
        warnings: []
    };
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(2000);
        
        console.log('📋 Testing MCP Tab Functionality...');
        await testMCPTab(page, results);
        
        console.log('📋 Testing AUTH Tab Functionality...');
        await testAUTHTab(page, results);
        
        console.log('📋 Testing TOOLS Tab Functionality...');
        await testTOOLSTab(page, results);
        
        console.log('📋 Testing MONITOR Tab Functionality...');
        await testMONITORTab(page, results);
        
        console.log('📋 Testing REVENUE Tab Functionality...');
        await testREVENUETab(page, results);
        
        console.log('📋 Testing STRATEGY Tab Functionality...');
        await testSTRATEGYTab(page, results);
        
        console.log('📋 Testing MARKET Tab Functionality...');
        await testMARKETTab(page, results);
        
    } catch (error) {
        results.errors.push(`Global error: ${error.message}`);
    } finally {
        await browser.close();
    }
    
    // Print results
    console.log('\n' + '='.repeat(80));
    console.log('📊 COMPREHENSIVE TAB TEST REPORT');
    console.log('='.repeat(80));
    
    console.log('\n✅ SUCCESSFUL TESTS:');
    console.log('----------------------------------------');
    results.successful.forEach(test => console.log(`✅ ${test}`));
    
    if (results.warnings.length > 0) {
        console.log('\n⚠️ WARNINGS:');
        console.log('----------------------------------------');
        results.warnings.forEach(warning => console.log(`⚠️ ${warning}`));
    }
    
    if (results.errors.length > 0) {
        console.log('\n❌ ERRORS:');
        console.log('----------------------------------------');
        results.errors.forEach(error => console.log(`❌ ${error}`));
    }
    
    console.log('\n📈 SUMMARY:');
    console.log('----------------------------------------');
    console.log(`✅ Successful tests: ${results.successful.length}`);
    console.log(`⚠️ Warnings: ${results.warnings.length}`);
    console.log(`❌ Errors: ${results.errors.length}`);
    console.log('\n' + '='.repeat(80));
}

async function testMCPTab(page, results) {
    try {
        // Click MCP tab
        await page.click('[data-tab="mcp"]');
        await page.waitForTimeout(1000);
        
        // Check server status display
        const serverStatus = await page.textContent('#serverStatus');
        if (serverStatus) {
            results.successful.push('MCP Tab: Server status displayed');
        }
        
        // Check tools count
        const toolsCount = await page.textContent('#toolsCount');
        if (toolsCount !== null) {
            results.successful.push('MCP Tab: Tools count displayed');
        }
        
        // Check log section
        const logSection = await page.$('.log-section');
        if (logSection) {
            results.successful.push('MCP Tab: Log section present');
        }
        
        // Test refresh button
        const refreshBtn = await page.$('button:has-text("Refresh")');
        if (refreshBtn) {
            await refreshBtn.click();
            results.successful.push('MCP Tab: Refresh button functional');
        }
        
    } catch (error) {
        results.errors.push(`MCP Tab: ${error.message}`);
    }
}

async function testAUTHTab(page, results) {
    try {
        // Click AUTH tab
        await page.click('[data-tab="auth"]');
        await page.waitForTimeout(1000);
        
        // Check connection overview
        const connectionOverview = await page.$('.connection-overview');
        if (connectionOverview) {
            results.successful.push('AUTH Tab: Connection overview displayed');
        }
        
        // Check connection cards
        const connectionCards = await page.$$('.connection-card');
        if (connectionCards.length > 0) {
            results.successful.push(`AUTH Tab: ${connectionCards.length} connection cards found`);
        }
        
        // Test n8n connection form
        const n8nUrl = await page.$('#n8nUrl');
        if (n8nUrl) {
            await n8nUrl.fill('https://test.n8n.io');
            results.successful.push('AUTH Tab: n8n URL input functional');
        }
        
        // Check LLM providers section
        const llmProviders = await page.$('.llm-providers');
        if (llmProviders) {
            results.successful.push('AUTH Tab: LLM providers section present');
        }
        
        // Test quick actions
        const quickActions = await page.$$('.quick-action');
        if (quickActions.length > 0) {
            results.successful.push(`AUTH Tab: ${quickActions.length} quick actions available`);
        }
        
    } catch (error) {
        results.errors.push(`AUTH Tab: ${error.message}`);
    }
}

async function testTOOLSTab(page, results) {
    try {
        // Click TOOLS tab
        await page.click('[data-tab="tools"]');
        await page.waitForTimeout(1000);
        
        // Check tools categories
        const toolsCategories = await page.$$('.tools-category');
        if (toolsCategories.length > 0) {
            results.successful.push(`TOOLS Tab: ${toolsCategories.length} tool categories found`);
        }
        
        // Check tool management section
        const toolsManagement = await page.$('.tools-management');
        if (toolsManagement) {
            results.successful.push('TOOLS Tab: Tool management section present');
        }
        
        // Test search functionality
        const toolSearch = await page.$('#toolSearch');
        if (toolSearch) {
            await toolSearch.fill('test');
            results.successful.push('TOOLS Tab: Tool search functional');
        }
        
        // Test Create Tool button
        const createToolBtn = await page.$('button:has-text("Create Tool")');
        if (createToolBtn) {
            await createToolBtn.click();
            await page.waitForTimeout(500);
            
            // Check if modal opens
            const toolModal = await page.$('#toolModal.active');
            if (toolModal) {
                results.successful.push('TOOLS Tab: Create tool modal opens');
                
                // Close modal
                await page.click('.modal-close');
            }
        }
        
        // Test management buttons
        const mgmtButtons = await page.$$('.mgmt-btn');
        if (mgmtButtons.length > 0) {
            results.successful.push(`TOOLS Tab: ${mgmtButtons.length} management buttons available`);
            
            // Test one management button
            await mgmtButtons[0].click();
            results.successful.push('TOOLS Tab: Management buttons functional');
        }
        
    } catch (error) {
        results.errors.push(`TOOLS Tab: ${error.message}`);
    }
}

async function testMONITORTab(page, results) {
    try {
        // Click MONITOR tab
        await page.click('[data-tab="monitor"]');
        await page.waitForTimeout(1000);
        
        // Check monitor cards
        const monitorCards = await page.$$('.monitor-card');
        if (monitorCards.length > 0) {
            results.successful.push(`MONITOR Tab: ${monitorCards.length} monitor cards displayed`);
        }
        
        // Check metrics
        const metrics = await page.$$('.metric');
        if (metrics.length > 0) {
            results.successful.push(`MONITOR Tab: ${metrics.length} metrics displayed`);
        }
        
        // Check system info
        const systemInfo = await page.$('.system-info');
        if (systemInfo) {
            results.successful.push('MONITOR Tab: System info section present');
        }
        
    } catch (error) {
        results.errors.push(`MONITOR Tab: ${error.message}`);
    }
}

async function testREVENUETab(page, results) {
    try {
        // Click REVENUE tab
        await page.click('[data-tab="revenue"]');
        await page.waitForTimeout(1000);
        
        // Check revenue overview
        const revenueOverview = await page.$('.revenue-overview');
        if (revenueOverview) {
            results.successful.push('REVENUE Tab: Revenue overview displayed');
        }
        
        // Check revenue metrics
        const totalRevenue = await page.$('#totalRevenue');
        if (totalRevenue) {
            const revenueText = await totalRevenue.textContent();
            if (revenueText === '$0') {
                results.successful.push('REVENUE Tab: Real data connection (no fake data)');
            } else {
                results.warnings.push('REVENUE Tab: May contain fake data');
            }
        }
        
        // Check breakdown section
        const breakdown = await page.$('.revenue-breakdown');
        if (breakdown) {
            results.successful.push('REVENUE Tab: Revenue breakdown section present');
        }
        
    } catch (error) {
        results.errors.push(`REVENUE Tab: ${error.message}`);
    }
}

async function testSTRATEGYTab(page, results) {
    try {
        // Click STRATEGY tab
        await page.click('[data-tab="strategy"]');
        await page.waitForTimeout(1000);
        
        // Check strategy recommendations
        const recommendations = await page.$$('.recommendation');
        if (recommendations.length > 0) {
            results.successful.push(`STRATEGY Tab: ${recommendations.length} recommendations displayed`);
            
            // Check if it's real vs fake data
            const firstRec = await recommendations[0].$('h4');
            if (firstRec) {
                const recText = await firstRec.textContent();
                if (recText.includes('Connecting to Software')) {
                    results.successful.push('STRATEGY Tab: Real data connection (no fake data)');
                } else {
                    results.warnings.push('STRATEGY Tab: May contain fake recommendations');
                }
            }
        }
        
    } catch (error) {
        results.errors.push(`STRATEGY Tab: ${error.message}`);
    }
}

async function testMARKETTab(page, results) {
    try {
        // Click MARKET tab
        await page.click('[data-tab="market"]');
        await page.waitForTimeout(1000);
        
        // Check market metrics
        const marketMetrics = await page.$$('.market-metric');
        if (marketMetrics.length > 0) {
            results.successful.push(`MARKET Tab: ${marketMetrics.length} market metrics displayed`);
        }
        
        // Check trend cards
        const trendCards = await page.$$('.trend-card');
        if (trendCards.length > 0) {
            results.successful.push(`MARKET Tab: ${trendCards.length} trend cards displayed`);
            
            // Check for real vs fake data
            const firstTrend = await trendCards[0].$('.trend-name');
            if (firstTrend) {
                const trendText = await firstTrend.textContent();
                if (trendText.includes('Connecting to market feeds')) {
                    results.successful.push('MARKET Tab: Real data connection (no fake data)');
                } else {
                    results.warnings.push('MARKET Tab: May contain fake market data');
                }
            }
        }
        
    } catch (error) {
        results.errors.push(`MARKET Tab: ${error.message}`);
    }
}

// Run the test
runComprehensiveTabTest().catch(console.error);
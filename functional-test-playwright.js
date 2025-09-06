const { chromium } = require('playwright');

async function testAllFunctionality() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('🧪 Starting Comprehensive Functionality Testing...\n');
    
    const issues = [];
    const fixes = [];
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('🔍 Testing MCP Tab Functionality...');
        await testMCPTab(page, issues, fixes);
        
        console.log('🔍 Testing Tab Navigation...');
        await testTabNavigation(page, issues, fixes);
        
        console.log('🔍 Testing Button Interactions...');
        await testButtonInteractions(page, issues, fixes);
        
        console.log('🔍 Testing Server Connections...');
        await testServerConnections(page, issues, fixes);
        
        console.log('🔍 Testing MCP Tools...');
        await testMCPTools(page, issues, fixes);
        
        console.log('🔍 Testing Forms and Inputs...');
        await testFormsAndInputs(page, issues, fixes);
        
    } catch (error) {
        issues.push(`Global error: ${error.message}`);
    } finally {
        await browser.close();
    }
    
    generateFunctionalReport(issues, fixes);
}

async function testMCPTab(page, issues, fixes) {
    try {
        // Check if MCP panel is visible by default
        const mcpPanel = await page.$('#mcpPanel');
        if (!mcpPanel) {
            issues.push('MCP Tab: #mcpPanel not found');
            fixes.push('MCP Tab: Create #mcpPanel container');
            return;
        }
        
        const isVisible = await mcpPanel.isVisible();
        if (!isVisible) {
            issues.push('MCP Tab: Panel not visible by default');
            fixes.push('MCP Tab: Set #mcpPanel to display: block by default');
        }
        
        // Test server status indicators
        const serverUptime = await page.$('#serverUptime');
        if (!serverUptime) {
            issues.push('MCP Tab: Server uptime element missing');
            fixes.push('MCP Tab: Add #serverUptime element');
        }
        
        // Test MCP tools section
        const toolsSection = await page.$('.tools-section');
        if (!toolsSection) {
            issues.push('MCP Tab: Tools section missing');
            fixes.push('MCP Tab: Add .tools-section with MCP tools list');
        }
        
        console.log('  ✅ MCP tab functionality tested');
        
    } catch (error) {
        issues.push(`MCP Tab: Test error - ${error.message}`);
    }
}

async function testTabNavigation(page, issues, fixes) {
    try {
        const tabs = ['auth', 'tools', 'monitor', 'business', 'strategy', 'market'];
        
        for (const tab of tabs) {
            // Click tab using text content instead of onclick attribute
            const navItem = await page.$(`xpath=//div[@class='nav-item' and @onclick and contains(@onclick, '${tab}')]`);
            if (!navItem) {
                issues.push(`Tab Navigation: ${tab} tab button not found`);
                fixes.push(`Tab Navigation: Add nav item for ${tab} tab`);
                continue;
            }
            
            await navItem.click();
            await page.waitForTimeout(500);
            
            // Check if corresponding panel is visible
            const panel = await page.$(`#${tab}Panel`);
            if (!panel) {
                issues.push(`Tab Navigation: ${tab}Panel not found`);
                fixes.push(`Tab Navigation: Create #${tab}Panel container`);
                continue;
            }
            
            const isVisible = await panel.isVisible();
            if (!isVisible) {
                issues.push(`Tab Navigation: ${tab}Panel not visible when tab clicked`);
                fixes.push(`Tab Navigation: Fix showPanel function for ${tab} tab`);
            }
            
            // Check if tab gets active class
            const hasActiveClass = await navItem.evaluate(el => el.classList.contains('active'));
            if (!hasActiveClass) {
                issues.push(`Tab Navigation: ${tab} tab doesn't get active class`);
                fixes.push(`Tab Navigation: Fix active class assignment for ${tab} tab`);
            }
        }
        
        // Return to MCP tab
        const mcpTab = await page.$(`xpath=//div[@class='nav-item' and @onclick and contains(@onclick, 'mcp')]`);
        if (mcpTab) {
            await mcpTab.click();
            await page.waitForTimeout(500);
        }
        
        console.log('  ✅ Tab navigation tested');
        
    } catch (error) {
        issues.push(`Tab Navigation: Test error - ${error.message}`);
    }
}

async function testButtonInteractions(page, issues, fixes) {
    try {
        // Test refresh button
        const refreshBtn = await page.$('[onclick="refreshData()"]');
        if (refreshBtn) {
            try {
                await refreshBtn.click();
                await page.waitForTimeout(1000);
                console.log('  ✅ Refresh button clicked successfully');
            } catch (error) {
                issues.push('Button Interactions: Refresh button error - ' + error.message);
                fixes.push('Button Interactions: Fix refreshData() function');
            }
        } else {
            issues.push('Button Interactions: Refresh button not found');
            fixes.push('Button Interactions: Add refresh button with onclick="refreshData()"');
        }
        
        // Test health check button
        const healthBtn = await page.$('[onclick="runHealthCheck()"]');
        if (healthBtn) {
            try {
                await healthBtn.click();
                await page.waitForTimeout(1000);
                console.log('  ✅ Health check button clicked successfully');
            } catch (error) {
                issues.push('Button Interactions: Health check button error - ' + error.message);
                fixes.push('Button Interactions: Fix runHealthCheck() function');
            }
        } else {
            issues.push('Button Interactions: Health check button not found');
            fixes.push('Button Interactions: Add health check button with onclick="runHealthCheck()"');
        }
        
        // Test MCP test button
        const mcpTestBtn = await page.$('[onclick="testMCP()"]');
        if (mcpTestBtn) {
            try {
                await mcpTestBtn.click();
                await page.waitForTimeout(1000);
                console.log('  ✅ Test MCP button clicked successfully');
            } catch (error) {
                issues.push('Button Interactions: Test MCP button error - ' + error.message);
                fixes.push('Button Interactions: Fix testMCP() function');
            }
        } else {
            issues.push('Button Interactions: Test MCP button not found');
            fixes.push('Button Interactions: Add test MCP button with onclick="testMCP()"');
        }
        
        console.log('  ✅ Button interactions tested');
        
    } catch (error) {
        issues.push(`Button Interactions: Test error - ${error.message}`);
    }
}

async function testServerConnections(page, issues, fixes) {
    try {
        // Check JavaScript console for errors
        const consoleMessages = [];
        page.on('console', message => {
            if (message.type() === 'error') {
                consoleMessages.push(message.text());
            }
        });
        
        await page.waitForTimeout(2000);
        
        if (consoleMessages.length > 0) {
            consoleMessages.forEach(msg => {
                issues.push(`Server Connection: JavaScript error - ${msg}`);
                fixes.push(`Server Connection: Fix JavaScript error: ${msg}`);
            });
        }
        
        // Test API endpoints
        const endpoints = [
            { url: 'http://localhost:8888/health', name: 'Health Check' },
            { url: 'http://localhost:8888/api/capabilities', name: 'API Capabilities' },
        ];
        
        for (const endpoint of endpoints) {
            try {
                const response = await page.evaluate(async (url) => {
                    const res = await fetch(url);
                    return { status: res.status, ok: res.ok };
                }, endpoint.url);
                
                if (!response.ok) {
                    issues.push(`Server Connection: ${endpoint.name} endpoint returning ${response.status}`);
                    fixes.push(`Server Connection: Fix ${endpoint.name} endpoint to return 200 OK`);
                }
            } catch (error) {
                issues.push(`Server Connection: ${endpoint.name} endpoint unreachable`);
                fixes.push(`Server Connection: Ensure ${endpoint.name} endpoint is available`);
            }
        }
        
        console.log('  ✅ Server connections tested');
        
    } catch (error) {
        issues.push(`Server Connection: Test error - ${error.message}`);
    }
}

async function testMCPTools(page, issues, fixes) {
    try {
        // Check if tools are loaded
        const toolsGrid = await page.$('#toolsGrid');
        if (!toolsGrid) {
            issues.push('MCP Tools: Tools grid not found');
            fixes.push('MCP Tools: Add #toolsGrid container');
            return;
        }
        
        const toolItems = await page.$$('#toolsGrid .tool-item');
        if (toolItems.length === 0) {
            issues.push('MCP Tools: No tools loaded in grid');
            fixes.push('MCP Tools: Load available MCP tools into grid');
        }
        
        // Check for tools loading function
        const hasLoadTools = await page.evaluate(() => {
            return typeof loadAvailableTools === 'function';
        });
        
        if (!hasLoadTools) {
            issues.push('MCP Tools: loadAvailableTools function missing');
            fixes.push('MCP Tools: Implement loadAvailableTools() function');
        } else {
            // Try to load tools
            try {
                await page.evaluate(() => loadAvailableTools());
                await page.waitForTimeout(1000);
                
                const updatedToolItems = await page.$$('#toolsGrid .tool-item');
                if (updatedToolItems.length === 0) {
                    issues.push('MCP Tools: loadAvailableTools() not populating tools');
                    fixes.push('MCP Tools: Fix loadAvailableTools() to properly fetch and display tools');
                }
            } catch (error) {
                issues.push('MCP Tools: loadAvailableTools() function error - ' + error.message);
                fixes.push('MCP Tools: Fix loadAvailableTools() function implementation');
            }
        }
        
        console.log('  ✅ MCP tools tested');
        
    } catch (error) {
        issues.push(`MCP Tools: Test error - ${error.message}`);
    }
}

async function testFormsAndInputs(page, issues, fixes) {
    try {
        // Test AUTH tab forms
        const authTab = await page.$(`xpath=//div[@class='nav-item' and @onclick and contains(@onclick, 'auth')]`);
        if (authTab) {
            await authTab.click();
            await page.waitForTimeout(500);
        }
        
        const connectionForms = await page.$$('.connection-form');
        if (connectionForms.length === 0) {
            issues.push('Forms: No connection forms found in AUTH tab');
            fixes.push('Forms: Add connection forms to AUTH tab');
        } else {
            for (let i = 0; i < Math.min(connectionForms.length, 3); i++) {
                const form = connectionForms[i];
                const inputs = await form.$$('input');
                const buttons = await form.$$('button');
                
                if (inputs.length === 0) {
                    issues.push(`Forms: Connection form ${i+1} has no inputs`);
                    fixes.push(`Forms: Add input fields to connection form ${i+1}`);
                }
                
                if (buttons.length === 0) {
                    issues.push(`Forms: Connection form ${i+1} has no buttons`);
                    fixes.push(`Forms: Add connect button to connection form ${i+1}`);
                }
                
                // Test button click if exists
                if (buttons.length > 0) {
                    try {
                        await buttons[0].click();
                        await page.waitForTimeout(500);
                    } catch (error) {
                        issues.push(`Forms: Connection form ${i+1} button error - ${error.message}`);
                        fixes.push(`Forms: Fix connection form ${i+1} button functionality`);
                    }
                }
            }
        }
        
        console.log('  ✅ Forms and inputs tested');
        
    } catch (error) {
        issues.push(`Forms: Test error - ${error.message}`);
    }
}

function generateFunctionalReport(issues, fixes) {
    console.log('\n' + '='.repeat(80));
    console.log('🧪 COMPREHENSIVE FUNCTIONALITY TEST REPORT');
    console.log('='.repeat(80));
    
    console.log('\n❌ FUNCTIONAL ISSUES FOUND:');
    console.log('----------------------------------------');
    if (issues.length === 0) {
        console.log('✅ No issues found - all functionality working!');
    } else {
        issues.forEach((issue, index) => console.log(`❌ ${index + 1}. ${issue}`));
    }
    
    console.log('\n🔧 REQUIRED FIXES:');
    console.log('----------------------------------------');
    if (fixes.length === 0) {
        console.log('✅ No fixes needed!');
    } else {
        fixes.forEach((fix, index) => console.log(`🔧 ${index + 1}. ${fix}`));
    }
    
    console.log('\n📊 SUMMARY:');
    console.log('----------------------------------------');
    console.log(`❌ Total Issues: ${issues.length}`);
    console.log(`🔧 Required Fixes: ${fixes.length}`);
    
    if (issues.length === 0) {
        console.log('\n🎉 ALL FUNCTIONALITY WORKING PERFECTLY!');
    } else {
        console.log('\n⚠️  FUNCTIONALITY NEEDS FIXES');
    }
    
    console.log('\n' + '='.repeat(80));
    
    // Save detailed report
    const report = {
        timestamp: new Date().toISOString(),
        totalIssues: issues.length,
        totalFixes: fixes.length,
        issues,
        fixes,
        status: issues.length === 0 ? 'FULLY_FUNCTIONAL' : 'NEEDS_FIXES'
    };
    
    require('fs').writeFileSync('D:\\Ultimate-MCP-Server\\functionality-test-report.json', JSON.stringify(report, null, 2));
    console.log('📄 Detailed report saved to: D:\\Ultimate-MCP-Server\\functionality-test-report.json');
}

// Run the functionality tests
testAllFunctionality().catch(console.error);
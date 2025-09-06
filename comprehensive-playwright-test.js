const { chromium } = require('playwright');

async function comprehensivePlaywrightTest() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('🎭 COMPREHENSIVE PLAYWRIGHT TESTING - NEVER STOPPING');
    
    const issues = [];
    const fixes = [];
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('\n1️⃣ PLAYWRIGHT: Testing ALL tool interactions...');
        const toolCards = await page.$$('.tool-card');
        console.log(`Found ${toolCards.length} tool cards`);
        
        for (let i = 0; i < Math.min(6, toolCards.length); i++) {
            const card = toolCards[i];
            const isVisible = await card.isVisible();
            
            if (isVisible) {
                const toolName = await card.$eval('.tool-card-title', el => el.textContent).catch(() => 'Unknown');
                console.log(`   Testing tool ${i+1}: ${toolName}`);
                
                // Test hover effect
                await card.hover();
                await page.waitForTimeout(500);
                
                // Test click
                await card.click();
                await page.waitForTimeout(500);
                
                // Check if it gets selected
                const hasSelectedClass = await card.evaluate(el => el.classList.contains('selected'));
                if (!hasSelectedClass) {
                    issues.push(`Tool ${toolName} doesn't get selected when clicked`);
                    fixes.push(`Add selection logic to tool ${toolName}`);
                }
                
                console.log(`      Hover: ✅, Click: ✅, Selected: ${hasSelectedClass ? '✅' : '❌'}`);
            } else {
                issues.push(`Tool card ${i+1} is not visible`);
                fixes.push(`Fix visibility for tool card ${i+1}`);
            }
        }
        
        console.log('\n2️⃣ PLAYWRIGHT: Testing button feedback...');
        const buttons = [
            { selector: '[onclick="refreshData()"]', name: 'REFRESH' },
            { selector: '[onclick="runHealthCheck()"]', name: 'HEALTH' },
            { selector: '[onclick="viewServerLogs()"]', name: 'VIEW LOGS' }
        ];
        
        for (const button of buttons) {
            console.log(`   Testing ${button.name} button...`);
            const btn = await page.$(button.selector);
            
            if (btn) {
                const initialLogCount = await page.$$eval('.log-entry', entries => entries.length);
                
                await btn.click();
                await page.waitForTimeout(2000);
                
                const afterLogCount = await page.$$eval('.log-entry', entries => entries.length);
                
                if (afterLogCount > initialLogCount) {
                    console.log(`      ${button.name}: ✅ Added ${afterLogCount - initialLogCount} log entries`);
                } else {
                    issues.push(`${button.name} button produces no visible feedback`);
                    fixes.push(`Add log entry for ${button.name} button click`);
                    console.log(`      ${button.name}: ❌ No log feedback`);
                }
            } else {
                issues.push(`${button.name} button not found`);
                fixes.push(`Add ${button.name} button to interface`);
            }
        }
        
        console.log('\n3️⃣ PLAYWRIGHT: Testing tab navigation...');
        const tabs = ['auth', 'tools', 'monitor', 'business', 'strategy', 'market'];
        
        for (const tab of tabs) {
            console.log(`   Testing ${tab.toUpperCase()} tab...`);
            const tabButton = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, '${tab}')]`);
            
            if (tabButton) {
                await tabButton.click();
                await page.waitForTimeout(1000);
                
                const panel = await page.$(`#${tab}Panel`);
                const isPanelVisible = panel ? await panel.isVisible() : false;
                
                console.log(`      Tab switch: ${isPanelVisible ? '✅' : '❌'}`);
                
                if (!isPanelVisible) {
                    issues.push(`${tab} tab panel not visible after click`);
                    fixes.push(`Fix ${tab} panel visibility`);
                }
            } else {
                issues.push(`${tab} tab button not found`);
                fixes.push(`Fix ${tab} tab selector`);
            }
        }
        
        // Return to MCP tab
        const mcpTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'mcp')]`);
        if (mcpTab) {
            await mcpTab.click();
            await page.waitForTimeout(1000);
        }
        
        console.log('\n4️⃣ PLAYWRIGHT: Testing real-time updates...');
        const uptimeElement = await page.$('#serverUptime');
        if (uptimeElement) {
            const uptime1 = await uptimeElement.textContent();
            await page.waitForTimeout(5000);
            const uptime2 = await uptimeElement.textContent();
            
            if (uptime1 !== uptime2) {
                console.log(`   Uptime updates: ✅ (${uptime1} → ${uptime2})`);
            } else {
                issues.push('Server uptime not updating');
                fixes.push('Fix uptime update interval');
                console.log(`   Uptime updates: ❌ (static at ${uptime1})`);
            }
        }
        
        console.log('\n5️⃣ PLAYWRIGHT: Testing error handling...');
        const consoleErrors = [];
        page.on('console', message => {
            if (message.type() === 'error') {
                consoleErrors.push(message.text());
            }
        });
        
        // Trigger some actions to check for errors
        await page.click('[onclick="refreshData()"]');
        await page.waitForTimeout(2000);
        
        if (consoleErrors.length > 0) {
            consoleErrors.forEach(error => {
                issues.push(`JavaScript error: ${error}`);
                fixes.push(`Fix JavaScript error: ${error}`);
            });
            console.log(`   Console errors: ❌ (${consoleErrors.length} found)`);
        } else {
            console.log(`   Console errors: ✅ (none found)`);
        }
        
        console.log('\n6️⃣ PLAYWRIGHT: Testing network requests...');
        let networkRequests = 0;
        let networkErrors = 0;
        
        page.on('request', request => networkRequests++);
        page.on('response', response => {
            if (!response.ok() && response.url().includes('localhost:8888')) {
                networkErrors++;
                issues.push(`Network error: ${response.status()} ${response.url()}`);
                fixes.push(`Fix ${response.status()} error for ${response.url()}`);
            }
        });
        
        await page.click('[onclick="runHealthCheck()"]');
        await page.waitForTimeout(3000);
        
        console.log(`   Network requests: ${networkRequests}, Errors: ${networkErrors}`);
        
        console.log('\n7️⃣ PLAYWRIGHT: Taking final screenshots...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\playwright-final-test.png', 
            fullPage: true 
        });
        
        // Test each tab screenshot
        for (const tab of ['auth', 'tools', 'monitor']) {
            const tabBtn = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, '${tab}')]`);
            if (tabBtn) {
                await tabBtn.click();
                await page.waitForTimeout(1000);
                await page.screenshot({ 
                    path: `D:\\Ultimate-MCP-Server\\playwright-${tab}-tab.png`, 
                    fullPage: false 
                });
            }
        }
        
        // Back to MCP
        const mcpTabFinal = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'mcp')]`);
        if (mcpTabFinal) {
            await mcpTabFinal.click();
            await page.waitForTimeout(1000);
        }
        
    } catch (error) {
        issues.push(`Playwright test error: ${error.message}`);
        fixes.push(`Fix Playwright test error: ${error.message}`);
    }
    
    // Generate comprehensive report
    console.log('\n' + '='.repeat(80));
    console.log('🎭 PLAYWRIGHT COMPREHENSIVE TEST RESULTS');
    console.log('='.repeat(80));
    
    console.log(`\n❌ ISSUES FOUND (${issues.length}):`);
    issues.forEach((issue, i) => console.log(`   ${i+1}. ${issue}`));
    
    console.log(`\n🔧 FIXES NEEDED (${fixes.length}):`);
    fixes.forEach((fix, i) => console.log(`   ${i+1}. ${fix}`));
    
    console.log(`\n📊 SUMMARY:`);
    console.log(`   Total Issues: ${issues.length}`);
    console.log(`   Status: ${issues.length === 0 ? 'FULLY FUNCTIONAL' : 'NEEDS WORK'}`);
    
    // Keep browser open for inspection
    console.log('\n🎭 PLAYWRIGHT: Keeping browser open for 15 seconds...');
    await page.waitForTimeout(15000);
    
    await browser.close();
    
    return { issues, fixes, totalIssues: issues.length };
}

comprehensivePlaywrightTest().catch(console.error);
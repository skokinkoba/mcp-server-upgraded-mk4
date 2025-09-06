const { chromium } = require('playwright');

async function comprehensiveRealityCheck() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🔍 COMPREHENSIVE REALITY CHECK - WHAT\'S ACTUALLY BROKEN?');
    
    const issues = [];
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(5000);
        
        console.log('\n1️⃣ CHECKING ACTUAL USER EXPERIENCE...');
        
        // Check if tools are actually visible to user
        console.log('Tools section:');
        const toolsVisible = await page.isVisible('#toolsGrid');
        console.log(`   Tools grid visible: ${toolsVisible}`);
        
        const toolCards = await page.$$('.tool-card');
        const toolItems = await page.$$('.tool-item');
        console.log(`   Tool cards: ${toolCards.length}`);
        console.log(`   Tool items: ${toolItems.length}`);
        
        // Check if user can see the tools
        if (toolCards.length > 0) {
            const firstToolVisible = await toolCards[0].isVisible();
            const firstToolText = await toolCards[0].textContent();
            console.log(`   First tool visible: ${firstToolVisible}`);
            console.log(`   First tool text: "${firstToolText.substring(0, 30)}..."`);
        }
        
        console.log('\n2️⃣ TESTING ACTUAL BUTTON CLICKS...');
        
        // Test bottom buttons one by one
        const bottomButtons = await page.$$('.bottom-action');
        console.log(`   Found ${bottomButtons.length} bottom buttons`);
        
        for (let i = 0; i < bottomButtons.length; i++) {
            const btn = bottomButtons[i];
            const text = await btn.textContent();
            const onclick = await btn.getAttribute('onclick');
            
            console.log(`\n   Button ${i+1}: "${text.trim()}" -> ${onclick}`);
            
            try {
                await btn.click();
                await page.waitForTimeout(2000);
                console.log(`      ✅ Clicked successfully`);
            } catch (error) {
                console.log(`      ❌ Click failed: ${error.message}`);
                issues.push(`Button "${text.trim()}" click failed: ${error.message}`);
            }
        }
        
        console.log('\n3️⃣ CHECKING VISUAL FEEDBACK...');
        
        // Check if clicking buttons produces any visible changes
        const initialLogCount = await page.$$eval('.log-entry', entries => entries.length);
        console.log(`   Initial log entries: ${initialLogCount}`);
        
        // Click refresh and see if anything changes
        const refreshBtn = await page.$('[onclick="refreshData()"]');
        if (refreshBtn) {
            await refreshBtn.click();
            await page.waitForTimeout(3000);
            
            const afterRefreshLogCount = await page.$$eval('.log-entry', entries => entries.length);
            console.log(`   Log entries after refresh: ${afterRefreshLogCount}`);
            
            if (afterRefreshLogCount <= initialLogCount) {
                issues.push('Refresh button produces no visible feedback');
            }
        }
        
        console.log('\n4️⃣ CHECKING ERROR CONSOLE...');
        
        const consoleErrors = [];
        page.on('console', message => {
            if (message.type() === 'error') {
                consoleErrors.push(message.text());
            }
        });
        
        await page.waitForTimeout(3000);
        
        if (consoleErrors.length > 0) {
            console.log('   JavaScript errors found:');
            consoleErrors.forEach(err => {
                console.log(`      ❌ ${err}`);
                issues.push(`JavaScript error: ${err}`);
            });
        } else {
            console.log('   ✅ No JavaScript errors');
        }
        
        console.log('\n5️⃣ CHECKING NETWORK REQUESTS...');
        
        let networkRequests = 0;
        let networkErrors = 0;
        
        page.on('request', request => {
            networkRequests++;
        });
        
        page.on('response', response => {
            if (!response.ok()) {
                networkErrors++;
                console.log(`      ❌ ${response.status()} ${response.url()}`);
                issues.push(`Network error: ${response.status()} ${response.url()}`);
            }
        });
        
        // Trigger some actions to test network
        const healthBtn = await page.$('[onclick="runHealthCheck()"]');
        if (healthBtn) {
            await healthBtn.click();
            await page.waitForTimeout(3000);
        }
        
        console.log(`   Network requests made: ${networkRequests}`);
        console.log(`   Network errors: ${networkErrors}`);
        
        console.log('\n6️⃣ CHECKING TAB SWITCHING...');
        
        // Test switching to other tabs
        const authTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'auth')]`);
        if (authTab) {
            await authTab.click();
            await page.waitForTimeout(2000);
            
            const authPanelVisible = await page.isVisible('#authPanel');
            console.log(`   AUTH tab switch: ${authPanelVisible ? 'SUCCESS' : 'FAILED'}`);
            
            if (!authPanelVisible) {
                issues.push('AUTH tab not showing after click');
            }
            
            // Switch back to MCP
            const mcpTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'mcp')]`);
            if (mcpTab) {
                await mcpTab.click();
                await page.waitForTimeout(2000);
            }
        }
        
        console.log('\n7️⃣ CHECKING REAL-TIME UPDATES...');
        
        const uptimeElement = await page.$('#serverUptime');
        if (uptimeElement) {
            const uptime1 = await uptimeElement.textContent();
            await page.waitForTimeout(5000);
            const uptime2 = await uptimeElement.textContent();
            
            console.log(`   Uptime updating: ${uptime1 !== uptime2 ? 'YES' : 'NO'}`);
            console.log(`   ${uptime1} -> ${uptime2}`);
            
            if (uptime1 === uptime2) {
                issues.push('Uptime not updating in real-time');
            }
        }
        
    } catch (error) {
        console.log(`❌ Test error: ${error.message}`);
        issues.push(`Test error: ${error.message}`);
    } finally {
        console.log('\n📋 COMPREHENSIVE REALITY CHECK RESULTS:');
        console.log('='.repeat(60));
        
        if (issues.length === 0) {
            console.log('🎉 EVERYTHING IS ACTUALLY WORKING!');
        } else {
            console.log(`❌ FOUND ${issues.length} REAL ISSUES:`);
            issues.forEach((issue, i) => {
                console.log(`   ${i+1}. ${issue}`);
            });
        }
        
        console.log('\n⏳ Keeping browser open for 15 seconds for manual inspection...');
        await page.waitForTimeout(15000);
        await browser.close();
    }
}

comprehensiveRealityCheck().catch(console.error);
const { chromium } = require('playwright');

async function thoroughMCPTest() {
    const browser = await chromium.launch({ headless: false, slowMo: 2000 });
    const page = await browser.newPage();
    
    console.log('🕐 TAKING TIME FOR THOROUGH MCP TAB TESTING\n');
    console.log('Testing each element carefully and methodically...\n');
    
    const issues = [];
    
    try {
        console.log('⏳ Loading page and waiting for full initialization...');
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(5000); // Give it time to fully load
        
        console.log('\n1️⃣ DETAILED MCP PANEL INSPECTION');
        console.log('='.repeat(50));
        
        // Check MCP panel exists and is visible
        const mcpPanel = await page.$('#mcpPanel');
        if (!mcpPanel) {
            issues.push('Critical: #mcpPanel not found');
            console.log('❌ #mcpPanel not found - MAJOR ISSUE');
        } else {
            const isVisible = await mcpPanel.isVisible();
            console.log(`✅ #mcpPanel found and ${isVisible ? 'visible' : 'hidden'}`);
            if (!isVisible) issues.push('MCP panel hidden by default');
        }
        
        console.log('\n2️⃣ SERVER UPTIME TESTING');
        console.log('='.repeat(50));
        
        const uptimeElement = await page.$('#serverUptime');
        if (!uptimeElement) {
            issues.push('Server uptime element missing');
            console.log('❌ #serverUptime element not found');
        } else {
            const initialUptime = await uptimeElement.textContent();
            console.log(`📊 Initial uptime: "${initialUptime}"`);
            
            // Wait and check if it updates
            console.log('⏳ Waiting 5 seconds to check if uptime updates...');
            await page.waitForTimeout(5000);
            const updatedUptime = await uptimeElement.textContent();
            console.log(`📊 Updated uptime: "${updatedUptime}"`);
            
            if (initialUptime === updatedUptime) {
                issues.push('Server uptime not updating');
                console.log('❌ Uptime is static - not updating');
            } else {
                console.log('✅ Uptime is updating correctly');
            }
        }
        
        console.log('\n3️⃣ TOOLS SECTION DEEP DIVE');
        console.log('='.repeat(50));
        
        // Check tools grid
        const toolsGrid = await page.$('#toolsGrid');
        if (!toolsGrid) {
            issues.push('Tools grid container missing');
            console.log('❌ #toolsGrid not found');
        } else {
            console.log('✅ #toolsGrid found');
            
            // Wait a bit more for tools to load
            console.log('⏳ Waiting for tools to fully load...');
            await page.waitForTimeout(3000);
            
            const toolItems = await page.$$('#toolsGrid .tool-item');
            console.log(`📊 Found ${toolItems.length} tool items`);
            
            if (toolItems.length === 0) {
                issues.push('No tools loaded in grid');
                console.log('❌ No tools found - checking HTML content...');
                
                const gridHTML = await page.$eval('#toolsGrid', el => el.innerHTML);
                console.log(`📄 Grid HTML (first 300 chars): ${gridHTML.substring(0, 300)}...`);
            } else {
                console.log('✅ Tools are present, checking details...');
                
                // Test first 3 tools in detail
                for (let i = 0; i < Math.min(3, toolItems.length); i++) {
                    const tool = toolItems[i];
                    
                    const toolName = await tool.$('.tool-name');
                    const toolDesc = await tool.$('.tool-desc'); 
                    const toolStatus = await tool.$('.tool-status');
                    
                    const nameText = toolName ? await toolName.textContent() : 'MISSING';
                    const descText = toolDesc ? await toolDesc.textContent() : 'MISSING';
                    const statusText = toolStatus ? await toolStatus.textContent() : 'MISSING';
                    
                    console.log(`   Tool ${i+1}:`);
                    console.log(`     Name: "${nameText}"`);
                    console.log(`     Desc: "${descText}"`);
                    console.log(`     Status: "${statusText}"`);
                    
                    if (!toolName) issues.push(`Tool ${i+1} missing name`);
                    if (!toolDesc) issues.push(`Tool ${i+1} missing description`);
                    if (!toolStatus) issues.push(`Tool ${i+1} missing status`);
                }
            }
        }
        
        console.log('\n4️⃣ BUTTON FUNCTIONALITY TESTING');
        console.log('='.repeat(50));
        
        // Test the reload tools button
        const reloadBtn = await page.$('[onclick="loadMCPTools()"]');
        if (!reloadBtn) {
            issues.push('Reload tools button not found');
            console.log('❌ Reload tools button not found');
        } else {
            console.log('✅ Reload tools button found');
            console.log('⏳ Testing button click...');
            
            const toolsBeforeClick = await page.$$('#toolsGrid .tool-item');
            console.log(`📊 Tools before click: ${toolsBeforeClick.length}`);
            
            try {
                await reloadBtn.click();
                console.log('✅ Button clicked successfully');
                
                await page.waitForTimeout(3000); // Wait for reload
                
                const toolsAfterClick = await page.$$('#toolsGrid .tool-item');
                console.log(`📊 Tools after click: ${toolsAfterClick.length}`);
                
                if (toolsAfterClick.length === 0) {
                    issues.push('Button click caused tools to disappear');
                    console.log('❌ Tools disappeared after button click');
                } else {
                    console.log('✅ Button click maintained tools');
                }
            } catch (error) {
                issues.push('Button click failed: ' + error.message);
                console.log(`❌ Button click error: ${error.message}`);
            }
        }
        
        console.log('\n5️⃣ SERVER STATISTICS CARDS');
        console.log('='.repeat(50));
        
        const serverStats = await page.$('.server-stats');
        if (!serverStats) {
            issues.push('Server stats section missing');
            console.log('❌ .server-stats not found');
        } else {
            const statCards = await page.$$('.server-stats .stat-card');
            console.log(`📊 Found ${statCards.length} stat cards`);
            
            for (let i = 0; i < statCards.length; i++) {
                const card = statCards[i];
                const value = await card.$('.stat-value');
                const label = await card.$('.stat-label');
                
                const valueText = value ? await value.textContent() : 'MISSING';
                const labelText = label ? await label.textContent() : 'MISSING';
                
                console.log(`   Stat Card ${i+1}: "${labelText}" = "${valueText}"`);
                
                if (!value || !valueText.trim()) {
                    issues.push(`Stat card ${i+1} has empty value`);
                }
            }
        }
        
        console.log('\n6️⃣ TAB NAVIGATION TESTING');
        console.log('='.repeat(50));
        
        // Test switching to AUTH tab
        console.log('Testing switch to AUTH tab...');
        const authTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'auth')]`);
        if (!authTab) {
            issues.push('AUTH tab button not found');
            console.log('❌ AUTH tab button not found');
        } else {
            await authTab.click();
            await page.waitForTimeout(2000);
            
            const authPanel = await page.$('#authPanel');
            const authVisible = authPanel ? await authPanel.isVisible() : false;
            console.log(`📊 AUTH panel visible after tab click: ${authVisible}`);
            
            if (!authVisible) {
                issues.push('AUTH tab switch failed');
            }
            
            // Switch back to MCP
            console.log('Switching back to MCP tab...');
            const mcpTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'mcp')]`);
            if (mcpTab) {
                await mcpTab.click();
                await page.waitForTimeout(2000);
                
                const mcpVisible = await page.$eval('#mcpPanel', el => el.style.display !== 'none');
                console.log(`📊 MCP panel visible after return: ${mcpVisible}`);
                
                if (!mcpVisible) {
                    issues.push('MCP tab return failed');
                }
            }
        }
        
        console.log('\n7️⃣ ACTIVITY LOG CHECK');
        console.log('='.repeat(50));
        
        const activityLog = await page.$('.activity-log');
        if (!activityLog) {
            issues.push('Activity log section missing');
            console.log('❌ .activity-log not found');
        } else {
            const logEntries = await page.$$('.activity-log .log-entry');
            console.log(`📊 Found ${logEntries.length} log entries`);
            
            if (logEntries.length === 0) {
                issues.push('No log entries found');
            } else {
                for (let i = 0; i < Math.min(3, logEntries.length); i++) {
                    const entry = logEntries[i];
                    const text = await entry.textContent();
                    console.log(`   Log ${i+1}: "${text.substring(0, 50)}..."`);
                }
            }
        }
        
        console.log('\n8️⃣ TAKING FINAL SCREENSHOT');
        console.log('='.repeat(50));
        
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\thorough-test-screenshot.png', 
            fullPage: true 
        });
        console.log('✅ Screenshot saved: thorough-test-screenshot.png');
        
    } catch (error) {
        issues.push(`Test execution error: ${error.message}`);
        console.log(`❌ Test error: ${error.message}`);
    } finally {
        console.log('\n📋 KEEPING BROWSER OPEN FOR 10 SECONDS FOR MANUAL INSPECTION...');
        await page.waitForTimeout(10000);
        await browser.close();
    }
    
    // Final report
    console.log('\n' + '='.repeat(80));
    console.log('🔍 THOROUGH MCP TAB TEST RESULTS');
    console.log('='.repeat(80));
    
    if (issues.length === 0) {
        console.log('🎉 NO ISSUES FOUND - MCP TAB IS TRULY FUNCTIONAL!');
    } else {
        console.log(`❌ FOUND ${issues.length} ISSUES:`);
        issues.forEach((issue, i) => console.log(`   ${i+1}. ${issue}`));
    }
    
    console.log('\n📊 SUMMARY:');
    console.log(`   Total Issues: ${issues.length}`);
    console.log(`   Status: ${issues.length === 0 ? 'FULLY FUNCTIONAL' : 'NEEDS ATTENTION'}`);
    console.log('='.repeat(80));
}

thoroughMCPTest().catch(console.error);
const { chromium } = require('playwright');

async function quickVerifyTest() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🔍 QUICK VERIFICATION TEST - IS IT REALLY WORKING?\n');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Checking if tools are actually visible...');
        const toolItems = await page.$$('#toolsGrid .tool-item');
        console.log(`   Found ${toolItems.length} tools`);
        
        if (toolItems.length > 0) {
            const firstToolName = await toolItems[0].$eval('.tool-name', el => el.textContent);
            console.log(`   First tool: ${firstToolName}`);
        }
        
        console.log('2️⃣ Testing if reload button actually works...');
        const reloadBtn = await page.$('[onclick="loadMCPTools()"]');
        if (reloadBtn) {
            const toolsBeforeClick = await page.$$('#toolsGrid .tool-item');
            await reloadBtn.click();
            await page.waitForTimeout(2000);
            const toolsAfterClick = await page.$$('#toolsGrid .tool-item');
            console.log(`   Tools before: ${toolsBeforeClick.length}, after: ${toolsAfterClick.length}`);
        } else {
            console.log('   ❌ Reload button not found!');
        }
        
        console.log('3️⃣ Checking uptime is actually updating...');
        const uptimeEl = await page.$('#serverUptime');
        if (uptimeEl) {
            const uptime1 = await uptimeEl.textContent();
            await page.waitForTimeout(3000);
            const uptime2 = await uptimeEl.textContent();
            console.log(`   Uptime before: ${uptime1}, after: ${uptime2}`);
            if (uptime1 !== uptime2) {
                console.log('   ✅ Uptime is updating!');
            } else {
                console.log('   ❌ Uptime is NOT updating!');
            }
        }
        
        console.log('4️⃣ Testing other tab switching...');
        const authTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'auth')]`);
        if (authTab) {
            await authTab.click();
            await page.waitForTimeout(1000);
            
            const authPanel = await page.$('#authPanel');
            const authVisible = authPanel ? await authPanel.isVisible() : false;
            console.log(`   AUTH tab switch: ${authVisible ? 'SUCCESS' : 'FAILED'}`);
            
            // Switch back to MCP
            const mcpTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'mcp')]`);
            if (mcpTab) {
                await mcpTab.click();
                await page.waitForTimeout(1000);
            }
        }
        
        console.log('5️⃣ Final visual check - taking screenshot...');
        await page.screenshot({ path: 'D:\\Ultimate-MCP-Server\\mcp-tab-screenshot.png', fullPage: true });
        console.log('   Screenshot saved: mcp-tab-screenshot.png');
        
    } catch (error) {
        console.log(`❌ Verification failed: ${error.message}`);
    } finally {
        // Keep browser open for 5 seconds to see results
        console.log('\n📋 Keeping browser open for 5 seconds for visual inspection...');
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

quickVerifyTest().catch(console.error);
const { chromium } = require('playwright');

async function testFullSystem() {
    const browser = await chromium.launch({ headless: false, slowMo: 300 });
    const page = await browser.newPage();
    
    console.log('🎭 TESTING FULL WIRED SYSTEM');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Testing chat system backend connection...');
        
        // Test chat message
        await page.fill('#chatInput', 'Testing backend connection');
        await page.click('#sendBtn');
        await page.waitForTimeout(2000);
        
        // Check server logs for chat message
        const logs = await page.$$('.log-entry');
        let chatMessageLogged = false;
        for (const log of logs) {
            const logText = await log.textContent();
            if (logText.includes('Message sent successfully')) {
                console.log('✅ Chat message sent to backend');
                chatMessageLogged = true;
                break;
            }
        }
        
        if (!chatMessageLogged) {
            console.log('❌ Chat message not logged to backend');
        }
        
        console.log('2️⃣ Testing Market tab functionality...');
        
        // Switch to Market tab
        const marketTab = await page.$('xpath=//div[@class="nav-item" and contains(@onclick, "market")]');
        if (marketTab) {
            await marketTab.click();
            await page.waitForTimeout(2000);
            
            // Test market data refresh button
            const refreshBtn = await page.$('[onclick="refreshMarketData()"]');
            if (refreshBtn) {
                console.log('Testing market refresh button...');
                await refreshBtn.click();
                await page.waitForTimeout(2000);
                
                // Check if market values are set to 0 (clean state)
                const marketGrowth = await page.$eval('#marketGrowth', el => el.textContent);
                const marketSize = await page.$eval('#marketSize', el => el.textContent);
                
                console.log(`Market Growth: ${marketGrowth}`);
                console.log(`Market Size: ${marketSize}`);
                
                if (marketGrowth === '0%' && marketSize === '$0B') {
                    console.log('✅ Market data shows clean state (no fake data)');
                } else {
                    console.log('❌ Market data contains fake values');
                }
            } else {
                console.log('❌ Market refresh button not found');
            }
            
            // Test export report button
            const exportBtn = await page.$('[onclick="exportMarketReport()"]');
            if (exportBtn) {
                console.log('Testing market export button...');
                await exportBtn.click();
                await page.waitForTimeout(2000);
                console.log('✅ Export report button clicked');
            }
            
        } else {
            console.log('❌ Market tab not found');
        }
        
        console.log('3️⃣ Testing MCP tools...');
        
        // Go back to MCP tab
        const mcpTab = await page.$('xpath=//div[@class="nav-item" and contains(@onclick, "mcp")]');
        if (mcpTab) {
            await mcpTab.click();
            await page.waitForTimeout(2000);
            
            // Test tool selection
            const toolCard = await page.$('.tool-card');
            if (toolCard) {
                await toolCard.click();
                await page.waitForTimeout(1000);
                
                const isSelected = await toolCard.evaluate(el => el.classList.contains('selected'));
                console.log(`MCP Tool selection: ${isSelected ? '✅' : '❌'}`);
            }
        }
        
        console.log('4️⃣ Testing API endpoints...');
        
        // Test all API endpoints
        const endpoints = [
            '/health',
            '/api/revenue', 
            '/api/agents',
            '/api/agents/meta'
        ];
        
        for (const endpoint of endpoints) {
            try {
                const response = await page.evaluate(async (url) => {
                    const res = await fetch(url);
                    return { status: res.status, ok: res.ok };
                }, endpoint);
                
                console.log(`${endpoint}: ${response.ok ? '✅' : '❌'} (${response.status})`);
            } catch (error) {
                console.log(`${endpoint}: ❌ Error - ${error.message}`);
            }
        }
        
        console.log('5️⃣ Final system screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\full-system-test.png', 
            fullPage: true 
        });
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        console.log('\\n🎉 FULL SYSTEM TEST COMPLETE');
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

testFullSystem().catch(console.error);
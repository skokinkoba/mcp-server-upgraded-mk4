const { chromium } = require('playwright');

async function checkDesign() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('📸 Taking screenshot to check current design...');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        // Take full page screenshot
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\current-design.png', 
            fullPage: true 
        });
        console.log('✅ Design screenshot saved: current-design.png');
        
        // Also check each tab
        const tabs = ['auth', 'tools', 'monitor', 'business', 'strategy', 'market'];
        
        for (const tab of tabs) {
            console.log(`📸 Capturing ${tab} tab...`);
            const tabButton = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, '${tab}')]`);
            if (tabButton) {
                await tabButton.click();
                await page.waitForTimeout(1000);
                
                await page.screenshot({ 
                    path: `D:\\Ultimate-MCP-Server\\design-${tab}-tab.png`, 
                    fullPage: true 
                });
            }
        }
        
        // Return to MCP tab
        const mcpTab = await page.$(`xpath=//div[@class='nav-item' and contains(@onclick, 'mcp')]`);
        if (mcpTab) {
            await mcpTab.click();
            await page.waitForTimeout(1000);
        }
        
        console.log('✅ All tab screenshots captured');
        console.log('📋 Keeping browser open for 10 seconds to see current state...');
        await page.waitForTimeout(10000);
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        await browser.close();
    }
}

checkDesign().catch(console.error);
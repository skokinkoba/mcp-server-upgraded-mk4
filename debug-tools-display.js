const { chromium } = require('playwright');

async function debugToolsDisplay() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🔍 DEBUGGING TOOLS DISPLAY ISSUE');
    console.log('The design looks good but tools show 0 instead of 8\n');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(5000);
        
        console.log('1️⃣ Checking tools grid HTML structure...');
        const toolsGridHTML = await page.$eval('#toolsGrid', el => el.outerHTML).catch(() => 'NOT FOUND');
        console.log('Tools Grid HTML:', toolsGridHTML.substring(0, 500));
        
        console.log('\n2️⃣ Checking if toolsCount element exists...');
        const toolsCount = await page.$('#toolsCount');
        if (toolsCount) {
            const countText = await toolsCount.textContent();
            console.log(`Tools count shows: "${countText}"`);
        } else {
            console.log('❌ #toolsCount element not found');
        }
        
        console.log('\n3️⃣ Manually triggering loadMCPTools and watching...');
        await page.evaluate(() => {
            console.log('Before loadMCPTools - tools in grid:', document.querySelectorAll('#toolsGrid .tool-item').length);
            loadMCPTools();
        });
        
        await page.waitForTimeout(3000);
        
        const toolItemsAfter = await page.$$('#toolsGrid .tool-item');
        console.log(`Tools after manual trigger: ${toolItemsAfter.length}`);
        
        console.log('\n4️⃣ Checking tools count after manual load...');
        const toolsCountAfter = await page.$eval('#toolsCount', el => el.textContent).catch(() => 'NOT FOUND');
        console.log(`Tools count after manual load: "${toolsCountAfter}"`);
        
        console.log('\n5️⃣ Taking screenshot after manual load...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\tools-debug-after-manual-load.png',
            fullPage: true 
        });
        
        console.log('\n6️⃣ Checking displayTools function exists...');
        const hasDisplayTools = await page.evaluate(() => typeof displayTools === 'function');
        console.log(`displayTools function exists: ${hasDisplayTools}`);
        
        if (toolItemsAfter.length > 0) {
            console.log('\n✅ Tools ARE loading - checking visibility...');
            for (let i = 0; i < Math.min(3, toolItemsAfter.length); i++) {
                const tool = toolItemsAfter[i];
                const isVisible = await tool.isVisible();
                const text = await tool.textContent();
                console.log(`Tool ${i+1}: Visible=${isVisible}, Text="${text.substring(0, 50)}..."`);
            }
        }
        
    } catch (error) {
        console.log(`❌ Debug error: ${error.message}`);
    } finally {
        console.log('\n📋 Keeping browser open for inspection...');
        await page.waitForTimeout(10000);
        await browser.close();
    }
}

debugToolsDisplay().catch(console.error);
const { chromium } = require('playwright');

async function quickToolsTest() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🔧 QUICK TOOLS VISIBILITY TEST');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(5000);
        
        console.log('1️⃣ Checking tools after page load...');
        const toolCards = await page.$$('.tool-card');
        const toolsGridVisible = await page.isVisible('#toolsGrid');
        console.log(`   Tools grid visible: ${toolsGridVisible}`);
        console.log(`   Tool cards found: ${toolCards.length}`);
        
        if (toolCards.length > 0) {
            const firstToolVisible = await toolCards[0].isVisible();
            console.log(`   First tool visible: ${firstToolVisible}`);
            
            if (firstToolVisible) {
                const firstToolText = await toolCards[0].textContent();
                console.log(`   First tool: ${firstToolText.substring(0, 50)}...`);
            }
        }
        
        console.log('\n2️⃣ Taking screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\tools-visibility-test.png', 
            fullPage: true 
        });
        console.log('   Screenshot saved');
        
        console.log('\n3️⃣ Testing tools count...');
        const toolsCount = await page.$eval('#toolsCount', el => el.textContent);
        console.log(`   Tools count shows: ${toolsCount}`);
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        await page.waitForTimeout(3000);
        await browser.close();
    }
}

quickToolsTest().catch(console.error);
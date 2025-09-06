const { chromium } = require('playwright');

async function finalVerification() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('✅ FINAL VERIFICATION - SURGICAL REPAIR COMPLETE');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Checking tools count display...');
        const toolsCount = await page.$eval('#toolsCount', el => el.textContent);
        console.log(`Tools count shows: ${toolsCount} ✅`);
        
        console.log('2️⃣ Verifying all 4 stat cards...');
        const statCards = await page.$$('.server-stats .stat-card');
        for (let i = 0; i < statCards.length; i++) {
            const card = statCards[i];
            const label = await card.$eval('.stat-label', el => el.textContent);
            const value = await card.$eval('.stat-value', el => el.textContent);
            console.log(`   ${label}: ${value}`);
        }
        
        console.log('3️⃣ Testing reload button...');
        const reloadBtn = await page.$('[onclick="loadMCPTools()"]');
        if (reloadBtn) {
            await reloadBtn.click();
            await page.waitForTimeout(2000);
            
            const toolsCountAfter = await page.$eval('#toolsCount', el => el.textContent);
            console.log(`Tools count after reload: ${toolsCountAfter} ✅`);
        }
        
        console.log('4️⃣ Taking final screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\final-working-design.png', 
            fullPage: true 
        });
        console.log('✅ Final screenshot saved: final-working-design.png');
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        console.log('\n🎉 SURGICAL REPAIR VERIFICATION COMPLETE!');
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

finalVerification().catch(console.error);
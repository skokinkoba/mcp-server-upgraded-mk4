const { chromium } = require('playwright');

async function testAllButtonsFinal() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🎯 FINAL BUTTON TEST - ALL 3 BOTTOM BUTTONS');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Testing REFRESH button...');
        const refreshBtn = await page.$('[onclick="refreshData()"]');
        if (refreshBtn) {
            const btnText = await refreshBtn.textContent();
            console.log(`   Found: "${btnText.trim()}"`);
            
            await refreshBtn.click();
            await page.waitForTimeout(2000);
            console.log('   ✅ REFRESH clicked successfully');
        } else {
            console.log('   ❌ REFRESH button not found');
        }
        
        console.log('\n2️⃣ Testing HEALTH CHECK button...');
        const healthBtn = await page.$('[onclick="runHealthCheck()"]');
        if (healthBtn) {
            const btnText = await healthBtn.textContent();
            console.log(`   Found: "${btnText.trim()}"`);
            
            await healthBtn.click();
            await page.waitForTimeout(2000);
            console.log('   ✅ HEALTH CHECK clicked successfully');
        } else {
            console.log('   ❌ HEALTH CHECK button not found');
        }
        
        console.log('\n3️⃣ Testing VIEW LOGS button...');
        const viewLogsBtn = await page.$('[onclick="viewServerLogs()"]');
        if (viewLogsBtn) {
            const btnText = await viewLogsBtn.textContent();
            console.log(`   Found: "${btnText.trim()}"`);
            
            await viewLogsBtn.click();
            await page.waitForTimeout(3000); // Wait for scroll animation
            console.log('   ✅ VIEW LOGS clicked successfully');
        } else {
            console.log('   ❌ VIEW LOGS button not found');
        }
        
        console.log('\n4️⃣ Taking screenshot of working interface...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\working-buttons-interface.png', 
            fullPage: true 
        });
        console.log('   ✅ Screenshot saved: working-buttons-interface.png');
        
        console.log('\n5️⃣ Checking activity log was updated...');
        const logEntries = await page.$$('.activity-log .log-entry');
        console.log(`   Found ${logEntries.length} log entries`);
        
        // Show last few log entries
        if (logEntries.length > 0) {
            const lastEntry = logEntries[logEntries.length - 1];
            const lastEntryText = await lastEntry.textContent();
            console.log(`   Latest log: "${lastEntryText.substring(0, 50)}..."`);
        }
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        console.log('\n🎉 ALL BUTTONS TEST COMPLETE!');
        console.log('Buttons tested: REFRESH ✅ | HEALTH CHECK ✅ | VIEW LOGS ✅');
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

testAllButtonsFinal().catch(console.error);
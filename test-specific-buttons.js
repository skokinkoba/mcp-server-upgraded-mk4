const { chromium } = require('playwright');

async function testSpecificButtons() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🔍 TESTING SPECIFIC BUTTON FUNCTIONS');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Finding VIEW LOGS buttons...');
        
        // Test viewServerLogs button
        const viewServerLogsBtn = await page.$('[onclick="viewServerLogs()"]');
        if (viewServerLogsBtn) {
            console.log('✅ viewServerLogs button found');
            const btnText = await viewServerLogsBtn.textContent();
            console.log(`   Button text: "${btnText.trim()}"`);
            
            await viewServerLogsBtn.click();
            await page.waitForTimeout(2000);
            console.log('✅ viewServerLogs clicked successfully');
        } else {
            console.log('❌ viewServerLogs button not found');
        }
        
        // Test viewToolLogs button  
        const viewToolLogsBtn = await page.$('[onclick="viewToolLogs()"]');
        if (viewToolLogsBtn) {
            console.log('✅ viewToolLogs button found');
            const btnText = await viewToolLogsBtn.textContent();
            console.log(`   Button text: "${btnText.trim()}"`);
            
            await viewToolLogsBtn.click();
            await page.waitForTimeout(2000);
            console.log('✅ viewToolLogs clicked successfully');
        } else {
            console.log('❌ viewToolLogs button not found');
        }
        
        console.log('\n2️⃣ Testing function availability...');
        const funcs = await page.evaluate(() => {
            return {
                viewServerLogs: typeof viewServerLogs,
                viewToolLogs: typeof viewToolLogs,
                refreshData: typeof refreshData,
                runHealthCheck: typeof runHealthCheck
            };
        });
        
        for (const [func, type] of Object.entries(funcs)) {
            const status = type === 'function' ? '✅' : '❌';
            console.log(`   ${status} ${func}: ${type}`);
        }
        
        console.log('\n3️⃣ Looking for all View Logs buttons...');
        const allViewLogsButtons = await page.$$('button[onclick*="Logs"], button[onclick*="logs"]');
        console.log(`Found ${allViewLogsButtons.length} buttons with "Logs" in onclick`);
        
        for (let i = 0; i < allViewLogsButtons.length; i++) {
            const btn = allViewLogsButtons[i];
            const onclick = await btn.getAttribute('onclick');
            const text = await btn.textContent();
            console.log(`   Button ${i+1}: "${text.trim()}" -> ${onclick}`);
        }
        
        console.log('\n4️⃣ Testing if buttons are visible...');
        if (viewServerLogsBtn) {
            const isVisible = await viewServerLogsBtn.isVisible();
            const isEnabled = await viewServerLogsBtn.isEnabled();
            console.log(`   viewServerLogs: visible=${isVisible}, enabled=${isEnabled}`);
        }
        
        if (viewToolLogsBtn) {
            const isVisible = await viewToolLogsBtn.isVisible();
            const isEnabled = await viewToolLogsBtn.isEnabled();
            console.log(`   viewToolLogs: visible=${isVisible}, enabled=${isEnabled}`);
        }
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

testSpecificButtons().catch(console.error);
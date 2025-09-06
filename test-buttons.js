const { chromium } = require('playwright');

async function testButtons() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🔘 TESTING ALL BUTTONS TO IDENTIFY ISSUES');
    
    const issues = [];
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Testing REFRESH button...');
        const refreshBtn = await page.$('[onclick="refreshData()"]');
        if (!refreshBtn) {
            issues.push('REFRESH button not found');
            console.log('❌ REFRESH button not found');
        } else {
            try {
                await refreshBtn.click();
                await page.waitForTimeout(2000);
                console.log('✅ REFRESH button clicked successfully');
            } catch (error) {
                issues.push(`REFRESH button error: ${error.message}`);
                console.log(`❌ REFRESH button error: ${error.message}`);
            }
        }
        
        console.log('\n2️⃣ Testing HEALTH CHECK button...');
        const healthBtn = await page.$('[onclick="runHealthCheck()"]');
        if (!healthBtn) {
            issues.push('HEALTH CHECK button not found');
            console.log('❌ HEALTH CHECK button not found');
        } else {
            try {
                await healthBtn.click();
                await page.waitForTimeout(2000);
                console.log('✅ HEALTH CHECK button clicked successfully');
            } catch (error) {
                issues.push(`HEALTH CHECK button error: ${error.message}`);
                console.log(`❌ HEALTH CHECK button error: ${error.message}`);
            }
        }
        
        console.log('\n3️⃣ Testing VIEW LOGS button...');
        const viewLogsBtn = await page.$('[onclick*="viewLogs"], [onclick*="showLogs"]');
        if (!viewLogsBtn) {
            issues.push('VIEW LOGS button not found');
            console.log('❌ VIEW LOGS button not found');
        } else {
            try {
                await viewLogsBtn.click();
                await page.waitForTimeout(2000);
                console.log('✅ VIEW LOGS button clicked successfully');
            } catch (error) {
                issues.push(`VIEW LOGS button error: ${error.message}`);
                console.log(`❌ VIEW LOGS button error: ${error.message}`);
            }
        }
        
        console.log('\n4️⃣ Checking what functions exist...');
        const functions = await page.evaluate(() => {
            return {
                refreshData: typeof refreshData,
                runHealthCheck: typeof runHealthCheck,
                viewLogs: typeof viewLogs,
                showLogs: typeof showLogs
            };
        });
        
        console.log('Function availability:');
        for (const [func, type] of Object.entries(functions)) {
            console.log(`   ${func}: ${type}`);
            if (type === 'undefined') {
                issues.push(`Function ${func}() is not defined`);
            }
        }
        
        console.log('\n5️⃣ Finding all buttons with onclick...');
        const allButtons = await page.$$('button[onclick], div[onclick]');
        console.log(`Found ${allButtons.length} clickable elements`);
        
        for (let i = 0; i < Math.min(5, allButtons.length); i++) {
            const btn = allButtons[i];
            const onclick = await btn.getAttribute('onclick');
            const text = await btn.textContent();
            console.log(`   Button ${i+1}: "${text.trim()}" -> ${onclick}`);
        }
        
        console.log('\n6️⃣ Console errors check...');
        const consoleMessages = [];
        page.on('console', message => {
            if (message.type() === 'error') {
                consoleMessages.push(message.text());
            }
        });
        
        await page.waitForTimeout(2000);
        if (consoleMessages.length > 0) {
            console.log('Console errors found:');
            consoleMessages.forEach(msg => console.log(`   ${msg}`));
        }
        
    } catch (error) {
        issues.push(`Test error: ${error.message}`);
        console.log(`❌ Test error: ${error.message}`);
    } finally {
        console.log('\n📋 BUTTON TEST SUMMARY:');
        if (issues.length === 0) {
            console.log('✅ All buttons working perfectly!');
        } else {
            console.log(`❌ Found ${issues.length} issues:`);
            issues.forEach((issue, i) => console.log(`   ${i+1}. ${issue}`));
        }
        
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

testButtons().catch(console.error);
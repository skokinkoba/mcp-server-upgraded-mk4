const { chromium } = require('playwright');

async function surgicalDebug() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('🔬 SURGICAL DEBUG - EXACT ISSUE IDENTIFICATION');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ What tool elements actually exist?');
        const toolCards = await page.$$('.tool-card');
        const toolItems = await page.$$('.tool-item');
        console.log(`Found ${toolCards.length} .tool-card elements`);
        console.log(`Found ${toolItems.length} .tool-item elements`);
        
        console.log('\n2️⃣ What does #toolsGrid actually contain?');
        const gridContent = await page.$eval('#toolsGrid', el => el.innerHTML);
        console.log('Grid HTML (first 500 chars):');
        console.log(gridContent.substring(0, 500));
        
        console.log('\n3️⃣ Check if loadMCPTools function exists');
        const hasLoadMCPTools = await page.evaluate(() => typeof loadMCPTools);
        console.log(`typeof loadMCPTools: "${hasLoadMCPTools}"`);
        
        console.log('\n4️⃣ Check toolsCount element');
        const toolsCountValue = await page.$eval('#toolsCount', el => el.textContent).catch(() => 'NOT FOUND');
        console.log(`#toolsCount shows: "${toolsCountValue}"`);
        
        if (toolCards.length > 0) {
            console.log('\n5️⃣ First tool card details:');
            const firstCard = toolCards[0];
            const cardHTML = await firstCard.evaluate(el => el.outerHTML);
            console.log(cardHTML.substring(0, 300));
        }
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        await browser.close();
    }
}

surgicalDebug().catch(console.error);
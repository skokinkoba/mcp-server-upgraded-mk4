const { chromium } = require('playwright');

async function finalCompleteTest() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('🎯 FINAL COMPLETE INTERFACE TEST');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(5000);
        
        console.log('1️⃣ Full page screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\final-complete-interface.png', 
            fullPage: true 
        });
        
        console.log('2️⃣ Checking tools visibility...');
        const toolCards = await page.$$('.tool-card');
        console.log(`   Total tool cards: ${toolCards.length}`);
        
        let visibleCount = 0;
        for (let i = 0; i < Math.min(6, toolCards.length); i++) {
            const card = toolCards[i];
            const isVisible = await card.isVisible();
            const boundingBox = await card.boundingBox();
            
            if (isVisible) visibleCount++;
            
            console.log(`   Tool ${i+1}: visible=${isVisible}, boundingBox=${JSON.stringify(boundingBox)}`);
        }
        
        console.log(`   Visible tools: ${visibleCount}`);
        
        console.log('3️⃣ Testing all buttons...');
        const buttons = await page.$$('.bottom-action');
        for (let i = 0; i < buttons.length; i++) {
            const btn = buttons[i];
            const text = await btn.textContent();
            console.log(`   Button ${i+1}: "${text.trim()}"`);
            
            try {
                await btn.click();
                await page.waitForTimeout(1000);
                console.log(`      ✅ Clicked successfully`);
            } catch (error) {
                console.log(`      ❌ Click failed: ${error.message}`);
            }
        }
        
        console.log('4️⃣ Checking final stats...');
        const stats = await page.$$eval('.stat-card .stat-value', elements => 
            elements.map(el => el.textContent)
        );
        console.log('   Stats:', stats);
        
        console.log('5️⃣ Interface summary...');
        const summary = await page.evaluate(() => {
            const toolsSection = document.querySelector('.tools-section');
            const mcpToolsGrid = document.querySelector('#mcpToolsGrid');
            const toolCards = document.querySelectorAll('.tool-card');
            
            return {
                toolsSection: toolsSection ? 'exists' : 'missing',
                mcpToolsGrid: mcpToolsGrid ? 'exists' : 'missing',
                toolCardsCount: toolCards.length,
                mcpToolsGridDisplay: mcpToolsGrid ? getComputedStyle(mcpToolsGrid).display : 'N/A',
                mcpToolsGridVisibility: mcpToolsGrid ? getComputedStyle(mcpToolsGrid).visibility : 'N/A'
            };
        });
        
        console.log('   Summary:', JSON.stringify(summary, null, 2));
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        console.log('\n🎉 INTERFACE TEST COMPLETE - keeping browser open...');
        await page.waitForTimeout(10000);
        await browser.close();
    }
}

finalCompleteTest().catch(console.error);
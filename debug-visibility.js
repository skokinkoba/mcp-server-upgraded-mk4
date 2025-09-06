const { chromium } = require('playwright');

async function debugVisibility() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('👁️ DEBUGGING VISIBILITY ISSUES');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Checking tools grid CSS styles...');
        const toolsGridStyles = await page.$eval('#toolsGrid', el => {
            const styles = window.getComputedStyle(el);
            return {
                display: styles.display,
                visibility: styles.visibility,
                opacity: styles.opacity,
                height: styles.height,
                width: styles.width,
                overflow: styles.overflow
            };
        });
        
        console.log('   Tools grid computed styles:', toolsGridStyles);
        
        console.log('\n2️⃣ Checking parent container styles...');
        const toolsSectionStyles = await page.$eval('.tools-section', el => {
            const styles = window.getComputedStyle(el);
            return {
                display: styles.display,
                visibility: styles.visibility,
                height: styles.height,
                maxHeight: styles.maxHeight
            };
        });
        
        console.log('   Tools section styles:', toolsSectionStyles);
        
        console.log('\n3️⃣ Checking individual tool card styles...');
        const toolCards = await page.$$('.tool-card');
        if (toolCards.length > 0) {
            const firstCardStyles = await toolCards[0].evaluate(el => {
                const styles = window.getComputedStyle(el);
                return {
                    display: styles.display,
                    visibility: styles.visibility,
                    opacity: styles.opacity,
                    height: styles.height,
                    width: styles.width
                };
            });
            console.log('   First tool card styles:', firstCardStyles);
        }
        
        console.log('\n4️⃣ Checking if tools section is in viewport...');
        const toolsSection = await page.$('.tools-section');
        const boundingBox = await toolsSection.boundingBox();
        console.log('   Tools section bounding box:', boundingBox);
        
        console.log('\n5️⃣ Forcing visibility and taking screenshot...');
        
        // Force make tools visible
        await page.evaluate(() => {
            const grid = document.getElementById('toolsGrid');
            if (grid) {
                grid.style.display = 'grid';
                grid.style.visibility = 'visible';
                grid.style.opacity = '1';
                grid.style.height = 'auto';
                grid.style.maxHeight = 'none';
            }
            
            const toolCards = document.querySelectorAll('.tool-card');
            toolCards.forEach(card => {
                card.style.display = 'block';
                card.style.visibility = 'visible';
                card.style.opacity = '1';
            });
        });
        
        await page.waitForTimeout(2000);
        
        const toolsVisibleAfterFix = await page.isVisible('#toolsGrid');
        console.log(`   Tools visible after force fix: ${toolsVisibleAfterFix}`);
        
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\tools-visibility-debug.png', 
            fullPage: true 
        });
        console.log('   Screenshot saved: tools-visibility-debug.png');
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

debugVisibility().catch(console.error);
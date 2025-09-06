const { chromium } = require('playwright');

async function scrollTest() {
    const browser = await chromium.launch({ headless: false, slowMo: 1000 });
    const page = await browser.newPage();
    
    console.log('📜 SCROLL TEST - ARE TOOLS BELOW THE FOLD?');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Taking screenshot at top of page...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\scroll-test-top.png', 
            fullPage: false 
        });
        
        console.log('2️⃣ Scrolling down to find tools...');
        await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight / 2);
        });
        await page.waitForTimeout(1000);
        
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\scroll-test-middle.png', 
            fullPage: false 
        });
        
        console.log('3️⃣ Scrolling to bottom...');
        await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
        });
        await page.waitForTimeout(1000);
        
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\scroll-test-bottom.png', 
            fullPage: false 
        });
        
        console.log('4️⃣ Taking full page screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\scroll-test-fullpage.png', 
            fullPage: true 
        });
        
        console.log('5️⃣ Scrolling to tools section specifically...');
        const toolsSection = await page.$('.tools-section');
        if (toolsSection) {
            await toolsSection.scrollIntoView();
            await page.waitForTimeout(1000);
            
            await page.screenshot({ 
                path: 'D:\\Ultimate-MCP-Server\\scroll-test-tools-section.png', 
                fullPage: false 
            });
            console.log('   Scrolled to tools section');
        } else {
            console.log('   Tools section not found');
        }
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        await page.waitForTimeout(5000);
        await browser.close();
    }
}

scrollTest().catch(console.error);
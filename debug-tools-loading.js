const { chromium } = require('playwright');

async function debugToolsLoading() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('🐛 DEBUGGING TOOLS LOADING ISSUE\n');
    
    // Capture console messages
    const consoleMessages = [];
    page.on('console', message => {
        consoleMessages.push(`${message.type()}: ${message.text()}`);
        console.log(`[CONSOLE] ${message.type()}: ${message.text()}`);
    });
    
    // Capture network requests
    page.on('request', request => {
        if (request.url().includes('/mcp')) {
            console.log(`[REQUEST] ${request.method()} ${request.url()}`);
        }
    });
    
    page.on('response', response => {
        if (response.url().includes('/mcp')) {
            console.log(`[RESPONSE] ${response.status()} ${response.url()}`);
        }
    });
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(5000); // Wait for everything to load
        
        console.log('\n📊 CHECKING TOOLS GRID STATUS:');
        
        // Check if toolsGrid exists
        const toolsGrid = await page.$('#toolsGrid');
        if (!toolsGrid) {
            console.log('❌ #toolsGrid not found in DOM');
        } else {
            console.log('✅ #toolsGrid found');
            
            // Check tools grid content
            const toolItems = await page.$$('#toolsGrid .tool-item');
            console.log(`📝 Tools in grid: ${toolItems.length}`);
            
            const gridHTML = await page.$eval('#toolsGrid', el => el.innerHTML);
            console.log(`📄 Grid HTML: ${gridHTML.substring(0, 200)}...`);
        }
        
        console.log('\n🔧 MANUALLY TRIGGERING loadMCPTools():');
        
        // Manually trigger loadMCPTools
        await page.evaluate(async () => {
            if (typeof loadMCPTools === 'function') {
                console.log('Calling loadMCPTools()...');
                await loadMCPTools();
                console.log('loadMCPTools() completed');
            } else {
                console.log('loadMCPTools function not found');
            }
        });
        
        await page.waitForTimeout(3000);
        
        // Check again after manual trigger
        const toolItemsAfter = await page.$$('#toolsGrid .tool-item');
        console.log(`📝 Tools in grid after manual trigger: ${toolItemsAfter.length}`);
        
        if (toolItemsAfter.length > 0) {
            // Get tool names
            const toolNames = await page.$$eval('#toolsGrid .tool-item .tool-name', 
                elements => elements.map(el => el.textContent));
            console.log('🎯 Tool names:', toolNames);
        }
        
        console.log('\n📋 CONSOLE MESSAGES SUMMARY:');
        consoleMessages.forEach(msg => console.log(`  ${msg}`));
        
    } catch (error) {
        console.log(`❌ Debug error: ${error.message}`);
    } finally {
        await browser.close();
    }
}

debugToolsLoading().catch(console.error);
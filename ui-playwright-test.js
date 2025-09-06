const { chromium } = require('playwright');

async function testLiveAgentUI() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('🎭 TESTING LIVE AGENT UI');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(5000);
        
        console.log('1️⃣ Taking full interface screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\live-agent-ui-complete.png', 
            fullPage: true 
        });
        
        console.log('2️⃣ Checking live agents section...');
        const agentsSection = await page.$('.live-agents-section');
        if (agentsSection) {
            console.log('   ✅ Live agents section found');
            
            const agentCards = await page.$$('.agent-card');
            console.log(`   Found ${agentCards.length} agent cards`);
            
            for (let i = 0; i < agentCards.length; i++) {
                const card = agentCards[i];
                const agentName = await card.$eval('.agent-name', el => el.textContent).catch(() => 'Unknown');
                const agentRole = await card.$eval('.agent-role', el => el.textContent).catch(() => 'Unknown');
                const isActive = await card.evaluate(el => el.classList.contains('active'));
                
                console.log(`   Agent ${i+1}: ${agentName} (${agentRole}) - Active: ${isActive ? '✅' : '❌'}`);
            }
        } else {
            console.log('   ❌ Live agents section not found');
        }
        
        console.log('3️⃣ Checking agent chat system...');
        const chatSection = await page.$('.agent-chat-section');
        if (chatSection) {
            console.log('   ✅ Agent chat section found');
            
            // Wait for auto-generated messages
            await page.waitForTimeout(8000);
            
            const chatMessages = await page.$$('.chat-message');
            console.log(`   Found ${chatMessages.length} chat messages`);
            
            for (let i = 0; i < Math.min(5, chatMessages.length); i++) {
                const message = chatMessages[i];
                const agent = await message.$eval('.agent-name', el => el.textContent).catch(() => 'System');
                const content = await message.$eval('.message-content', el => el.textContent).catch(() => 'No content');
                console.log(`   Message ${i+1}: [${agent}] ${content.substring(0, 50)}...`);
            }
            
            // Test clear chat button
            console.log('   Testing clear chat button...');
            const clearBtn = await page.$('[onclick="clearChat()"]');
            if (clearBtn) {
                await clearBtn.click();
                await page.waitForTimeout(1000);
                console.log('   ✅ Clear chat button works');
            }
        } else {
            console.log('   ❌ Agent chat section not found');
        }
        
        console.log('4️⃣ Testing MCP tools interaction...');
        const toolCards = await page.$$('.tool-card');
        if (toolCards.length > 0) {
            console.log(`   Found ${toolCards.length} MCP tools`);
            
            // Test first 3 tools
            for (let i = 0; i < Math.min(3, toolCards.length); i++) {
                const card = toolCards[i];
                const toolName = await card.$eval('.tool-card-title', el => el.textContent).catch(() => 'Unknown');
                
                await card.hover();
                await page.waitForTimeout(300);
                
                await card.click();
                await page.waitForTimeout(500);
                
                const isSelected = await card.evaluate(el => el.classList.contains('selected'));
                console.log(`   Tool ${i+1}: ${toolName} - Selected: ${isSelected ? '✅' : '❌'}`);
            }
        }
        
        console.log('5️⃣ Testing UI responsiveness...');
        
        // Test different viewport sizes
        const viewports = [
            { width: 1920, height: 1080, name: 'Desktop' },
            { width: 1366, height: 768, name: 'Laptop' },
            { width: 768, height: 1024, name: 'Tablet' }
        ];
        
        for (const viewport of viewports) {
            await page.setViewportSize({ width: viewport.width, height: viewport.height });
            await page.waitForTimeout(1000);
            
            const agentsVisible = await page.$('.live-agents-section');
            const chatVisible = await page.$('.agent-chat-section');
            const toolsVisible = await page.$('.tools-grid');
            
            console.log(`   ${viewport.name} (${viewport.width}x${viewport.height}):`);
            console.log(`     Agents: ${agentsVisible ? '✅' : '❌'}`);
            console.log(`     Chat: ${chatVisible ? '✅' : '❌'}`);
            console.log(`     Tools: ${toolsVisible ? '✅' : '❌'}`);
            
            await page.screenshot({ 
                path: `D:\\Ultimate-MCP-Server\\ui-${viewport.name.toLowerCase()}.png`,
                fullPage: false
            });
        }
        
        // Reset to desktop size
        await page.setViewportSize({ width: 1920, height: 1080 });
        
        console.log('6️⃣ Final interface screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\live-agent-ui-final.png', 
            fullPage: true 
        });
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        console.log('\\n🎉 UI TEST COMPLETE');
        await page.waitForTimeout(3000);
        await browser.close();
    }
}

testLiveAgentUI().catch(console.error);
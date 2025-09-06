const { chromium } = require('playwright');

async function testChatButton() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('🎭 TESTING CHAT SEND BUTTON');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Testing chat input and send button...');
        
        const chatInput = await page.$('#chatInput');
        const sendBtn = await page.$('#sendBtn');
        
        if (!chatInput) {
            console.log('❌ Chat input not found');
            return;
        }
        
        if (!sendBtn) {
            console.log('❌ Send button not found');
            return;
        }
        
        console.log('✅ Chat input and send button found');
        
        // Test typing in input
        await chatInput.fill('Hello, this is a test message');
        console.log('✅ Text entered in input');
        
        // Test send button click
        console.log('2️⃣ Clicking send button...');
        await sendBtn.click();
        await page.waitForTimeout(2000);
        
        // Check if message appeared in chat
        const messages = await page.$$('.chat-message.user');
        console.log(`Found ${messages.length} user messages`);
        
        if (messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            const messageText = await lastMessage.$eval('.message-content', el => el.textContent);
            console.log(`✅ Last message: "${messageText}"`);
        } else {
            console.log('❌ No user messages found');
        }
        
        // Check if input was cleared
        const inputValue = await chatInput.inputValue();
        console.log(`Input after send: "${inputValue}"`);
        if (inputValue === '') {
            console.log('✅ Input cleared after send');
        } else {
            console.log('❌ Input not cleared');
        }
        
        console.log('3️⃣ Testing Enter key...');
        await chatInput.fill('Testing Enter key');
        await chatInput.press('Enter');
        await page.waitForTimeout(2000);
        
        const messagesAfterEnter = await page.$$('.chat-message.user');
        console.log(`Total user messages after Enter test: ${messagesAfterEnter.length}`);
        
        if (messagesAfterEnter.length > messages.length) {
            console.log('✅ Enter key works');
        } else {
            console.log('❌ Enter key not working');
        }
        
        console.log('4️⃣ Taking screenshot...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\chat-test-result.png', 
            fullPage: true 
        });
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        console.log('\\n🎉 CHAT TEST COMPLETE');
        await page.waitForTimeout(3000);
        await browser.close();
    }
}

testChatButton().catch(console.error);